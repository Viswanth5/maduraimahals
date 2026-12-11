-- =====================================================================
-- MADURAIMAHALS.COM - MIGRATION 002: VISUAL MAHAL LAYOUT DESIGNER
-- =====================================================================
-- Execution order:
--   1. Ensure base schema (supabase/schema.sql) is already applied
--      (specifically public.mahal_owners and public.mahals).
--   2. Run this entire script in the Supabase SQL Editor.
-- =====================================================================

CREATE TABLE IF NOT EXISTS public.mahal_layouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mahal_id UUID NOT NULL REFERENCES public.mahals(id) ON DELETE CASCADE UNIQUE,
    owner_id UUID NOT NULL REFERENCES public.mahal_owners(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
    canvas_width INTEGER NOT NULL DEFAULT 1000,
    canvas_height INTEGER NOT NULL DEFAULT 680,
    layout_data JSONB NOT NULL DEFAULT '{"elements":[]}'::jsonb,
    calculated_guest_capacity INTEGER NOT NULL DEFAULT 0,
    calculated_dining_capacity INTEGER NOT NULL DEFAULT 0,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mahal_layouts_mahal_id ON public.mahal_layouts(mahal_id);
CREATE INDEX IF NOT EXISTS idx_mahal_layouts_owner_id ON public.mahal_layouts(owner_id);
CREATE INDEX IF NOT EXISTS idx_mahal_layouts_status ON public.mahal_layouts(status);

-- Enable Row Level Security
ALTER TABLE public.mahal_layouts ENABLE ROW LEVEL SECURITY;

-- 1. Customers & anonymous visitors can ONLY read published layouts
DROP POLICY IF EXISTS "Public can view published mahal layouts" ON public.mahal_layouts;
CREATE POLICY "Public can view published mahal layouts"
    ON public.mahal_layouts FOR SELECT
    USING (status = 'published');

-- 2. Authenticated owners can read their own layouts (draft or published)
DROP POLICY IF EXISTS "Owners can view own mahal layouts" ON public.mahal_layouts;
CREATE POLICY "Owners can view own mahal layouts"
    ON public.mahal_layouts FOR SELECT
    TO authenticated
    USING (
        owner_id IN (
            SELECT id FROM public.mahal_owners WHERE user_id = auth.uid()
        )
    );

-- 3. Authenticated owners can insert layouts only for their own mahals
DROP POLICY IF EXISTS "Owners can insert own mahal layouts" ON public.mahal_layouts;
CREATE POLICY "Owners can insert own mahal layouts"
    ON public.mahal_layouts FOR INSERT
    TO authenticated
    WITH CHECK (
        owner_id IN (
            SELECT id FROM public.mahal_owners WHERE user_id = auth.uid()
        )
        AND mahal_id IN (
            SELECT id FROM public.mahals WHERE owner_id = mahal_layouts.owner_id
        )
    );

-- 4. Authenticated owners can update only their own layouts
DROP POLICY IF EXISTS "Owners can update own mahal layouts" ON public.mahal_layouts;
CREATE POLICY "Owners can update own mahal layouts"
    ON public.mahal_layouts FOR UPDATE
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
        AND mahal_id IN (
            SELECT id FROM public.mahals WHERE owner_id = mahal_layouts.owner_id
        )
    );

-- 5. Authenticated owners can delete only their own layouts
DROP POLICY IF EXISTS "Owners can delete own mahal layouts" ON public.mahal_layouts;
CREATE POLICY "Owners can delete own mahal layouts"
    ON public.mahal_layouts FOR DELETE
    TO authenticated
    USING (
        owner_id IN (
            SELECT id FROM public.mahal_owners WHERE user_id = auth.uid()
        )
    );
