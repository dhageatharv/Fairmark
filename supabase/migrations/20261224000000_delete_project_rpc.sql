-- ==============================================================================
-- Migration: 20261224000000_delete_project_rpc.sql
-- Description: Adds owner-only DELETE RLS policy on public.projects and a
-- secure transactional RPC `public.delete_project(uuid)` that enforces
-- project ownership, preserves academic dispute audit trails, and cascades
-- associated project records cleanly.
-- ==============================================================================

-- 1. Add missing DELETE RLS policy on public.projects (owner-only)
DROP POLICY IF EXISTS "projects_delete_owner" ON public.projects;
CREATE POLICY "projects_delete_owner"
  ON public.projects FOR DELETE
  TO authenticated
  USING (owner_id = auth.uid());

-- 2. Secure transactional RPC for permanent project deletion
DROP FUNCTION IF EXISTS public.delete_project(uuid);

CREATE OR REPLACE FUNCTION public.delete_project(p_project_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_project record;
BEGIN
  -- 1. Authentication check
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Authentication required: You must be signed in to delete a project.'
    );
  END IF;

  -- 2. Input validation
  IF p_project_id IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Invalid project ID.'
    );
  END IF;

  -- 3. Fetch project record
  SELECT id, name, owner_id
  INTO v_project
  FROM public.projects
  WHERE id = p_project_id;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Project not found or already deleted.'
    );
  END IF;

  -- 4. Database-enforced authorization check: Only the project owner may delete
  IF v_project.owner_id != v_user_id THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Authorization error: Only the project owner can permanently delete this project.'
    );
  END IF;

  -- 5. Academic Audit Retention Check (pre-flight before any deletion)
  -- Projects with formal disputes / adjudication / audit history cannot be deleted
  -- under ON DELETE RESTRICT and institutional compliance rules.
  IF EXISTS (SELECT 1 FROM public.disputes WHERE project_id = p_project_id) THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Data Retention Policy: Project "' || v_project.name || '" cannot be permanently deleted because it contains formal academic dispute records that must be preserved under institutional audit rules.'
    );
  END IF;

  -- 6. Permanently delete project (cascades to project_members, tasks, contribution_claims, and claim_reviews)
  DELETE FROM public.projects
  WHERE id = p_project_id
    AND owner_id = v_user_id;

  RETURN jsonb_build_object(
    'success', true,
    'message', 'Project "' || v_project.name || '" and its associated data have been permanently deleted.'
  );
END;
$$;

-- Restrict execution strictly to authenticated users and service_role
REVOKE EXECUTE ON FUNCTION public.delete_project(uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.delete_project(uuid) FROM anon;
GRANT EXECUTE ON FUNCTION public.delete_project(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.delete_project(uuid) TO service_role;

-- Reload PostgREST schema cache so the RPC is immediately discoverable
NOTIFY pgrst, 'reload schema';
