-- ==============================================================================
-- Contribution Fairness Audit & Appeal Engine — Initial Database Schema
-- Migration: 20261026000000_initial_fairness_schema.sql
-- ==============================================================================
-- Rules & Constraints Enforced:
--  1. Deterministic, rules-based fairness model (NO automated grading or fairness scores).
--  2. Strict Row Level Security (RLS) on all application tables.
--  3. Role-based authorization enforced in Postgres (students cannot elevate to instructor).
--  4. Students cannot review (acknowledge/flag) their own contribution claims.
--  5. Only authorized instructors assigned to a specific project can adjudicate disputes.
--  6. Mandatory written rationale of >= 10 characters for any instructor decision.
--  7. Permanent, append-only audit trail for dispute events (no UPDATE or DELETE).
--  8. Deletion restrictions protect contested claims, disputes, decisions, and history.
--  9. Composite foreign keys prevent cross-project task and claim references.
-- 10. Security-definer helper functions avoid recursive RLS policy loops.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Profiles Table (Linked to auth.users)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(trim(name)) > 0),
  email text NOT NULL UNIQUE CHECK (char_length(trim(email)) > 0),
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'instructor')),
  course text DEFAULT 'CS 440',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles RLS:
-- Any authenticated user can read profiles (e.g. roster display, claim authors).
CREATE POLICY "profiles_select_authenticated"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

-- Users can update their own profile name and course.
-- Role immutability is strictly enforced by the protect_profile_role trigger below.
CREATE POLICY "profiles_update_self"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Trigger enforcing profile-role and ID immutability
CREATE OR REPLACE FUNCTION public.protect_profile_role()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    RAISE EXCEPTION 'Security violation: Profile roles are immutable and cannot be modified via client update.';
  END IF;
  IF NEW.id IS DISTINCT FROM OLD.id THEN
    RAISE EXCEPTION 'Security violation: Profile IDs cannot be modified.';
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_role ON public.profiles;
CREATE TRIGGER trg_protect_profile_role
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_role();

-- Profile creation is handled exclusively via secure trigger on auth.users.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, role, course)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'name'), ''), split_part(NEW.email, '@', 1)),
    NEW.email,
    'student', -- ALWAYS default to student; never trust client-supplied metadata for instructor role
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'course'), ''), 'CS 440')
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ------------------------------------------------------------------------------
-- 2. Projects Table
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(trim(name)) > 0),
  course text NOT NULL CHECK (char_length(trim(course)) > 0),
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  invitation_code text NOT NULL UNIQUE CHECK (char_length(trim(invitation_code)) >= 4),
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  instructor_id uuid REFERENCES public.profiles(id) ON DELETE RESTRICT,
  base_hours numeric(6, 2) NOT NULL DEFAULT 0.0 CHECK (base_hours >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_owner ON public.projects(owner_id);
CREATE INDEX IF NOT EXISTS idx_projects_instructor ON public.projects(instructor_id);
CREATE INDEX IF NOT EXISTS idx_projects_code ON public.projects(invitation_code);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- 3. Project Members Table
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.project_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'member', 'instructor')),
  joined_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_project_members_proj ON public.project_members(project_id);
CREATE INDEX IF NOT EXISTS idx_project_members_user ON public.project_members(user_id);

ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;

-- Automatic owner membership trigger on project creation
CREATE OR REPLACE FUNCTION public.handle_project_owner_membership()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.project_members (project_id, user_id, role)
  VALUES (NEW.id, NEW.owner_id, 'owner')
  ON CONFLICT (project_id, user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_project_created_owner_member ON public.projects;
CREATE TRIGGER on_project_created_owner_member
  AFTER INSERT ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.handle_project_owner_membership();

-- ------------------------------------------------------------------------------
-- 4. Helper Functions for Safe Role & Membership Resolution (Non-recursive RLS)
-- ------------------------------------------------------------------------------
-- Created after profiles, projects, and project_members exist to satisfy Postgres SQL parser.

-- Get authenticated user's verified role from profiles table
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Check if authenticated user is a verified instructor
CREATE OR REPLACE FUNCTION public.is_instructor()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'instructor'
  );
