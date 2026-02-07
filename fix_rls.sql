-- Allow authenticated users to create organizations
CREATE POLICY "Users can create organizations"
  ON organizations FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Optional: If you want to allow anyone to create an organization (e.g. during signup before email confirmation if you were doing that, but you are using auth.uid() so you need to be authenticated)
-- Since the current flow signs up then inserts, the user IS authenticated (if email confirmation is disabled) OR they are NOT (if email confirmation is enabled).

-- If email confirmation is ENABLED, the user context will NOT be available immediately after signUp unless 'session' is returned.
-- Usually, for email confirmation flows, you use a database trigger on auth.users to create the profile, OR you wait until they log in to create the profile.
-- But assuming email confirmation is DISABLED or the user is okay with the current flow:

-- We also need to ensuring the user can actually insert the organization.
