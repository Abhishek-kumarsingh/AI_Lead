-- FIX: Infinite Recursion in RLS Policies

-- 1. Create a secure function to look up the organization ID
-- 'SECURITY DEFINER' allows this function to bypass RLS, breaking the loop.
CREATE OR REPLACE FUNCTION get_my_org_id()
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT organization_id FROM profiles WHERE id = auth.uid() LIMIT 1;
$$;

-- 2. Drop the broken, recursive policy on 'profiles'
DROP POLICY IF EXISTS "Users can view profiles in own organization" ON profiles;

-- 3. Create the new fixed policy using the secure function
CREATE POLICY "Users can view profiles in own organization"
ON profiles FOR SELECT
TO authenticated
USING (
  organization_id = get_my_org_id()
);

-- 4. Update other tables to use this optimized function (prevents complex nesting)

-- Leads
DROP POLICY IF EXISTS "Users can view leads in own organization" ON leads;
DROP POLICY IF EXISTS "Users can insert leads in own organization" ON leads;
DROP POLICY IF EXISTS "Users can update leads in own organization" ON leads;
DROP POLICY IF EXISTS "Users can delete leads in own organization" ON leads;

CREATE POLICY "Users can view leads in own organization" ON leads FOR SELECT USING (organization_id = get_my_org_id());
CREATE POLICY "Users can insert leads in own organization" ON leads FOR INSERT WITH CHECK (organization_id = get_my_org_id());
CREATE POLICY "Users can update leads in own organization" ON leads FOR UPDATE USING (organization_id = get_my_org_id());
CREATE POLICY "Users can delete leads in own organization" ON leads FOR DELETE USING (organization_id = get_my_org_id());

-- Lead Activity
DROP POLICY IF EXISTS "Users can view activity in own organization" ON lead_activity;
CREATE POLICY "Users can view activity in own organization" ON lead_activity FOR SELECT USING (organization_id = get_my_org_id());

-- Predictions
DROP POLICY IF EXISTS "Users can view predictions in own organization" ON predictions;
CREATE POLICY "Users can view predictions in own organization" ON predictions FOR SELECT USING (organization_id = get_my_org_id());

-- Outcomes
DROP POLICY IF EXISTS "Users can view outcomes in own organization" ON outcomes;
CREATE POLICY "Users can view outcomes in own organization" ON outcomes FOR SELECT USING (organization_id = get_my_org_id());

-- Profiles (Update other policies for consistency)
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;

CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (id = auth.uid());
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (id = auth.uid());
