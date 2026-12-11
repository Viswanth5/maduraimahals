import supabase from '../lib/supabase';

/**
 * Format user-friendly error messages from Supabase errors.
 */
export function getFriendlyAuthErrorMessage(error, lang = 'en') {
  if (!error) return '';
  const message = (error.message || '').toLowerCase();
  
  if (message.includes('invalid login credentials') || message.includes('invalid_grant')) {
    return lang === 'ta' 
      ? 'தவறான மின்னஞ்சல் அல்லது கடவுச்சொல். தயவுசெய்து சரிபார்க்கவும்.' 
      : 'Invalid email or password. Please check your credentials.';
  }
  if (message.includes('user already registered') || message.includes('already exists')) {
    return lang === 'ta'
      ? 'இந்த மின்னஞ்சல் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது. உள்நுழையவும்.'
      : 'This email is already registered. Please sign in instead.';
  }
  if (message.includes('email not confirmed')) {
    return lang === 'ta'
      ? 'உங்கள் கணக்கை உறுதிப்படுத்த மின்னஞ்சலை சரிபார்க்கவும்.'
      : 'Please check your email and confirm your account before signing in.';
  }
  if (message.includes('password should be at least')) {
    return lang === 'ta'
      ? 'கடவுச்சொல் குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்.'
      : 'Password must be at least 6 characters long.';
  }
  if (message.includes('rate limit')) {
    return lang === 'ta'
      ? 'பல முறை முயற்சிக்கப்பட்டது. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.'
      : 'Too many attempts. Please try again in a few minutes.';
  }
  
  return lang === 'ta'
    ? 'ஏதோ தவறு நடந்துவிட்டது. தயவுசெய்து மீண்டும் முயற்சிக்கவும்.'
    : (error.message || 'Something went wrong. Please try again.');
}

/**
 * Register a new Customer.
 */
export async function signUpCustomer({ email, password, fullName, phone, language = 'en' }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        role: 'customer',
        full_name: fullName,
        phone: phone || '',
        language: language || 'en',
      },
    },
  });

  if (error) throw error;

  // Fallback explicit upsert only when an authenticated session is active
  if (data?.user && data?.session) {
    try {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: fullName,
        phone: phone || '',
        email,
        role: 'customer',
        language: language || 'en',
        updated_at: new Date().toISOString(),
      });
    } catch (e) {
      console.warn('[signUpCustomer] Fallback profile upsert notice:', e.message);
    }
  }

  return data;
}

/**
 * Register a new Mahal Owner.
 */
export async function signUpOwner({ email, password, ownerName, businessName, phone, city = 'Madurai', area = '', language = 'en' }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        role: 'mahal_owner',
        full_name: ownerName,
        owner_name: ownerName,
        business_name: businessName,
        phone: phone || '',
        city: city || 'Madurai',
        area: area || 'Madurai Central',
        language: language || 'en',
      },
    },
  });

  if (error) throw error;

  // Fallback explicit upsert only when an authenticated session is active
  if (data?.user && data?.session) {
    try {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: ownerName,
        phone: phone || '',
        email,
        role: 'mahal_owner',
        language: language || 'en',
        updated_at: new Date().toISOString(),
      });

      const { data: ownerRecord } = await supabase.from('mahal_owners').upsert({
        user_id: data.user.id,
        owner_name: ownerName,
        business_name: businessName,
        phone: phone || '',
        email,
        city: city || 'Madurai',
        area: area || 'Madurai Central',
        verification_status: 'pending',
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' }).select().single();

      if (ownerRecord) {
        const slug = (businessName || 'mahal')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') + '-' + data.user.id.substring(0, 6);

        await supabase.from('mahals').upsert({
          owner_id: ownerRecord.id,
          name: businessName,
          slug,
          address: `${area || 'Central'}, ${city || 'Madurai'}`,
          area: area || 'Madurai Central',
          city: city || 'Madurai',
          phone: phone || '',
          email,
          starting_price: 50000,
          verification_status: 'pending',
          status: 'active',
          updated_at: new Date().toISOString(),
        }, { onConflict: 'slug' });
      }
    } catch (e) {
      console.warn('[signUpOwner] Fallback owner upsert notice:', e.message);
    }
  }

  return data;
}

/**
 * Sign in with email and password.
 */
export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
}

/**
 * Sign out current user.
 */
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) console.error('[signOut] Error during sign out:', error);
}

/**
 * Send password reset email.
 */
export async function resetPassword(email) {
  const redirectUrl = `${window.location.origin}/reset-password`;
  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: redirectUrl,
  });
  if (error) throw error;
  return data;
}

/**
 * Update user password after clicking reset link.
 */
export async function updatePassword(newPassword) {
  const { data, error } = await supabase.auth.updateUser({
    password: newPassword,
  });
  if (error) throw error;
  return data;
}

