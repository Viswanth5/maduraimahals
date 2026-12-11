-- =====================================================================
-- MADURAIMAHALS.COM - MIGRATION 004: BOOKING ROUTING & DATE AVAILABILITY
-- =====================================================================
-- Run this in your Supabase SQL Editor after supabase/schema.sql.
-- =====================================================================

-- 1. Automatically resolve mahal_id and owner_id from mahal_slug on booking INSERT
--    so customer bookings always route to the right owner without exposing owner_id publicly.
CREATE OR REPLACE FUNCTION public.resolve_booking_mahal_owner()
RETURNS TRIGGER AS $$
DECLARE
    found_mahal_id UUID;
    found_owner_id UUID;
BEGIN
    IF NEW.mahal_id IS NOT NULL AND NEW.owner_id IS NULL THEN
        SELECT id, owner_id INTO found_mahal_id, found_owner_id
        FROM public.mahals
        WHERE id = NEW.mahal_id
        LIMIT 1;
    ELSIF NEW.mahal_slug IS NOT NULL AND (NEW.mahal_id IS NULL OR NEW.owner_id IS NULL) THEN
        SELECT id, owner_id INTO found_mahal_id, found_owner_id
        FROM public.mahals
        WHERE slug = NEW.mahal_slug
        LIMIT 1;
    END IF;

    IF found_mahal_id IS NOT NULL THEN
        NEW.mahal_id := COALESCE(NEW.mahal_id, found_mahal_id);
        NEW.owner_id := COALESCE(NEW.owner_id, found_owner_id);
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_resolve_booking_mahal_owner ON public.bookings;
CREATE TRIGGER trg_resolve_booking_mahal_owner
    BEFORE INSERT ON public.bookings
    FOR EACH ROW EXECUTE FUNCTION public.resolve_booking_mahal_owner();

-- 2. Public-safe RPC returning ONLY approved/blocked date ranges (no customer PII)
--    Rejected ('Cancelled') and pending ('New Request', 'Under Review') bookings
--    do NOT block dates on the public website.
CREATE OR REPLACE FUNCTION public.get_public_unavailable_dates()
RETURNS TABLE (
    mahal_id UUID,
    mahal_slug TEXT,
    start_date DATE,
    end_date DATE,
    reason_type TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        b.mahal_id,
        COALESCE(b.mahal_slug, m.slug) AS mahal_slug,
        b.start_date,
        b.end_date,
        'booked'::TEXT AS reason_type
    FROM public.bookings b
    LEFT JOIN public.mahals m ON m.id = b.mahal_id
    WHERE b.status IN ('Confirmed', 'Partially Paid', 'Fully Paid', 'Completed')
      AND b.end_date >= CURRENT_DATE

    UNION ALL

    SELECT
        cb.mahal_id,
        m.slug AS mahal_slug,
        cb.start_date,
        cb.end_date,
        COALESCE(cb.block_type, 'blocked')::TEXT AS reason_type
    FROM public.calendar_blocks cb
    LEFT JOIN public.mahals m ON m.id = cb.mahal_id
    WHERE cb.end_date >= CURRENT_DATE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.get_public_unavailable_dates() TO anon, authenticated;
