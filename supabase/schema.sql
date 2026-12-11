-- =====================================================================
-- MADURAIMAHALS.COM - SUPABASE DATABASE SCHEMA & ROW LEVEL SECURITY (RLS)
-- =====================================================================
-- Run this script in your Supabase SQL Editor:
-- Project: https://cmzohzpqjyzyifahqusn.supabase.co
-- =====================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. PROFILES TABLE (Linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL DEFAULT '',
    phone TEXT,
    email TEXT,
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'mahal_owner', 'admin')),
    language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'ta')),
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. MAHAL OWNERS TABLE
CREATE TABLE IF NOT EXISTS public.mahal_owners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    owner_name TEXT NOT NULL,
    business_name TEXT,
    phone TEXT,
    email TEXT,
    city TEXT DEFAULT 'Madurai',
    area TEXT,
    verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected', 'suspended')),
    verification_notes TEXT,
    gst_number TEXT,
    trade_license TEXT,
    fssai_number TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. MAHALS TABLE
CREATE TABLE IF NOT EXISTS public.mahals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES public.mahal_owners(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    tagline TEXT,
    address TEXT,
    area TEXT NOT NULL,
    city TEXT NOT NULL DEFAULT 'Madurai',
    phone TEXT,
    email TEXT,
    capacity INTEGER,
    dining_capacity INTEGER,
    seating_dining_capacity JSONB DEFAULT '{}'::jsonb,
    starting_price NUMERIC NOT NULL DEFAULT 50000,
    rating NUMERIC DEFAULT 4.8,
    review_count INTEGER DEFAULT 0,
    image TEXT,
    gallery JSONB DEFAULT '[]'::jsonb,
    amenities JSONB DEFAULT '[]'::jsonb,
    config JSONB DEFAULT '{}'::jsonb,
    catering_details JSONB DEFAULT '{}'::jsonb,
    decor_details JSONB DEFAULT '{}'::jsonb,
    rooms_details JSONB DEFAULT '{}'::jsonb,
    verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected', 'suspended')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'unavailable', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ensure seating_dining_capacity exists on existing deployments and remove fixed capacity defaults
ALTER TABLE public.mahals ADD COLUMN IF NOT EXISTS seating_dining_capacity JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.mahals ALTER COLUMN capacity DROP DEFAULT;
ALTER TABLE public.mahals ALTER COLUMN dining_capacity DROP DEFAULT;

-- 5. BOOKINGS TABLE
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_ref TEXT NOT NULL UNIQUE,
    customer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    mahal_id UUID REFERENCES public.mahals(id) ON DELETE SET NULL,
    mahal_slug TEXT,
    owner_id UUID REFERENCES public.mahal_owners(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT,
    customer_city TEXT DEFAULT 'Madurai',
    event_type TEXT DEFAULT 'Wedding',
    selected_events JSONB DEFAULT '[]'::jsonb,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    event_days_count INTEGER DEFAULT 1,
    guests INTEGER NOT NULL DEFAULT 100,
    guest_breakdown JSONB DEFAULT '{}'::jsonb,
    rooms_required INTEGER DEFAULT 0,
    selected_extra_rooms INTEGER DEFAULT 0,
    room_nights_count INTEGER DEFAULT 1,
    catering_choice TEXT DEFAULT 'in_house',
    selected_catering_pkg_id TEXT,
    catering_package_name TEXT,
    catering_per_person NUMERIC DEFAULT 0,
    decor_choice TEXT DEFAULT 'in_house',
    selected_decor_pkg_id TEXT,
    decor_package_name TEXT,
    decor_price NUMERIC DEFAULT 0,
    music_choice TEXT DEFAULT 'none',
    music_package_name TEXT,
    music_price NUMERIC DEFAULT 0,
    daily_schedules JSONB DEFAULT '[]'::jsonb,
    special_notes TEXT,
    customer_estimated_total NUMERIC NOT NULL DEFAULT 0,
    owner_final_quote NUMERIC NOT NULL DEFAULT 0,
    is_quote_adjusted BOOLEAN DEFAULT FALSE,
    price_adjustment_reason TEXT DEFAULT '',
    customer_accepted_adjusted_quote BOOLEAN DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'New Request' CHECK (status IN ('New Request', 'Under Review', 'Confirmed', 'Payment Pending', 'Partially Paid', 'Fully Paid', 'Cancelled', 'Completed')),
    paid_amount NUMERIC DEFAULT 0,
    pending_amount NUMERIC DEFAULT 0,
    advance_deposit_percent NUMERIC DEFAULT 25,
    advance_required NUMERIC DEFAULT 0,
    financial_breakdown JSONB DEFAULT '{}'::jsonb,
    source TEXT DEFAULT 'MaduraiMahals Online',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. BOOKING MESSAGES TABLE
CREATE TABLE IF NOT EXISTS public.booking_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    sender_role TEXT NOT NULL CHECK (sender_role IN ('customer', 'owner', 'system', 'admin')),
    sender_name TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. CALENDAR BLOCKS TABLE
CREATE TABLE IF NOT EXISTS public.calendar_blocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mahal_id UUID REFERENCES public.mahals(id) ON DELETE CASCADE,
    owner_id UUID REFERENCES public.mahal_owners(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT NOT NULL,
    block_type TEXT DEFAULT 'maintenance' CHECK (block_type IN ('maintenance', 'private', 'blocked')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =====================================================================
-- AUTOMATIC PROFILE TRIGGER (ON auth.users INSERT)
-- =====================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    user_role TEXT;
    user_fullname TEXT;
    user_phone TEXT;
    user_lang TEXT;
    user_business TEXT;
    user_city TEXT;
    user_area TEXT;
    new_owner_id UUID;
    mahal_slug_val TEXT;
BEGIN
    user_role := CASE
        WHEN new.raw_user_meta_data->>'role' IN ('customer', 'mahal_owner')
        THEN new.raw_user_meta_data->>'role'
        ELSE 'customer'
    END;
    user_fullname := COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'owner_name', split_part(new.email, '@', 1));
    user_phone := COALESCE(new.raw_user_meta_data->>'phone', '');
    user_lang := COALESCE(new.raw_user_meta_data->>'language', 'en');
    user_business := COALESCE(new.raw_user_meta_data->>'business_name', user_fullname || ' Mahal');
    user_city := COALESCE(new.raw_user_meta_data->>'city', 'Madurai');
    user_area := COALESCE(new.raw_user_meta_data->>'area', 'Madurai Central');

    -- Insert into public.profiles
    INSERT INTO public.profiles (id, full_name, phone, email, role, language, created_at, updated_at)
    VALUES (new.id, user_fullname, user_phone, new.email, user_role, user_lang, NOW(), NOW())
    ON CONFLICT (id) DO UPDATE
    SET full_name = EXCLUDED.full_name,
        phone = EXCLUDED.phone,
        email = EXCLUDED.email,
        role = EXCLUDED.role,
        language = EXCLUDED.language,
        updated_at = NOW();

    -- If user is Mahal Owner, create record in mahal_owners
    IF user_role = 'mahal_owner' THEN
        INSERT INTO public.mahal_owners (user_id, owner_name, business_name, phone, email, city, area, verification_status, created_at, updated_at)
        VALUES (new.id, user_fullname, user_business, user_phone, new.email, user_city, user_area, 'pending', NOW(), NOW())
        ON CONFLICT (user_id) DO UPDATE
        SET owner_name = EXCLUDED.owner_name,
            business_name = EXCLUDED.business_name,
            phone = EXCLUDED.phone,
            city = EXCLUDED.city,
            area = EXCLUDED.area,
            updated_at = NOW()
        RETURNING id INTO new_owner_id;

        -- Create initial Mahal record for the owner
        mahal_slug_val := lower(regexp_replace(user_business, '[^a-zA-Z0-9]+', '-', 'g')) || '-' || substring(new.id::text, 1, 6);
        INSERT INTO public.mahals (owner_id, name, slug, address, area, city, phone, email, starting_price, verification_status, status)
        VALUES (new_owner_id, user_business, mahal_slug_val, user_area || ', ' || user_city, user_area, user_city, user_phone, new.email, 50000, 'pending', 'active')
        ON CONFLICT (slug) DO NOTHING;
    END IF;

    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger definition
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================================

-- 1. Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mahal_owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mahals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_blocks ENABLE ROW LEVEL SECURITY;

-- 2. PROFILES POLICIES
DROP POLICY IF EXISTS "Public profiles are viewable by authenticated users" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
    ON public.profiles FOR SELECT
    TO authenticated
    USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
    ON public.profiles FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- 3. MAHAL OWNERS POLICIES
DROP POLICY IF EXISTS "Anyone can view verified owners" ON public.mahal_owners;
DROP POLICY IF EXISTS "Owners can view own record" ON public.mahal_owners;
CREATE POLICY "Owners can view own record"
    ON public.mahal_owners FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Owners can insert own record" ON public.mahal_owners;
CREATE POLICY "Owners can insert own record"
    ON public.mahal_owners FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Owners can update own record" ON public.mahal_owners;
CREATE POLICY "Owners can update own record"
    ON public.mahal_owners FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- 4. MAHALS POLICIES
DROP POLICY IF EXISTS "Public can view active mahals" ON public.mahals;
CREATE POLICY "Public can view active mahals"
    ON public.mahals FOR SELECT
    USING (status = 'active' OR auth.uid() IN (SELECT user_id FROM public.mahal_owners WHERE id = mahals.owner_id));

DROP POLICY IF EXISTS "Owners can insert own mahals" ON public.mahals;
CREATE POLICY "Owners can insert own mahals"
    ON public.mahals FOR INSERT
    TO authenticated
    WITH CHECK (owner_id IN (SELECT id FROM public.mahal_owners WHERE user_id = auth.uid()));

DROP POLICY IF EXISTS "Owners can update own mahals" ON public.mahals;
CREATE POLICY "Owners can update own mahals"
    ON public.mahals FOR UPDATE
    TO authenticated
    USING (owner_id IN (SELECT id FROM public.mahal_owners WHERE user_id = auth.uid()))
    WITH CHECK (owner_id IN (SELECT id FROM public.mahal_owners WHERE user_id = auth.uid()));

DROP POLICY IF EXISTS "Owners can delete own mahals" ON public.mahals;
CREATE POLICY "Owners can delete own mahals"
    ON public.mahals FOR DELETE
    TO authenticated
    USING (owner_id IN (SELECT id FROM public.mahal_owners WHERE user_id = auth.uid()));

-- 5. BOOKINGS POLICIES
DROP POLICY IF EXISTS "Customers can view their own bookings" ON public.bookings;
CREATE POLICY "Customers can view their own bookings"
    ON public.bookings FOR SELECT
    TO authenticated
    USING (
        auth.uid() = customer_id
        OR owner_id IN (SELECT id FROM public.mahal_owners WHERE user_id = auth.uid())
    );

DROP POLICY IF EXISTS "Anyone can insert booking request" ON public.bookings;
CREATE POLICY "Anyone can insert booking request"
    ON public.bookings FOR INSERT
    WITH CHECK (
        customer_id IS NULL OR auth.uid() = customer_id
    );

DROP POLICY IF EXISTS "Customers and owners can update their bookings" ON public.bookings;
CREATE POLICY "Customers and owners can update their bookings"
    ON public.bookings FOR UPDATE
    TO authenticated
    USING (
        auth.uid() = customer_id
        OR owner_id IN (SELECT id FROM public.mahal_owners WHERE user_id = auth.uid())
    );

-- 6. BOOKING MESSAGES POLICIES
DROP POLICY IF EXISTS "Participants can view booking messages" ON public.booking_messages;
CREATE POLICY "Participants can view booking messages"
    ON public.booking_messages FOR SELECT
    TO authenticated
    USING (
        booking_id IN (
            SELECT id FROM public.bookings
            WHERE customer_id = auth.uid()
            OR owner_id IN (SELECT id FROM public.mahal_owners WHERE user_id = auth.uid())
        )
    );

DROP POLICY IF EXISTS "Participants can insert booking messages" ON public.booking_messages;
CREATE POLICY "Participants can insert booking messages"
    ON public.booking_messages FOR INSERT
    TO authenticated
    WITH CHECK (
        booking_id IN (
            SELECT id FROM public.bookings
            WHERE customer_id = auth.uid()
            OR owner_id IN (SELECT id FROM public.mahal_owners WHERE user_id = auth.uid())
        )
    );

-- 7. CALENDAR BLOCKS POLICIES
DROP POLICY IF EXISTS "Public can view calendar blocks" ON public.calendar_blocks;
CREATE POLICY "Public can view calendar blocks"
    ON public.calendar_blocks FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Owners can manage own calendar blocks" ON public.calendar_blocks;
CREATE POLICY "Owners can manage own calendar blocks"
    ON public.calendar_blocks FOR ALL
    TO authenticated
    USING (owner_id IN (SELECT id FROM public.mahal_owners WHERE user_id = auth.uid()))
    WITH CHECK (owner_id IN (SELECT id FROM public.mahal_owners WHERE user_id = auth.uid()));