/**
 * Fetch profile for a given user ID.
 */
export async function fetchUserProfile(userId) {
  if (!userId) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.warn('[fetchUserProfile] Warning fetching profile:', error.message);
    return null;
  }
  return data;
}

/**
 * Fetch Mahal Owner details for a user ID.
 */
export async function fetchOwnerDetails(userId) {
  if (!userId) return null;
  const { data, error } = await supabase
    .from('mahal_owners')
    .select('*, mahals(*)')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.warn('[fetchOwnerDetails] Warning fetching owner details:', error.message);
    return null;
  }
  return data;
}

/**
 * Update user profile details.
 */
export async function updateProfile(userId, updates) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Fetch customer bookings.
 */
export async function fetchCustomerBookings(userId) {
  if (!userId) return [];
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('customer_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.warn('[fetchCustomerBookings] Error fetching customer bookings:', error.message);
    return [];
  }
  return data || [];
}

/**
 * Fetch owner bookings.
 */
export async function fetchOwnerBookings(ownerId) {
  if (!ownerId) return [];
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false });

  if (error) {
    console.warn('[fetchOwnerBookings] Error fetching owner bookings:', error.message);
    return [];
  }
  return data || [];
}

/**
 * Insert new booking to Supabase.
 */
export async function createSupabaseBooking(bookingPayload) {
  const { data, error } = await supabase
    .from('bookings')
    .insert([bookingPayload])
    .select()
    .single();

  if (error) {
    console.warn('[createSupabaseBooking] Fallback warning on insert:', error.message);
    return null;
  }
  return data;
}

const PUBLIC_MAHAL_COLUMNS = [
  'id',
  'name',
  'slug',
  'description',
  'tagline',
  'address',
  'area',
  'city',
  'capacity',
  'dining_capacity',
  'starting_price',
  'rating',
  'review_count',
  'image',
  'gallery',
  'amenities',
  'config',
  'catering_details',
  'decor_details',
  'rooms_details',
  'verification_status',
  'status',
  'created_at',
  'updated_at',
].join(', ');

/**
 * Fetch all active Mahals from Supabase (public-safe columns only, no owner_id/private owner data).
 */
export async function fetchPublicMahals() {
  const { data, error } = await supabase
    .from('mahals')
    .select(PUBLIC_MAHAL_COLUMNS)
    .eq('status', 'active')
    .order('created_at', { ascending: false });

  if (error) {
    console.warn('[fetchPublicMahals] Warning fetching mahals:', error.message);
    return { data: [], error };
  }
  return { data: data || [], error: null };
}

/**
 * Fetch a single active Mahal from Supabase by slug or UUID id (public-safe columns).
 */
export async function fetchMahalByIdOrSlug(slugOrId) {
  if (!slugOrId) return null;
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slugOrId);
  const query = supabase.from('mahals').select(PUBLIC_MAHAL_COLUMNS).eq('status', 'active');
  const { data, error } = isUuid
    ? await query.eq('id', slugOrId).maybeSingle()
    : await query.eq('slug', slugOrId).maybeSingle();

  if (error) {
    console.warn('[fetchMahalByIdOrSlug] Warning fetching mahal:', error.message);
    return null;
  }
  return data;
}

/**
 * Ensure an authenticated owner's mahal_owners + mahals records exist in Supabase,
 * and update/create the mahal with the submitted details.
 */