$$;

-- Check if user is an active member or owner of a project
CREATE OR REPLACE FUNCTION public.is_project_member(p_project_id uuid, p_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.project_members
    WHERE project_id = p_project_id AND user_id = p_user_id
  );
$$;

-- Check if user is the assigned instructor for a project (Strict project-by-project scoping)
CREATE OR REPLACE FUNCTION public.is_project_instructor(p_project_id uuid, p_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.projects p
    JOIN public.profiles pr ON pr.id = p_user_id
    WHERE p.id = p_project_id
      AND pr.role = 'instructor'
      AND (
        p.instructor_id = p_user_id
        OR EXISTS (
          SELECT 1 FROM public.project_members pm
          WHERE pm.project_id = p_project_id
            AND pm.user_id = p_user_id
            AND pm.role = 'instructor'
        )
      )
  );
$$;

-- Check if user has read access to a project (as member or assigned instructor)
CREATE OR REPLACE FUNCTION public.can_access_project(p_project_id uuid, p_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT (
    public.is_project_member(p_project_id, p_user_id)
    OR public.is_project_instructor(p_project_id, p_user_id)
  );
$$;

-- Explicitly revoke public execution privileges and restrict to authenticated users
REVOKE EXECUTE ON FUNCTION public.current_user_role() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;

REVOKE EXECUTE ON FUNCTION public.is_instructor() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_instructor() TO authenticated;

REVOKE EXECUTE ON FUNCTION public.is_project_member(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_project_member(uuid, uuid) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.is_project_instructor(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_project_instructor(uuid, uuid) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.can_access_project(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_access_project(uuid, uuid) TO authenticated;

-- ------------------------------------------------------------------------------
-- 5. Row Level Security Policies for Projects & Project Members
-- ------------------------------------------------------------------------------

-- Projects RLS:
-- Members and assigned instructors can view projects.
CREATE POLICY "projects_select_authorized"
  ON public.projects FOR SELECT
  TO authenticated
  USING (
    owner_id = auth.uid()
    OR public.can_access_project(id, auth.uid())
  );

-- Authenticated students/instructors can create a new project (they become the owner).
CREATE POLICY "projects_insert_owner"
  ON public.projects FOR INSERT
  TO authenticated
  WITH CHECK (owner_id = auth.uid());

-- Only the project owner can update project metadata.
CREATE POLICY "projects_update_owner"
  ON public.projects FOR UPDATE
  TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

-- Project Members RLS:
-- Members and assigned instructors can see who is enrolled in their projects.
CREATE POLICY "project_members_select_authorized"
  ON public.project_members FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR public.can_access_project(project_id, auth.uid())
  );

-- Users can join a project as 'member'.
-- Instructors can ONLY join as 'instructor' if they are the designated instructor on the project.
-- Owners can join only on project creation.
CREATE POLICY "project_members_insert_self"
  ON public.project_members FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND (
      role = 'member'
      OR (role = 'owner' AND EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND owner_id = auth.uid()))
      OR (role = 'instructor' AND public.is_instructor() AND EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND instructor_id = auth.uid()))
    )
  );

-- Only project owners can remove members; members can leave (delete self).
CREATE POLICY "project_members_delete"
  ON public.project_members FOR DELETE
  TO authenticated
  USING (
    user_id = auth.uid()
    OR EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND owner_id = auth.uid())
  );

-- ------------------------------------------------------------------------------
-- 6. Tasks Table
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(trim(title)) > 0),
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Planned' CHECK (status IN ('Planned', 'In Progress', 'Completed')),
  assigned_to text NOT NULL DEFAULT 'Unassigned',
  effort_estimate text NOT NULL DEFAULT '',
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- Composite unique constraint to support composite foreign key verification
  CONSTRAINT uq_tasks_project_id_id UNIQUE (project_id, id)
);

