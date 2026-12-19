-- ==============================================================================
-- Migration: 20261029000001_signup_role_selection.sql
-- Description: Update auth.users trigger to support explicit, validated Student and Instructor signup.
-- Validates role metadata on signup ('signup_role' / 'role') while preserving
-- strict post-signup immutability via trg_protect_profile_role.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_raw_role text;
  v_role text;
  v_default_course text;
BEGIN
  -- Extract explicit signup role from user metadata: check 'signup_role' first, then 'role'
  v_raw_role := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data->>'signup_role'), ''),
    NULLIF(trim(NEW.raw_user_meta_data->>'role'), '')
  );

  -- Explicit, validated role assignment: only allow 'instructor' if explicitly specified; otherwise default to 'student'
  IF lower(v_raw_role) = 'instructor' THEN
    v_role := 'instructor';
    v_default_course := 'CS 440 Lead';
  ELSE
    v_role := 'student';
    v_default_course := 'CS 440';
  END IF;

  INSERT INTO public.profiles (id, name, email, role, course)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'name'), ''), split_part(NEW.email, '@', 1)),
    NEW.email,
    v_role,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'course'), ''), v_default_course)
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    updated_at = now();

  RETURN NEW;
END;
$$;

-- Ensure the trigger is attached to auth.users after insert
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Force PostgREST schema cache reload
NOTIFY pgrst, 'reload schema';