export async function updateOwnerMahal({ mahalId, ownerRecordId, userId, ownerFallback = {}, updates }) {
  let resolvedOwnerId = ownerRecordId;

  // 1. Ensure mahal_owners record exists if missing
  if (!resolvedOwnerId && userId) {
    const { data: existingOwner } = await supabase
      .from('mahal_owners')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle();

    if (existingOwner?.id) {
      resolvedOwnerId = existingOwner.id;
    } else {
      const { data: createdOwner, error: ownerErr } = await supabase
        .from('mahal_owners')
        .upsert(
          {
            user_id: userId,
            owner_name: ownerFallback.ownerName || 'Venue Owner',
            business_name: updates.name || ownerFallback.businessName || 'My Mahal',
            phone: updates.phone || ownerFallback.phone || '',
            email: updates.email || ownerFallback.email || '',
            city: updates.city || 'Madurai',
            area: updates.area || 'Madurai',
            verification_status: 'pending',
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        )
        .select('id')
        .maybeSingle();

      if (ownerErr) {
        console.warn('[updateOwnerMahal] Could not ensure mahal_owners record:', ownerErr.message);
      }
      resolvedOwnerId = createdOwner?.id || null;
    }
  }

  if (!mahalId && !resolvedOwnerId) return null;

  const payload = {
    ...updates,
    updated_at: new Date().toISOString(),
  };

  // 2. If mahalId is known, update by id
  if (mahalId) {
    const { data, error } = await supabase
      .from('mahals')
      .update(payload)
      .eq('id', mahalId)
      .select()
      .maybeSingle();

    if (!error && data) return data;
    if (error) console.warn('[updateOwnerMahal] Warning updating by id:', error.message);
  }

  // 3. Otherwise check if a mahal already exists for resolvedOwnerId
  if (resolvedOwnerId) {
    const { data: existingMahal } = await supabase
      .from('mahals')
      .select('id')
      .eq('owner_id', resolvedOwnerId)
      .maybeSingle();

    if (existingMahal?.id) {
      const { data, error } = await supabase
        .from('mahals')
        .update(payload)
        .eq('id', existingMahal.id)
        .select()
        .maybeSingle();

      if (error) {
        console.warn('[updateOwnerMahal] Warning updating by owner_id:', error.message);
        return null;
      }
      return data;
    }

    // 4. Insert new mahal record for this owner
    const slugBase = (updates.name || 'mahal')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'mahal';
    const slug = updates.slug || `${slugBase}-${(userId || resolvedOwnerId).substring(0, 6)}`;

    const { data: inserted, error: insertErr } = await supabase
      .from('mahals')
      .insert({
        owner_id: resolvedOwnerId,
        slug,
        status: updates.status || 'active',
        verification_status: 'pending',
        starting_price: updates.starting_price || 50000,
        ...payload,
      })
      .select()
      .maybeSingle();

    if (insertErr) {
      console.warn('[updateOwnerMahal] Warning inserting new mahal:', insertErr.message);
      return null;
    }
    return inserted;
  }

  return null;
}

/**
 * Fetch the authenticated owner's layout (draft or published) for a specific mahal.
 */
export async function fetchOwnerMahalLayout(mahalId) {
  if (!mahalId) return null;
  const { data, error } = await supabase
    .from('mahal_layouts')
    .select('*')
    .eq('mahal_id', mahalId)
    .maybeSingle();

  if (error) {
    console.warn('[fetchOwnerMahalLayout] Warning:', error.message);
    return { error };
  }
  return { data };
}

/**
 * Upsert an owner's layout (save draft or publish) to public.mahal_layouts.
 */
export async function saveOwnerMahalLayout({
  mahalId,
  ownerRecordId,
  status = 'draft',
  canvasWidth = 1000,
  canvasHeight = 680,
  layoutData,
  calculatedGuestCapacity = 0,
  calculatedDiningCapacity = 0,
}) {
  if (!mahalId || !ownerRecordId) {
    return { error: new Error('Missing mahalId or ownerRecordId') };
  }

  const now = new Date().toISOString();
  const payload = {
    mahal_id: mahalId,
    owner_id: ownerRecordId,
    status,
    canvas_width: canvasWidth,
    canvas_height: canvasHeight,
    layout_data: layoutData,
    calculated_guest_capacity: calculatedGuestCapacity,
    calculated_dining_capacity: calculatedDiningCapacity,
    updated_at: now,
  };

  if (status === 'published') {
    payload.published_at = now;
  }

  const { data, error } = await supabase
    .from('mahal_layouts')
    .upsert(payload, { onConflict: 'mahal_id' })
    .select()
    .single();

  if (error) {
    console.warn('[saveOwnerMahalLayout] Error:', error.message);
    return { error };
  }
  return { data };
}

/**
 * Fetch a published layout for a customer-facing mahal details page.
 * RLS enforces status = 'published' for public/customer reads.
 */
export async function fetchPublishedMahalLayout(mahalId) {
  if (!mahalId) return null;
  const { data, error } = await supabase
    .from('mahal_layouts')
    .select('*')
    .eq('mahal_id', mahalId)
    .eq('status', 'published')
    .maybeSingle();

  if (error) {
    console.warn('[fetchPublishedMahalLayout] Warning:', error.message);
    return null;
  }
  return data;
}

/**
 * Fetch public unavailable date ranges (approved bookings + calendar blocks).
 * Exposes only mahal_id, mahal_slug, start_date, end_date (zero customer PII).
 */
export async function fetchPublicUnavailableDates() {
  const { data, error } = await supabase.rpc('get_public_unavailable_dates');
  if (error) {
    console.warn('[fetchPublicUnavailableDates] Warning:', error.message);
    return [];
  }
  return data || [];
}

/**
 * Update existing booking status / quotes.
 */
export async function updateSupabaseBooking(bookingId, updates) {
  if (!bookingId) return null;
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingId);
  let query = supabase
    .from('bookings')
    .update({ ...updates, updated_at: new Date().toISOString() });

  query = isUuid ? query.eq('id', bookingId) : query.eq('booking_ref', bookingId);

  const { data, error } = await query.select().maybeSingle();

  if (error) {
    console.warn('[updateSupabaseBooking] Fallback warning on update:', error.message);
    return null;
  }
  return data;
}
