-- =====================================================
-- USERS TABLE RLS POLICIES
-- Allow users to view and update their own profiles
-- =====================================================

-- Check if users table exists before creating policies
DO $$
BEGIN
    -- Only proceed if the users table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'users') THEN

        -- Enable RLS on users table
        ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

        -- Drop existing policies if they exist
        DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;
        DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;
        DROP POLICY IF EXISTS "Users can insert their own profile" ON public.users;

        -- Users can view their own profile
        CREATE POLICY "Users can view their own profile"
        ON public.users FOR SELECT
        USING (id = auth.uid());

        -- Users can update their own profile
        CREATE POLICY "Users can update their own profile"
        ON public.users FOR UPDATE
        USING (id = auth.uid())
        WITH CHECK (id = auth.uid());

        -- Users can insert their own profile (for initial creation via trigger)
        CREATE POLICY "Users can insert their own profile"
        ON public.users FOR INSERT
        WITH CHECK (id = auth.uid());

        RAISE NOTICE 'RLS policies created for users table';
    ELSE
        RAISE NOTICE 'users table does not exist, skipping RLS policies';
    END IF;
END
$$;