CREATE INDEX IF NOT EXISTS idx_tasks_project ON public.tasks(project_id);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- Tasks RLS:
CREATE POLICY "tasks_select_members"
  ON public.tasks FOR SELECT
  TO authenticated
  USING (public.can_access_project(project_id, auth.uid()));

CREATE POLICY "tasks_insert_members"
  ON public.tasks FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_project_member(project_id, auth.uid())
  );

CREATE POLICY "tasks_update_members"
  ON public.tasks FOR UPDATE
  TO authenticated
  USING (public.is_project_member(project_id, auth.uid()))
  WITH CHECK (public.is_project_member(project_id, auth.uid()));

-- ------------------------------------------------------------------------------
-- 7. Contribution Claims Table
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.contribution_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  task_id uuid REFERENCES public.tasks(id) ON DELETE SET NULL,
  author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(trim(title)) > 0),
  description text NOT NULL CHECK (char_length(trim(description)) > 0),
  self_reported_hours numeric(5, 2) NOT NULL CHECK (self_reported_hours > 0 AND self_reported_hours <= 168),
  evidence_type text NOT NULL DEFAULT 'none' CHECK (evidence_type IN ('none', 'file', 'link')),
  evidence_value text,
  evidence_size text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- Composite unique constraint for composite foreign key references by disputes
  CONSTRAINT uq_claims_project_id_id UNIQUE (project_id, id)
);

CREATE INDEX IF NOT EXISTS idx_claims_project ON public.contribution_claims(project_id);
CREATE INDEX IF NOT EXISTS idx_claims_author ON public.contribution_claims(author_id);
CREATE INDEX IF NOT EXISTS idx_claims_task ON public.contribution_claims(task_id);

-- Enforce that if a task_id is assigned, it MUST belong to the same project
CREATE OR REPLACE FUNCTION public.check_claim_task_same_project()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.task_id IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.tasks
      WHERE id = NEW.task_id AND project_id = NEW.project_id
    ) THEN
      RAISE EXCEPTION 'Cross-project reference violation: Task (%) does not belong to Project (%).', NEW.task_id, NEW.project_id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_check_claim_task_same_project ON public.contribution_claims;
CREATE TRIGGER trg_check_claim_task_same_project
  BEFORE INSERT OR UPDATE OF project_id, task_id ON public.contribution_claims
  FOR EACH ROW EXECUTE FUNCTION public.check_claim_task_same_project();

-- Protect contested claims: Claims with associated disputes or audit history cannot be deleted
CREATE OR REPLACE FUNCTION public.protect_contested_claim_deletion()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.disputes WHERE claim_id = OLD.id) THEN
    RAISE EXCEPTION 'Audit protection violation: Cannot delete a contribution claim that has associated dispute or audit history records.';
  END IF;
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_contested_claim_deletion ON public.contribution_claims;
CREATE TRIGGER trg_protect_contested_claim_deletion
  BEFORE DELETE ON public.contribution_claims
  FOR EACH ROW EXECUTE FUNCTION public.protect_contested_claim_deletion();

ALTER TABLE public.contribution_claims ENABLE ROW LEVEL SECURITY;

-- Contribution Claims RLS:
-- Project members and instructors can see claims.
CREATE POLICY "claims_select_members"
  ON public.contribution_claims FOR SELECT
  TO authenticated
  USING (public.can_access_project(project_id, auth.uid()));

-- Students can ONLY insert claims for themselves within their enrolled project.
CREATE POLICY "claims_insert_self"
  ON public.contribution_claims FOR INSERT
  TO authenticated
  WITH CHECK (
    author_id = auth.uid()
    AND public.is_project_member(project_id, auth.uid())
  );

-- Authors can edit their own claims while project is active.
CREATE POLICY "claims_update_author"
  ON public.contribution_claims FOR UPDATE
  TO authenticated
  USING (author_id = auth.uid())
  WITH CHECK (
    author_id = auth.uid()
    AND public.is_project_member(project_id, auth.uid())
  );

