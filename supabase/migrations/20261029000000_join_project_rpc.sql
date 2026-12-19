-- Migration: Add join_project_by_code RPC for secure team membership enrollment
-- Allows an authenticated user to join a project via invitation code without exposing read access to all projects.

CREATE OR REPLACE FUNCTION public.join_project_by_code(p_invitation_code text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_project public.projects%ROWTYPE;
  v_user_id uuid := auth.uid();
  v_existing_member public.project_members%ROWTYPE;
BEGIN
  -- 1. Ensure user is authenticated
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Authentication required to join a project.'
    );
  END IF;

  -- 2. Validate input code
  IF p_invitation_code IS NULL OR char_length(trim(p_invitation_code)) < 4 THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Please enter a valid invitation code (minimum 4 characters).'
    );
  END IF;

  -- 3. Find project matching code (case-insensitive comparison)
  SELECT * INTO v_project
  FROM public.projects
  WHERE upper(trim(invitation_code)) = upper(trim(p_invitation_code));

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Invalid invitation code. No active project matches this code.'
    );
  END IF;

  -- 4. Check if project is archived
  IF v_project.status = 'archived' THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'This project is archived and cannot accept new members.'
    );
  END IF;

  -- 5. Check if user is already a member
  SELECT * INTO v_existing_member
  FROM public.project_members
  WHERE project_id = v_project.id AND user_id = v_user_id;

  IF FOUND THEN
    RETURN jsonb_build_object(
      'success', true,
      'projectId', v_project.id,
      'alreadyJoined', true,
      'message', 'You are already enrolled in this project.'
    );
  END IF;

  -- 6. Insert new member with role 'member' (never allow elevation to 'instructor' or 'owner')
  INSERT INTO public.project_members (project_id, user_id, role)
  VALUES (v_project.id, v_user_id, 'member');

  RETURN jsonb_build_object(
    'success', true,
    'projectId', v_project.id,
    'alreadyJoined', false,
    'message', 'Successfully joined project.'
  );
END;
$$;

-- Revoke public execution and restrict to authenticated users
REVOKE EXECUTE ON FUNCTION public.join_project_by_code(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.join_project_by_code(text) TO authenticated;
