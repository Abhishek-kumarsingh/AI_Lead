-- INSTRUCTIONS:
-- 1. Go to your Supabase Dashboard -> Authentication -> Users
-- 2. Click "Add User" -> "Create new user" (enter an email/password)
-- 3. Copy the "User UID" of the newly created user (it looks like a long code, e.g., 5f3d2b...)
-- 4. Paste that UID inside the quotes below where it says REPLACE_WITH_YOUR_USER_UID
-- 5. Run this entire script in the SQL Editor to set up your profile and organization manually.

DO $$
DECLARE
  -- PASTE YOUR COPIED USER UID HERE:
  target_user_id uuid := 'REPLACE_WITH_YOUR_USER_UID'; 
  
  -- You can change these if you want
  org_name text := 'My Test Company';
  user_full_name text := 'Test User';
  user_email text := 'test@example.com'; 
  
  new_org_id uuid;
BEGIN
  -- 1. Create the Organization
  INSERT INTO organizations (name)
  VALUES (org_name)
  RETURNING id INTO new_org_id;

  -- 2. Create the Profile linked to the User and Organization
  INSERT INTO profiles (id, organization_id, email, full_name, role)
  VALUES (target_user_id, new_org_id, user_email, user_full_name, 'admin');

  RAISE NOTICE 'SUCCESS! Organization and Profile created for user %', target_user_id;
END $$;