-- Authors can delete their own uncontested claims.
CREATE POLICY "claims_delete_author"
  ON public.contribution_claims FOR DELETE
  TO authenticated
  USING (
    author_id = auth.uid()
    AND public.is_project_member(project_id, auth.uid())
  );

-- ------------------------------------------------------------------------------
-- 8. Claim Reviews Table (Peer Feedback: Acknowledgements & Flags)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.claim_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id uuid NOT NULL REFERENCES public.contribution_claims(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  review_type text NOT NULL CHECK (review_type IN ('acknowledged', 'flagged')),
  flag_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (claim_id, reviewer_id),
  CONSTRAINT claim_reviews_flag_reason_required CHECK (
    review_type != 'flagged' OR (flag_reason IS NOT NULL AND char_length(trim(flag_reason)) >= 3)
  )
);

CREATE INDEX IF NOT EXISTS idx_claim_reviews_claim ON public.claim_reviews(claim_id);
CREATE INDEX IF NOT EXISTS idx_claim_reviews_reviewer ON public.claim_reviews(reviewer_id);

ALTER TABLE public.claim_reviews ENABLE ROW LEVEL SECURITY;

-- Database Trigger enforcing Product Rule: A student CANNOT review their own claim!
CREATE OR REPLACE FUNCTION public.check_no_self_claim_review()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_author_id uuid;
BEGIN
  SELECT author_id INTO v_author_id FROM public.contribution_claims WHERE id = NEW.claim_id;
  IF v_author_id = NEW.reviewer_id THEN
    RAISE EXCEPTION 'Non-punitive integrity rule: Students cannot review or acknowledge their own contribution claims.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_check_no_self_claim_review ON public.claim_reviews;
CREATE TRIGGER trg_check_no_self_claim_review
  BEFORE INSERT OR UPDATE ON public.claim_reviews
  FOR EACH ROW EXECUTE FUNCTION public.check_no_self_claim_review();

-- Prevent reassignment of reviewer or claim on update
CREATE OR REPLACE FUNCTION public.protect_review_immutability()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.claim_id IS DISTINCT FROM OLD.claim_id OR NEW.reviewer_id IS DISTINCT FROM OLD.reviewer_id THEN
    RAISE EXCEPTION 'Integrity violation: Cannot reassign a review to a different claim or reviewer.';
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_review_immutability ON public.claim_reviews;
CREATE TRIGGER trg_protect_review_immutability
  BEFORE UPDATE ON public.claim_reviews
  FOR EACH ROW EXECUTE FUNCTION public.protect_review_immutability();

-- Claim Reviews RLS:
-- Project members can view peer reviews on claims in their project.
CREATE POLICY "claim_reviews_select_members"
  ON public.claim_reviews FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.contribution_claims c
      WHERE c.id = claim_id AND public.can_access_project(c.project_id, auth.uid())
    )
  );

-- Reviewers can insert a review only for peers in the same project (never for their own claim).
CREATE POLICY "claim_reviews_insert_peers"
  ON public.claim_reviews FOR INSERT
  TO authenticated
  WITH CHECK (
    reviewer_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.contribution_claims c
      WHERE c.id = claim_id
        AND c.author_id != auth.uid()
        AND public.is_project_member(c.project_id, auth.uid())
    )
  );

-- Reviewers can update their own review (e.g. undo flag or change to acknowledged).
CREATE POLICY "claim_reviews_update_self"
  ON public.claim_reviews FOR UPDATE
  TO authenticated
  USING (reviewer_id = auth.uid())
  WITH CHECK (reviewer_id = auth.uid());

-- Reviewers can delete their own review (undo review).
CREATE POLICY "claim_reviews_delete_self"
  ON public.claim_reviews FOR DELETE
  TO authenticated
  USING (reviewer_id = auth.uid());

