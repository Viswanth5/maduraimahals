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

/**
 * Update existing booking status / quotes.
 */
export async function updateSupabaseBooking(bookingId, updates) {
  const { data, error } = await supabase
    .from('bookings')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', bookingId)
    .select()
    .single();

  if (error) {
    console.warn('[updateSupabaseBooking] Fallback warning on update:', error.message);
    return null;
  }
  return data;
}
