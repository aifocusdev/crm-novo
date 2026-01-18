-- =====================================================
-- FIX ORGANIZATION MEMBERS & ORGANIZATIONS RLS POLICIES
-- Allow users to see their own membership records
-- and update organizations they administer
-- =====================================================

-- =====================================================
-- STEP 1: Fix helper functions to use SECURITY DEFINER
-- This allows the functions to bypass RLS when checking permissions
-- =====================================================

-- Drop and recreate the admin check function with SECURITY DEFINER
CREATE OR REPLACE FUNCTION is_organization_admin(org_id UUID)
RETURNS BOOLEAN
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1
        FROM organization_members
        WHERE organization_id = org_id
        AND user_id = auth.uid()
        AND role IN ('owner', 'admin')
        AND is_active = true
    );
END;
$$ LANGUAGE plpgsql;

-- Drop and recreate the member check function with SECURITY DEFINER
CREATE OR REPLACE FUNCTION is_organization_member(org_id UUID)
RETURNS BOOLEAN
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1
        FROM organization_members
        WHERE organization_id = org_id
        AND user_id = auth.uid()
        AND is_active = true
    );
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- STEP 2: Fix organization_members policies
-- =====================================================

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Members can view their organization members" ON organization_members;
DROP POLICY IF EXISTS "Users can view their own memberships" ON organization_members;
DROP POLICY IF EXISTS "Users can view members in their organizations" ON organization_members;
DROP POLICY IF EXISTS "Admins can manage members" ON organization_members;

-- Create new policy that allows users to see their own memberships
-- This is critical - users need to be able to see their OWN membership records
CREATE POLICY "Users can view their own memberships"
ON organization_members FOR SELECT
USING (user_id = auth.uid());

-- Admins can manage members in their org (INSERT, UPDATE, DELETE)
CREATE POLICY "Admins can manage members"
ON organization_members FOR ALL
USING (
    -- Either the user is admin of this org (using SECURITY DEFINER function)
    is_organization_admin(organization_id)
    -- Or user is creating/managing their own membership record
    OR (user_id = auth.uid())
)
WITH CHECK (
    is_organization_admin(organization_id)
    OR (user_id = auth.uid())
);

-- =====================================================
-- STEP 3: Fix organizations policies
-- =====================================================

DROP POLICY IF EXISTS "Admins can update their organizations" ON organizations;

-- Admins and owners can update their organizations
CREATE POLICY "Admins can update their organizations"
ON organizations FOR UPDATE
USING (is_organization_admin(id))
WITH CHECK (is_organization_admin(id));