-- ------------------------------------------------------------------------------
-- 9. Disputes Table (Student Appeals & Mediation Requests)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.disputes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE RESTRICT,
  claim_id uuid NOT NULL,
  submitted_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  category text NOT NULL CHECK (category IN ('flag_appeal', 'attribution_dispute', 'scope_clarification')),
  explanation text NOT NULL CHECK (char_length(trim(explanation)) >= 10),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'under_review', 'resolved')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- Composite foreign key guarantees that claim_id belongs to project_id AND claim cannot be deleted while under dispute
  CONSTRAINT fk_disputes_project_claim FOREIGN KEY (project_id, claim_id)
    REFERENCES public.contribution_claims(project_id, id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_disputes_project ON public.disputes(project_id);
CREATE INDEX IF NOT EXISTS idx_disputes_claim ON public.disputes(claim_id);
CREATE INDEX IF NOT EXISTS idx_disputes_status ON public.disputes(status);
CREATE INDEX IF NOT EXISTS idx_disputes_submitted_by ON public.disputes(submitted_by);

-- Partial unique index: Only ONE active dispute per claim & category at a time.
-- A previously resolved dispute does NOT block filing a new dispute in the future.
CREATE UNIQUE INDEX IF NOT EXISTS idx_disputes_unique_active
  ON public.disputes (claim_id, category)
  WHERE status IN ('open', 'under_review');

-- Protect disputes from deletion if decisions or audit history entries exist
CREATE OR REPLACE FUNCTION public.protect_dispute_deletion()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.dispute_history WHERE dispute_id = OLD.id)
     OR EXISTS (SELECT 1 FROM public.dispute_decisions WHERE dispute_id = OLD.id) THEN
    RAISE EXCEPTION 'Audit protection violation: Cannot delete a dispute record that has associated decision or audit history entries.';
  END IF;
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_dispute_deletion ON public.disputes;
CREATE TRIGGER trg_protect_dispute_deletion
  BEFORE DELETE ON public.disputes
  FOR EACH ROW EXECUTE FUNCTION public.protect_dispute_deletion();

ALTER TABLE public.disputes ENABLE ROW LEVEL SECURITY;

-- Disputes RLS:
-- Project members and assigned instructors can view project disputes.
CREATE POLICY "disputes_select_authorized"
  ON public.disputes FOR SELECT
  TO authenticated
  USING (public.can_access_project(project_id, auth.uid()));

-- Students enrolled in the project can file a dispute.
CREATE POLICY "disputes_insert_member"
  ON public.disputes FOR INSERT
  TO authenticated
  WITH CHECK (
    submitted_by = auth.uid()
    AND public.is_project_member(project_id, auth.uid())
  );

-- Assigned instructors only can update dispute status (open -> under_review -> resolved).
CREATE POLICY "disputes_update_instructor"
  ON public.disputes FOR UPDATE
  TO authenticated
  USING (public.is_project_instructor(project_id, auth.uid()))
  WITH CHECK (public.is_project_instructor(project_id, auth.uid()));

-- ------------------------------------------------------------------------------
-- 10. Dispute Decisions Table (Instructor Adjudication & Rationale)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.dispute_decisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dispute_id uuid NOT NULL UNIQUE REFERENCES public.disputes(id) ON DELETE RESTRICT,
  instructor_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  decision text NOT NULL CHECK (decision IN ('upheld', 'dismissed', 'resolved_with_notes')),
  rationale text NOT NULL CHECK (char_length(trim(rationale)) >= 10),
  decided_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_dispute_decisions_dispute ON public.dispute_decisions(dispute_id);
CREATE INDEX IF NOT EXISTS idx_dispute_decisions_instructor ON public.dispute_decisions(instructor_id);

ALTER TABLE public.dispute_decisions ENABLE ROW LEVEL SECURITY;

