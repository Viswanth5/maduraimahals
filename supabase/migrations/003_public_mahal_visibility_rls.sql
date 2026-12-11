-- =====================================================================
-- MADURAIMAHALS.COM - MIGRATION 003: OWNER REGISTRATION & PUBLIC VISIBILITY RLS
-- =====================================================================
-- Non-destructive RLS & policy update.
-- Run this in your Supabase SQL Editor after supabase/schema.sql.
-- =====================================================================

-- 1. Allow authenticated users to insert their own profile if trigger was delayed
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
    ON public.profiles FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = id);

-- 2. Allow authenticated mahal owners to insert their own mahal_owners record
DROP POLICY IF EXISTS "Owners can insert own record" ON public.mahal_owners;
CREATE POLICY "Owners can insert own record"
    ON public.mahal_owners FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

-- 3. Ensure public (anon + authenticated) can read active mahals,
--    and owners can always read their own mahals regardless of status
DROP POLICY IF EXISTS "Public can view active mahals" ON public.mahals;
CREATE POLICY "Public can view active mahals"
    ON public.mahals FOR SELECT
    USING (
        status = 'active'
        OR auth.uid() IN (
            SELECT user_id FROM public.mahal_owners WHERE id = mahals.owner_id
        )
    );

-- 4. Ensure owners can insert, update, and delete ONLY their own mahals
DROP POLICY IF EXISTS "Owners can insert own mahals" ON public.mahals;
CREATE POLICY "Owners can insert own mahals"
    ON public.mahals FOR INSERT
    TO authenticated
    WITH CHECK (
        owner_id IN (
            SELECT id FROM public.mahal_owners WHERE user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Owners can update own mahals" ON public.mahals;
CREATE POLICY "Owners can update own mahals"
    ON public.mahals FOR UPDATE
    TO authenticated
    USING (
        owner_id IN (
            SELECT id FROM public.mahal_owners WHERE user_id = auth.uid()
        )
    )
    WITH CHECK (
        owner_id IN (
            SELECT id FROM public.mahal_owners WHERE user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Owners can delete own mahals" ON public.mahals;
CREATE POLICY "Owners can delete own mahals"
    ON public.mahals FOR DELETE
    TO authenticated
    USING (
        owner_id IN (
            SELECT id FROM public.mahal_owners WHERE user_id = auth.uid()
        )
    );
