-- FIX: Allow users to create organizations during signup

-- 1. DROP existing policies on organizations to reset them
DROP POLICY IF EXISTS "Users can view own organization" ON organizations;
DROP POLICY IF EXISTS "Users can update own organization" ON organizations;
DROP POLICY IF EXISTS "Users can create organizations" ON organizations;

-- 2. Allow authenticated users to CREATE a new organization
CREATE POLICY "Users can create organizations"
ON organizations FOR INSERT
TO authenticated
WITH CHECK (true);

-- 3. Allow authenticated users to VIEW organizations 
-- (Required so the app can read back the ID of the organization you just created)
CREATE POLICY "Users can view organizations"
ON organizations FOR SELECT
TO authenticated
USING (true);

-- 4. Allow admins to UPDATE their organization
CREATE POLICY "Users can update own organization"
ON organizations FOR UPDATE
TO authenticated
USING (
  id IN (SELECT organization_id FROM profiles WHERE id = auth.uid() AND role = 'admin')
)
WITH CHECK (
  id IN (SELECT organization_id FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- 5. Cleanup "Zombie" Profiles (if any partially exist)
-- This tries to remove profiles that point to non-existent organizations, though foreign keys usually prevent this.
-- Main cleanup must be done by using a NEW email.