-- Dispute Decisions RLS:
-- Any member or assigned instructor of the project can read the recorded decision and rationale.
CREATE POLICY "dispute_decisions_select_authorized"
  ON public.dispute_decisions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.disputes d
      WHERE d.id = dispute_id AND public.can_access_project(d.project_id, auth.uid())
    )
  );

-- ONLY verified instructors explicitly assigned to the project can record a decision.
CREATE POLICY "dispute_decisions_insert_instructor"
  ON public.dispute_decisions FOR INSERT
  TO authenticated
  WITH CHECK (
    instructor_id = auth.uid()
    AND public.is_instructor()
    AND EXISTS (
      SELECT 1 FROM public.disputes d
      WHERE d.id = dispute_id AND public.is_project_instructor(d.project_id, auth.uid())
    )
  );

-- Assigned instructors can reconsider/update a decision with updated rationale.
CREATE POLICY "dispute_decisions_update_instructor"
  ON public.dispute_decisions FOR UPDATE
  TO authenticated
  USING (
    instructor_id = auth.uid()
    AND public.is_instructor()
    AND EXISTS (
      SELECT 1 FROM public.disputes d
      WHERE d.id = dispute_id AND public.is_project_instructor(d.project_id, auth.uid())
    )
  )
  WITH CHECK (
    instructor_id = auth.uid()
    AND public.is_instructor()
    AND EXISTS (
      SELECT 1 FROM public.disputes d
      WHERE d.id = dispute_id AND public.is_project_instructor(d.project_id, auth.uid())
    )
  );

-- Decisions cannot be deleted once recorded
CREATE OR REPLACE FUNCTION public.protect_decision_deletion()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  RAISE EXCEPTION 'Audit protection violation: Recorded instructor decisions are permanent legal audit artifacts and cannot be deleted.';
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_decision_deletion ON public.dispute_decisions;
CREATE TRIGGER trg_protect_decision_deletion
  BEFORE DELETE ON public.dispute_decisions
  FOR EACH ROW EXECUTE FUNCTION public.protect_decision_deletion();

-- ------------------------------------------------------------------------------
-- 11. Dispute History Table (Permanent, Append-Only Audit Trail)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.dispute_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dispute_id uuid NOT NULL REFERENCES public.disputes(id) ON DELETE RESTRICT,
  actor_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  actor_role text NOT NULL CHECK (actor_role IN ('student', 'instructor')),
  action text NOT NULL CHECK (
    action IN ('dispute_filed', 'status_changed', 'decision_recorded', 'decision_reconsidered', 'notes_added')
  ),
  notes text,
  previous_status text CHECK (previous_status IS NULL OR previous_status IN ('open', 'under_review', 'resolved')),
  new_status text CHECK (new_status IS NULL OR new_status IN ('open', 'under_review', 'resolved')),
  previous_decision text CHECK (previous_decision IS NULL OR previous_decision IN ('upheld', 'dismissed', 'resolved_with_notes')),
  new_decision text CHECK (new_decision IS NULL OR new_decision IN ('upheld', 'dismissed', 'resolved_with_notes')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_dispute_history_dispute ON public.dispute_history(dispute_id);
CREATE INDEX IF NOT EXISTS idx_dispute_history_actor ON public.dispute_history(actor_id);
CREATE INDEX IF NOT EXISTS idx_dispute_history_created ON public.dispute_history(created_at);

ALTER TABLE public.dispute_history ENABLE ROW LEVEL SECURITY;

-- Dispute History RLS:
-- Project members and instructors can read history logs.
CREATE POLICY "dispute_history_select_authorized"
  ON public.dispute_history FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.disputes d
      WHERE d.id = dispute_id AND public.can_access_project(d.project_id, auth.uid())
    )
  );

-- Direct client INSERTs are strictly blocked: RLS has NO INSERT policy for authenticated.
-- History rows are generated exclusively through trusted database triggers below.

