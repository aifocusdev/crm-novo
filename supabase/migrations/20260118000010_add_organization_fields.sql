-- =====================================================
-- ADD MISSING FIELDS TO ORGANIZATIONS TABLE
-- These fields are used in the organization settings form
-- =====================================================

-- Add description column
ALTER TABLE organizations
ADD COLUMN IF NOT EXISTS description TEXT;

-- Add website column
ALTER TABLE organizations
ADD COLUMN IF NOT EXISTS website VARCHAR(255);

-- Add email column
ALTER TABLE organizations
ADD COLUMN IF NOT EXISTS email VARCHAR(255);

-- Add phone column
ALTER TABLE organizations
ADD COLUMN IF NOT EXISTS phone VARCHAR(50);

-- Add address column
ALTER TABLE organizations
ADD COLUMN IF NOT EXISTS address TEXT;

-- Add logo column (different from logo_url)
ALTER TABLE organizations
ADD COLUMN IF NOT EXISTS logo TEXT;

-- Add created_by column
ALTER TABLE organizations
ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id);

-- Add comments
COMMENT ON COLUMN organizations.description IS 'Organization description';
COMMENT ON COLUMN organizations.website IS 'Organization website URL';
COMMENT ON COLUMN organizations.email IS 'Organization contact email';
COMMENT ON COLUMN organizations.phone IS 'Organization contact phone';
COMMENT ON COLUMN organizations.address IS 'Organization address';
COMMENT ON COLUMN organizations.logo IS 'Organization logo URL';
COMMENT ON COLUMN organizations.created_by IS 'User who created the organization';
