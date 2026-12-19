-- ==============================================================================
-- Migration: 20261029000002_account_deletion_rpc.sql
-- Description: Secure server-side RPC for permanent account deletion.
-- Ensures strict authorization, handles project ownership succession,
-- enforces data retention compliance for academic dispute audit trails,
-- frees the user's institutional email address for reuse, and reloads schema cache.
-- ==============================================================================

DROP FUNCTION IF EXISTS public.delete_user_account();

CREATE OR REPLACE FUNCTION public.delete_user_account()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_role text;
  v_owned_project record;
  v_successor_id uuid;
BEGIN
  -- 1. Authorization check: User must be signed in with valid authenticated JWT
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Authentication required: You must be signed in to delete your account.'
    );
  END IF;

  -- 2. Retrieve verified user role
  SELECT role INTO v_role FROM public.profiles WHERE id = v_user_id;
  IF v_role IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Profile not found: Cannot resolve user profile for account deletion.'
    );
  END IF;

  -- 3. Academic Audit Trail Integrity Checks:
  -- Records tied to formal dispute proceedings, legal binding decisions,
  -- or immutable audit histories must be preserved and cannot be purged.
  IF EXISTS (SELECT 1 FROM public.disputes WHERE submitted_by = v_user_id) THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Data Retention Policy: Account cannot be permanently deleted because your record is tied to official academic dispute proceedings that must be preserved under institutional compliance rules.'
    );
  END IF;

  IF EXISTS (SELECT 1 FROM public.dispute_decisions WHERE instructor_id = v_user_id) THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Data Retention Policy: Account cannot be permanently deleted because you have recorded formal instructor adjudication decisions that are permanent legal audit artifacts under institutional compliance rules.'
    );
  END IF;

  IF EXISTS (SELECT 1 FROM public.dispute_history WHERE actor_id = v_user_id) THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Data Retention Policy: Account cannot be permanently deleted because your actions are recorded in the append-only dispute audit trail.'
    );
  END IF;

  -- 4. Check for contested contribution claims:
  IF EXISTS (
    SELECT 1 FROM public.contribution_claims c
    JOIN public.disputes d ON d.claim_id = c.id
    WHERE c.author_id = v_user_id
  ) THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Data Retention Policy: Account cannot be deleted because one or more of your contribution claims are part of an academic dispute record.'
    );
  END IF;

  -- 5. Check for peer reviews under active dispute:
  IF EXISTS (
    SELECT 1 FROM public.claim_reviews r
    JOIN public.disputes d ON d.claim_id = r.claim_id
    WHERE r.reviewer_id = v_user_id
      AND d.status IN ('open', 'under_review')
  ) THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Data Retention Policy: Account cannot be deleted while a peer review you submitted is part of an active dispute under instructor review.'
    );
  END IF;

  -- 6. Check if user is instructor for projects with open/under-review disputes:
  IF EXISTS (
    SELECT 1 FROM public.projects p
    JOIN public.disputes d ON d.project_id = p.id
    WHERE p.instructor_id = v_user_id
      AND d.status IN ('open', 'under_review')
  ) THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Data Retention Policy: Account cannot be permanently deleted while you are the assigned instructor for a project with unresolved active disputes.'
    );
  END IF;

  -- 7. Pre-flight Project Oversight Check:
  -- If user is the sole member of ANY owned project that has academic disputes on record,
  -- abort BEFORE any database modifications are made.
  IF EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.owner_id = v_user_id
      AND NOT EXISTS (
        SELECT 1 FROM public.project_members pm
        WHERE pm.project_id = p.id AND pm.user_id != v_user_id
      )
      AND EXISTS (
        SELECT 1 FROM public.disputes d
        WHERE d.project_id = p.id
      )
  ) THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Project Oversight: Cannot delete account while you are the sole member of a project with academic disputes on record. Please transfer project ownership before deleting your account.'
    );
  END IF;

  -- --------------------------------------------------------------------------
  -- All pre-flight compliance & retention validations passed.
  -- Begin atomic modifications within the single transaction.
  -- --------------------------------------------------------------------------

  -- 8. Handle Project Ownership Succession:
  FOR v_owned_project IN
    SELECT id, name FROM public.projects WHERE owner_id = v_user_id
  LOOP
    -- Look for a successor member to promote to owner
    SELECT user_id INTO v_successor_id
    FROM public.project_members
    WHERE project_id = v_owned_project.id
      AND user_id != v_user_id
    ORDER BY joined_at ASC
    LIMIT 1;

    IF v_successor_id IS NOT NULL THEN
      -- Promote the oldest existing member to owner
      UPDATE public.projects
      SET owner_id = v_successor_id, updated_at = now()
      WHERE id = v_owned_project.id;

      UPDATE public.project_members
      SET role = 'owner'
      WHERE project_id = v_owned_project.id AND user_id = v_successor_id;
    ELSE
      -- Sole member with no disputes (guaranteed by pre-flight check 7) -> delete project
      DELETE FROM public.projects WHERE id = v_owned_project.id;
    END IF;
  END LOOP;

  -- 9. If user was assigned as instructor on any other project, disassociate cleanly
  UPDATE public.projects
  SET instructor_id = NULL, updated_at = now()
  WHERE instructor_id = v_user_id;

  -- 10. Remove any remaining project memberships
  DELETE FROM public.project_members WHERE user_id = v_user_id;

  -- 11. Disassociate user from task creation history
  UPDATE public.tasks
  SET created_by = NULL
  WHERE created_by = v_user_id;

  -- 12. Delete user's own uncontested contribution claims and reviews
  DELETE FROM public.claim_reviews WHERE reviewer_id = v_user_id;
  DELETE FROM public.contribution_claims WHERE author_id = v_user_id;

  -- 13. Delete user profile and auth record (clears sessions, identities, credentials)
  -- Deleting from auth.users cascades to auth.identities and auth.sessions, freeing email for reuse
  DELETE FROM public.profiles WHERE id = v_user_id;
  DELETE FROM auth.users WHERE id = v_user_id;

  RETURN jsonb_build_object(
    'success', true,
    'message', 'User account and associated personal data have been permanently deleted.'
  );

END;
$$;

-- Grant execution to authenticated users and service_role
REVOKE EXECUTE ON FUNCTION public.delete_user_account() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.delete_user_account() FROM anon;
GRANT EXECUTE ON FUNCTION public.delete_user_account() TO authenticated;
GRANT EXECUTE ON FUNCTION public.delete_user_account() TO service_role;

-- Force PostgREST schema cache reload so the function is immediately discoverable
NOTIFY pgrst, 'reload schema';