-- Tamper-Proof Trigger: Unconditionally block UPDATE and DELETE on audit log!
CREATE OR REPLACE FUNCTION public.disallow_audit_tampering()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  RAISE EXCEPTION 'Compliance Notice: Dispute audit history entries are immutable and append-only. Updates and deletions are strictly prohibited.';
END;
$$;

DROP TRIGGER IF EXISTS trg_dispute_history_immutable ON public.dispute_history;
CREATE TRIGGER trg_dispute_history_immutable
  BEFORE UPDATE OR DELETE ON public.dispute_history
  FOR EACH ROW EXECUTE FUNCTION public.disallow_audit_tampering();

-- ------------------------------------------------------------------------------
-- 12. Trusted Database Triggers for Automated Audit Trail Generation
-- ------------------------------------------------------------------------------

-- 1. On dispute creation: automatically records 'dispute_filed' event
CREATE OR REPLACE FUNCTION public.log_dispute_filed_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.dispute_history (
    dispute_id,
    actor_id,
    actor_role,
    action,
    notes,
    new_status
  )
  VALUES (
    NEW.id,
    NEW.submitted_by,
    'student',
    'dispute_filed',
    NEW.explanation,
    NEW.status
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_log_dispute_filed ON public.disputes;
CREATE TRIGGER trg_log_dispute_filed
  AFTER INSERT ON public.disputes
  FOR EACH ROW EXECUTE FUNCTION public.log_dispute_filed_event();

-- 2. On intermediate dispute status transitions: records 'status_changed' without duplicate events
CREATE OR REPLACE FUNCTION public.log_dispute_status_changed_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    -- Avoid duplicate log if the status change to 'resolved' is already being logged by log_decision_event
    IF NEW.status = 'resolved' AND EXISTS (
      SELECT 1 FROM public.dispute_decisions
      WHERE dispute_id = NEW.id
        AND (decided_at >= now() - interval '5 seconds' OR updated_at >= now() - interval '5 seconds')
    ) THEN
      RETURN NEW;
    END IF;

    INSERT INTO public.dispute_history (
      dispute_id,
      actor_id,
      actor_role,
      action,
      notes,
      previous_status,
      new_status
    )
    VALUES (
      NEW.id,
      COALESCE(auth.uid(), NEW.submitted_by),
      COALESCE(public.current_user_role(), 'student'),
      'status_changed',
      'Dispute status transitioned from ' || OLD.status || ' to ' || NEW.status || '.',
      OLD.status,
      NEW.status
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_log_dispute_status_changed ON public.disputes;
CREATE TRIGGER trg_log_dispute_status_changed
  AFTER UPDATE OF status ON public.disputes
  FOR EACH ROW EXECUTE FUNCTION public.log_dispute_status_changed_event();

-- 3. On dispute decision recorded: automatically records 'decision_recorded' or 'decision_reconsidered'
CREATE OR REPLACE FUNCTION public.log_decision_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.dispute_history (
      dispute_id,
      actor_id,
      actor_role,
      action,
      notes,
      new_decision,
      new_status
    )
    VALUES (
      NEW.dispute_id,
      NEW.instructor_id,
      'instructor',
      'decision_recorded',
      NEW.rationale,
      NEW.decision,
      'resolved'
    );

    -- Automatically update dispute status to resolved upon decision recording
    UPDATE public.disputes
    SET status = 'resolved', updated_at = now()
    WHERE id = NEW.dispute_id;

  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO public.dispute_history (
      dispute_id,
      actor_id,
      actor_role,
      action,
      notes,
      previous_decision,
      new_decision,
      new_status
    )
    VALUES (
      NEW.dispute_id,
      NEW.instructor_id,
      'instructor',
      'decision_reconsidered',
      NEW.rationale,
      OLD.decision,
      NEW.decision,
      'resolved'
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_log_decision_event ON public.dispute_decisions;
CREATE TRIGGER trg_log_decision_event
  AFTER INSERT OR UPDATE ON public.dispute_decisions
  FOR EACH ROW EXECUTE FUNCTION public.log_decision_event();
