import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { ALL_MAHALS } from '../data/mahals';
import { useAuth } from '../auth/AuthContext';
import supabase from '../lib/supabase';
import {
  fetchPublicMahals,
  updateOwnerMahal,
  fetchOwnerBookings,
  fetchPublicUnavailableDates,
  updateSupabaseBooking,
} from '../auth/authService';
import {
  normalizeSeatingDiningCapacity,
  formatConfiguredGuestCapacity,
} from '../utils/capacityUtils';

const VenueContext = createContext(null);

export function mapDbBookingToApp(b) {
  if (!b) return null;
  return {
    id: b.booking_ref || b.id,
    dbId: b.id,
    bookingRef: b.booking_ref || b.id,
    customerId: b.customer_id,
    mahalId: b.mahal_id || b.mahal_slug,
    mahalSlug: b.mahal_slug,
    ownerId: b.owner_id,
    customerName: b.customer_name,
    customerPhone: b.customer_phone,
    customerEmail: b.customer_email,
    customerCity: b.customer_city || 'Madurai',
    eventType: b.event_type || 'Wedding',
    selectedEvents: Array.isArray(b.selected_events) ? b.selected_events : ['Wedding'],
    startDate: b.start_date,
    endDate: b.end_date || b.start_date,
    eventDaysCount: b.event_days_count || 1,
    guests: b.guests || 100,
    guestBreakdown: b.guest_breakdown || {},
    roomsRequired: b.rooms_required || 0,
    selectedExtraRooms: b.selected_extra_rooms || 0,
    roomNightsCount: b.room_nights_count || 1,
    cateringChoice: b.catering_choice || 'in_house',
    selectedCateringPkgId: b.selected_catering_pkg_id,
    cateringPackageName: b.catering_package_name || '',
    cateringPerPerson: Number(b.catering_per_person) || 0,
    decorChoice: b.decor_choice || 'in_house',
    selectedDecorPkgId: b.selected_decor_pkg_id,
    decorPackageName: b.decor_package_name || '',
    decorPrice: Number(b.decor_price) || 0,
    musicChoice: b.music_choice || 'none',
    musicPackageName: b.music_package_name || '',
    musicPrice: Number(b.music_price) || 0,
    dailySchedules: Array.isArray(b.daily_schedules) ? b.daily_schedules : [],
    specialNotes: b.special_notes || '',
    customerEstimatedTotal: Number(b.customer_estimated_total) || 0,
    ownerFinalQuote: Number(b.owner_final_quote) || Number(b.customer_estimated_total) || 0,
    isQuoteAdjusted: Boolean(b.is_quote_adjusted),
    priceAdjustmentReason: b.price_adjustment_reason || '',
    customerAcceptedAdjustedQuote: Boolean(b.customer_accepted_adjusted_quote),
    status: b.status || 'New Request',
    paidAmount: Number(b.paid_amount) || 0,
    pendingAmount: Number(b.pending_amount) || Number(b.owner_final_quote) || Number(b.customer_estimated_total) || 0,
    advanceDepositPercent: Number(b.advance_deposit_percent) || 25,
    advanceRequired: Number(b.advance_required) || 0,
    financialBreakdown: b.financial_breakdown || {},
    requestDate: b.created_at ? new Date(b.created_at).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' }) : '',
    createdAt: b.created_at,
    source: b.source || 'MaduraiMahals Online',
  };
}

export function mapDbMahalToVenue(dbMahal) {
  if (!dbMahal) return null;
  const rawCap = {
    ...(dbMahal.config?.seatingDiningCapacity || {}),
    ...(dbMahal.seating_dining_capacity || {}),
  };
  const seatingDiningCapacity = normalizeSeatingDiningCapacity({
    ...rawCap,
    totalGuestCapacity: rawCap.totalGuestCapacity ?? rawCap.total_guest_capacity ?? dbMahal.capacity,
    diningCapacityPerBatch: rawCap.diningCapacityPerBatch ?? rawCap.dining_capacity_per_batch ?? dbMahal.dining_capacity,
  });
  const totalGuests = seatingDiningCapacity.totalGuestCapacity;
  const priceNum = Number(dbMahal.starting_price) || 50000;

  return {
    id: dbMahal.id,
    dbMahalId: dbMahal.id,
    ownerRecordId: dbMahal.owner_id,
    name: dbMahal.name,
    slug: dbMahal.slug,
    area: dbMahal.area || 'Madurai',
    city: dbMahal.city || 'Madurai',
    address: dbMahal.address || `${dbMahal.area || ''}, ${dbMahal.city || 'Madurai'}`,
    phone: dbMahal.phone || '',
    email: dbMahal.email || '',
    category: dbMahal.config?.category || 'LUXURY MANDAPAM',
    capacityNum: totalGuests,
    capacity: formatConfiguredGuestCapacity(seatingDiningCapacity),
    diningCapacity: seatingDiningCapacity.diningCapacityPerBatch,
    seatingDiningCapacity,
    priceNum,
    price: `₹${priceNum.toLocaleString('en-IN')}`,
    rating: Number(dbMahal.rating) || 4.8,
    reviewCount: Number(dbMahal.review_count) || 0,
    image: dbMahal.image || 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&q=85',
    gallery: Array.isArray(dbMahal.gallery) && dbMahal.gallery.length > 0 ? dbMahal.gallery : undefined,
    amenities: Array.isArray(dbMahal.amenities) && dbMahal.amenities.length > 0 ? dbMahal.amenities : ['ac', 'parking', 'dining', 'stage'],
    eventTypes: Array.isArray(dbMahal.config?.eventTypes) && dbMahal.config.eventTypes.length > 0
      ? dbMahal.config.eventTypes
      : ['Wedding', 'Reception', 'Engagement', 'Family Function'],
    about: dbMahal.description
      ? { en: dbMahal.description, ta: dbMahal.description }
      : undefined,
    locationDetails: {
      address: dbMahal.address || `${dbMahal.area || ''}, ${dbMahal.city || 'Madurai'}`,
      area: dbMahal.area || '',
      city: dbMahal.city || 'Madurai',
      ...(dbMahal.config?.locationDetails || {}),
    },
    roomsDetails: dbMahal.rooms_details || {},
    cateringDetails: dbMahal.catering_details || {},
    decorDetails: dbMahal.decor_details || {},
    policies: dbMahal.config?.policies || {},
    config: dbMahal.config || {},
    isVerified: dbMahal.verification_status === 'verified',
    venueStatus: dbMahal.status || 'active',
    onboardingComplete: dbMahal.config?.onboardingComplete ?? false,
    onboardingStep: dbMahal.config?.onboardingStep ?? 1,
    isOwnerConfigured: true,
  };
}

const STORAGE_KEYS = {
  VENUE_OVERRIDE_PREFIX: 'madurai_mahals_override_',
  OWNER_VENUE_PREFIX: 'madurai_mahals_owner_venue_',
  ACTIVE_VENUE_ID: 'madurai_mahals_active_venue_id',
  BOOKINGS: 'madurai_mahals_bookings',
  NOTIFICATIONS: 'madurai_mahals_notifications',
  MESSAGES: 'madurai_mahals_messages',
  CALENDAR_BLOCKS: 'madurai_mahals_calendar_blocks',
  REVIEWS: 'madurai_mahals_reviews',
  SAVED_VENUES: 'madurai_mahals_saved_venues'
};

// Initial realistic demo bookings for Meenakshi Grand Palace
const DEMO_BOOKINGS = [
  {
    id: 'MM-782910',
    mahalId: 'meenakshi-grand',
    mahalSlug: 'meenakshi-grand',
    customerName: 'Sundararam & Janani',
    customerPhone: '+91 98401 23456',
    customerEmail: 'sundararam.k@example.com',
    customerCity: 'Madurai',
    eventType: 'Wedding & Reception',
    selectedEvents: ['Wedding', 'Reception'],
    startDate: '2026-10-12',
    endDate: '2026-10-13',
    eventDaysCount: 2,
    guests: 800,
    guestBreakdown: { Wedding: 500, Reception: 800 },
    roomsRequired: 6,
    selectedExtraRooms: 2,
    roomNightsCount: 2,
    cateringChoice: 'in_house',
    selectedCateringPkgId: 'royal_veg',
    cateringPackageName: 'Royal Chettinad Veg Buffet & Leaf',
    cateringPerPerson: 650,
    decorChoice: 'in_house',
    selectedDecorPkgId: 'decor_traditional',
    decorPackageName: 'Traditional Fresh Jasmine Canopy',
    decorPrice: 32000,
    musicChoice: 'in_house',
    musicPackageName: 'Traditional Nadaswaram & Classical Orchestra',
    musicPrice: 15000,
    dailySchedules: [
      { dayNum: 1, date: '12 October 2026', eventName: 'Wedding', startTime: '06:00 AM', endTime: '02:00 PM' },
      { dayNum: 2, date: '13 October 2026', eventName: 'Reception', startTime: '06:00 PM', endTime: '10:30 PM' }
    ],
    specialNotes: 'Require early check-in for bridal suite at 04:30 AM on 12th Oct. Flower entrance arch setup by 05:00 AM.',
    customerEstimatedTotal: 560000,
    ownerFinalQuote: 575000,
    isQuoteAdjusted: true,
    priceAdjustmentReason: 'Additional jasmine mandapam canopy coverage and 2 hours extra hall illumination included.',
    customerAcceptedAdjustedQuote: false,
    status: 'Under Review',
    paidAmount: 0,
    pendingAmount: 575000,
    advanceDepositPercent: 25,
    advanceRequired: 143750,
    financialBreakdown: {
      hallRental: 300000,
      extraRoomsCost: 10000,
      cateringCost: 160000,
      decorCost: 32000,
      musicCost: 15000,
      subtotal: 517000,
      tax: 58000,
      total: 575000
    },
    requestDate: '2026-08-19 14:30',
    createdAt: '2026-08-19T14:30:00Z',
    source: 'MaduraiMahals Online'
  },
  {
    id: 'MM-654120',
    mahalId: 'meenakshi-grand',
    mahalSlug: 'meenakshi-grand',
    customerName: 'Dr. V. Karthikeyan',
    customerPhone: '+91 94432 98765',
    customerEmail: 'dr.karthik.ortho@gmail.com',
    customerCity: 'Chennai',
    eventType: 'Daughter Wedding',
    selectedEvents: ['Wedding'],
    startDate: '2026-09-04',
    endDate: '2026-09-04',
    eventDaysCount: 1,
    guests: 650,
    guestBreakdown: { Wedding: 650 },
    roomsRequired: 4,
    selectedExtraRooms: 0,
    roomNightsCount: 1,
    cateringChoice: 'in_house',
    selectedCateringPkgId: 'std_veg',
    cateringPackageName: 'Traditional South Indian Veg Feast',
    cateringPerPerson: 450,
    decorChoice: 'in_house',
    selectedDecorPkgId: 'decor_royal',
    decorPackageName: 'Royal Grand Floral & Illumination',
    decorPrice: 55000,
    musicChoice: 'in_house',
    musicPackageName: 'Traditional Nadaswaram & Classical Orchestra',
    musicPrice: 15000,
    dailySchedules: [
      { dayNum: 1, date: '04 September 2026', eventName: 'Wedding Muhurtham', startTime: '07:30 AM', endTime: '03:00 PM' }
    ],
    specialNotes: 'VIP guest seating near mandapam. 20 car valet required.',
    customerEstimatedTotal: 345000,
    ownerFinalQuote: 345000,
    isQuoteAdjusted: false,
    priceAdjustmentReason: '',
    customerAcceptedAdjustedQuote: true,
    status: 'Confirmed',
    paidAmount: 86250,
    pendingAmount: 258750,
    advanceDepositPercent: 25,
    advanceRequired: 86250,
    financialBreakdown: {
      hallRental: 150000,
      extraRoomsCost: 0,
      cateringCost: 125000,
      decorCost: 55000,
      musicCost: 15000,
      subtotal: 345000,
      tax: 0,
      total: 345000
    },
    requestDate: '2026-08-15 11:20',
    createdAt: '2026-08-15T11:20:00Z',
    source: 'MaduraiMahals Online'
  }
];

export function VenueProvider({ children }) {
  const { user, profile, ownerProfile, isOwner } = useAuth();

  // Custom venue created per logged in owner
  const [ownerVenueData, setOwnerVenueData] = useState(() => {
    if (user && isOwner) {
      const saved = localStorage.getItem(STORAGE_KEYS.OWNER_VENUE_PREFIX + user.id);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error("Error loading owner venue", e);
        }
      }
    }
    return null;
  });

  // Public mahals fetched from Supabase
  const [dbMahals, setDbMahals] = useState([]);
  const [mahalsLoading, setMahalsLoading] = useState(true);
  const [mahalsError, setMahalsError] = useState(null);

  const refreshPublicMahals = useCallback(async () => {
    setMahalsLoading(true);
    try {
      const { data, error } = await fetchPublicMahals();
      if (error) {
        setMahalsError(error.message || 'Unable to load venues from database.');
      } else {
        setMahalsError(null);
      }
      if (Array.isArray(data)) {
        setDbMahals(data.map(mapDbMahalToVenue).filter(Boolean));
      }
    } catch (err) {
      setMahalsError(err?.message || 'Unable to load venues.');
    } finally {
      setMahalsLoading(false);
    }
  }, []);

  // Public unavailable dates (approved bookings + calendar blocks)
  const [unavailableDates, setUnavailableDates] = useState([]);

  const refreshUnavailableDates = useCallback(async () => {
    const rows = await fetchPublicUnavailableDates();
    setUnavailableDates(Array.isArray(rows) ? rows : []);
  }, []);

  useEffect(() => {
    refreshPublicMahals();
    refreshUnavailableDates();

    // Real-time subscription for new/updated public mahals and booking availability
    const channel = supabase
      .channel('public:mahals_and_availability')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'mahals' },
        () => {
          refreshPublicMahals();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookings' },
        () => {
          refreshUnavailableDates();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refreshPublicMahals, refreshUnavailableDates]);

  // Re-sync owner venue when auth user changes
  useEffect(() => {
    if (user && isOwner) {
      const dbMahal = ownerProfile?.mahals?.[0];
      const saved = localStorage.getItem(STORAGE_KEYS.OWNER_VENUE_PREFIX + user.id);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          // Merge DB identifiers if available
          const merged = {
            ...parsed,
            dbMahalId: parsed.dbMahalId || dbMahal?.id || null,
            ownerRecordId: parsed.ownerRecordId || ownerProfile?.id || dbMahal?.owner_id || null,
            seatingDiningCapacity: normalizeSeatingDiningCapacity(
              parsed.seatingDiningCapacity || dbMahal?.seating_dining_capacity || {}
            ),
          };
          setOwnerVenueData(merged);
          return;
        } catch (e) {}
      }

      if (dbMahal) {
        const mapped = mapDbMahalToVenue(dbMahal);
        const ownerVenueFromDb = {
          ...mapped,
          ownerId: user.id,
          ownerName: ownerProfile?.owner_name || profile?.full_name || 'Venue Owner',
          ownerPhone: dbMahal.phone || ownerProfile?.phone || profile?.phone || '',
          ownerEmail: dbMahal.email || user.email || '',
        };
        setOwnerVenueData(ownerVenueFromDb);
        localStorage.setItem(STORAGE_KEYS.OWNER_VENUE_PREFIX + user.id, JSON.stringify(ownerVenueFromDb));
        return;
      }

      // Generate initial owner venue structure without any fabricated capacity defaults
      const businessName = user.user_metadata?.business_name || user.user_metadata?.mahal_name || ownerProfile?.business_name || 'My Mahal';
      const ownerName = user.user_metadata?.owner_name || profile?.full_name || 'Venue Owner';
      const area = user.user_metadata?.area || ownerProfile?.area || 'Madurai';
      const city = user.user_metadata?.city || ownerProfile?.city || 'Madurai';
      const slug = (businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'mahal') + '-' + user.id.substring(0, 6);
      const venueId = `venue_${user.id}`;

      const newOwnerVenue = {
        id: venueId,
        dbMahalId: null,
        ownerRecordId: ownerProfile?.id || null,
        ownerId: user.id,
        name: businessName,
        slug,
        ownerName,
        ownerPhone: user.user_metadata?.phone || profile?.phone || '',
        ownerEmail: user.email || '',
        category: 'LUXURY MANDAPAM',
        capacity: '',
        capacityNum: null,
        diningCapacity: null,
        seatingDiningCapacity: normalizeSeatingDiningCapacity({}),
        parkingCount: null,
        price: '₹1,50,000',
        rating: 0,
        reviewCount: 0,
        location: `${area}, ${city}`,
        area,
        city,
        address: `${area}, ${city}`,
        image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&q=85',
        about: {
          en: `Welcome to ${businessName}, located in ${area}, ${city}.`,
          ta: `${businessName} - ${area}, ${city}.`
        },
        policies: {
          depositPercent: '25% Advance Deposit',
          cancellationPolicy: 'Standard cancellation terms apply.',
          musicPolicy: 'Classical music permitted as per city guidelines.',
          fullDayPrice: 150000,
          halfDayPrice: 85000
        },
        locationDetails: {
          address: `${area}, ${city}`,
          area,
          city,
          landmark: ''
        },
        roomsDetails: {
          totalRooms: 0,
          includedRooms: 0,
          extraRoomPrice: 0
        },
        cateringDetails: {
          inHouse: true,
          outsideAllowed: true,
          vegPerPlate: 0,
          nonVegPerPlate: 0
        },
        decorDetails: {
          inHouse: true,
          outsideAllowed: true,
          minDecorPrice: 0
        },
        verificationDetails: {
          status: ownerProfile?.verification_status || 'pending',
          gstNumber: ownerProfile?.gst_number || '',
          fssaiNumber: ownerProfile?.fssai_number || ''
        },
        venueStatus: 'active',
        onboardingComplete: false,
        onboardingStep: 1,
        isOwnerConfigured: true,
      };

      setOwnerVenueData(newOwnerVenue);
      localStorage.setItem(STORAGE_KEYS.OWNER_VENUE_PREFIX + user.id, JSON.stringify(newOwnerVenue));
    } else {
      setOwnerVenueData(null);
    }
  }, [user, isOwner, profile, ownerProfile]);

  // Active venue ID
  const [activeVenueId, setActiveVenueId] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_VENUE_ID) || 'meenakshi-grand';
  });

  // Venue overrides cache: { [venueId]: updatedVenueData }
  const [venueOverrides, setVenueOverrides] = useState(() => {
    const map = {};
    ALL_MAHALS.forEach(m => {
      const saved = localStorage.getItem(STORAGE_KEYS.VENUE_OVERRIDE_PREFIX + m.id);
      if (saved) {
        try {
          map[m.id] = JSON.parse(saved);
        } catch (e) {
          console.error("Error loading venue override for " + m.id, e);
        }
      }
    });
    return map;
  });

  // Bookings list
  const [allBookings, setAllBookings] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        console.error("Error loading bookings from storage", e);
      }
    }
    return DEMO_BOOKINGS;
  });

  // Notifications
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [
      {
        id: 'n1',
        type: 'booking_request',
        title: 'New Booking Request',
        description: 'New booking request received.',
        timestamp: '15 mins ago',
        read: false,
        actionLink: 'requests'
      }
    ];
  });

  // Messages map { [bookingId]: [msg1, msg2] }
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MESSAGES);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {};
  });

  // Calendar manual blocks
  const [calendarBlocks, setCalendarBlocks] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CALENDAR_BLOCKS);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  // Saved / Bookmarked Mahals
  const [savedMahalIds, setSavedMahalIds] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SAVED_VENUES);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return ['meenakshi-grand', 'raja-muthiah'];
  });

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(allBookings));
  }, [allBookings]);

  // Load real Supabase bookings for the logged-in owner
  const [ownerDbBookings, setOwnerDbBookings] = useState([]);

  const refreshOwnerBookings = useCallback(async () => {
    if (!user || !isOwner || !ownerProfile?.id) {
      setOwnerDbBookings([]);
      return;
    }
    const rows = await fetchOwnerBookings(ownerProfile.id);
    setOwnerDbBookings(rows.map(mapDbBookingToApp).filter(Boolean));
  }, [user, isOwner, ownerProfile?.id]);

  useEffect(() => {
    refreshOwnerBookings();
    if (!user || !isOwner || !ownerProfile?.id) return;

    const ownerChannel = supabase
      .channel(`owner-bookings-${ownerProfile.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookings', filter: `owner_id=eq.${ownerProfile.id}` },
        () => {
          refreshOwnerBookings();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(ownerChannel);
    };
  }, [user, isOwner, ownerProfile?.id, refreshOwnerBookings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CALENDAR_BLOCKS, JSON.stringify(calendarBlocks));
  }, [calendarBlocks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SAVED_VENUES, JSON.stringify(savedMahalIds));
  }, [savedMahalIds]);

  // Current resolved venue object
  const currentVenue = useMemo(() => {
    if (user && isOwner && ownerVenueData) {
      return ownerVenueData;
    }
    const base = ALL_MAHALS.find(m => m.id === activeVenueId || m.slug === activeVenueId) || ALL_MAHALS[0];
    const override = venueOverrides[base.id] || {};
    return {
      ...base,
      ...override,
      config: { ...(base.config || {}), ...(override.config || {}) },
      policies: { ...(base.policies || {}), ...(override.policies || {}) },
      cateringDetails: { ...(base.cateringDetails || {}), ...(override.cateringDetails || {}) },
      decorDetails: { ...(base.decorDetails || {}), ...(override.decorDetails || {}) },
      roomsDetails: { ...(base.roomsDetails || {}), ...(override.roomsDetails || {}) },
      verificationDetails: {
        status: 'verified',
        verifiedDate: '15 January 2026',
        gstNumber: '33AAACM1234K1ZV',
        fireNocRef: 'MDU/FIRE/NOC-2025-9982',
        tradeLicense: 'CORP-MDU-TL-84729',
        fssaiNumber: '12423015000452',
        ...(override.verificationDetails || {})
      },
      venueStatus: override.venueStatus || 'active'
    };
  }, [user, isOwner, ownerVenueData, activeVenueId, venueOverrides]);

  // Venue-filtered bookings (merges real Supabase owner bookings + local bookings)
  const bookings = useMemo(() => {
    if (user && isOwner && ownerVenueData) {
      const byRef = new Map();
      ownerDbBookings.forEach(b => byRef.set(b.id, b));
      allBookings.forEach(b => {
        if ((b.mahalId === ownerVenueData.id || b.mahalId === ownerVenueData.dbMahalId || b.mahalSlug === ownerVenueData.slug || b.ownerId === user.id || b.ownerId === ownerProfile?.id) && !byRef.has(b.id)) {
          byRef.set(b.id, b);
        }
      });
      return Array.from(byRef.values());
    }
    return allBookings.filter(b => b.mahalId === currentVenue.id || b.mahalSlug === currentVenue.slug);
  }, [allBookings, ownerDbBookings, user, isOwner, ownerVenueData, ownerProfile?.id, currentVenue]);

  // Update current venue state and persist to Supabase
  const updateCurrentVenue = useCallback((updates) => {
    if (user && isOwner && ownerVenueData) {
      const normalizedCapacity = updates.seatingDiningCapacity
        ? normalizeSeatingDiningCapacity(updates.seatingDiningCapacity)
        : normalizeSeatingDiningCapacity(ownerVenueData.seatingDiningCapacity);

      const updated = {
        ...ownerVenueData,
        ...updates,
        seatingDiningCapacity: normalizedCapacity,
        capacityNum: updates.capacityNum !== undefined ? updates.capacityNum : normalizedCapacity.totalGuestCapacity,
        capacity: updates.capacity !== undefined
          ? updates.capacity
          : formatConfiguredGuestCapacity(normalizedCapacity),
        diningCapacity: updates.diningCapacity !== undefined
          ? updates.diningCapacity
          : normalizedCapacity.diningCapacityPerBatch,
      };
      setOwnerVenueData(updated);
      localStorage.setItem(STORAGE_KEYS.OWNER_VENUE_PREFIX + user.id, JSON.stringify(updated));

      // Sync to dbMahals state immediately
      setDbMahals(prev => {
        const idx = prev.findIndex(m => m.slug === updated.slug || (updated.dbMahalId && m.id === updated.dbMahalId));
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], ...updated };
          return next;
        }
        return [updated, ...prev];
      });

      // Persist to Supabase mahals table (store seatingDiningCapacity inside existing config JSONB + capacity/dining_capacity columns)
      const dbUpdates = {
        name: updated.name,
        area: updated.area,
        city: updated.city || 'Madurai',
        address: updated.locationDetails?.address || updated.address,
        phone: updated.phone,
        email: updated.email,
        description: updated.about?.en || '',
        image: updated.image,
        capacity: normalizedCapacity.totalGuestCapacity,
        dining_capacity: normalizedCapacity.diningCapacityPerBatch,
        rooms_details: updated.roomsDetails || {},
        catering_details: updated.cateringDetails || {},
        decor_details: updated.decorDetails || {},
        status: updated.venueStatus || 'active',
        config: {
          ...(updated.config || {}),
          category: updated.category,
          policies: updated.policies,
          locationDetails: updated.locationDetails,
          seatingDiningCapacity: normalizedCapacity,
          onboardingComplete: updated.onboardingComplete,
          onboardingStep: updated.onboardingStep,
        },
      };

      return updateOwnerMahal({
        mahalId: updated.dbMahalId,
        ownerRecordId: updated.ownerRecordId || ownerProfile?.id,
        userId: user.id,
        ownerFallback: {
          ownerName: updated.ownerName || profile?.full_name,
          businessName: updated.name,
          phone: updated.phone,
          email: updated.email,
        },
        updates: dbUpdates,
      }).then((savedRow) => {
        if (savedRow?.id) {
          const withDbId = {
            ...updated,
            dbMahalId: savedRow.id,
            ownerRecordId: savedRow.owner_id,
            slug: savedRow.slug || updated.slug,
          };
          setOwnerVenueData(withDbId);
          localStorage.setItem(STORAGE_KEYS.OWNER_VENUE_PREFIX + user.id, JSON.stringify(withDbId));
          refreshPublicMahals();
        }
        return savedRow;
      });
    } else {
      setVenueOverrides(prev => {
        const venueId = currentVenue.id;
        const currentOverride = prev[venueId] || {};
        const newOverride = { ...currentOverride, ...updates };
        localStorage.setItem(STORAGE_KEYS.VENUE_OVERRIDE_PREFIX + venueId, JSON.stringify(newOverride));
        return { ...prev, [venueId]: newOverride };
      });
      return Promise.resolve(true);
    }
  }, [user, isOwner, ownerVenueData, ownerProfile?.id, profile?.full_name, currentVenue.id, refreshPublicMahals]);

  const updateVenueStatus = useCallback((status) => {
    updateCurrentVenue({ venueStatus: status });
  }, [updateCurrentVenue]);

  const addBooking = useCallback((newBooking) => {
    const bookingWithId = {
      ...newBooking,
      id: newBooking.id || `MM-${Math.floor(100000 + Math.random() * 900000)}`,
      mahalId: newBooking.mahalId || currentVenue.id,
      mahalSlug: newBooking.mahalSlug || currentVenue.slug,
      ownerId: newBooking.ownerId || currentVenue.ownerId || (isOwner ? user?.id : null),
      createdAt: new Date().toISOString(),
      status: newBooking.status || 'New Request'
    };
    setAllBookings(prev => [bookingWithId, ...prev]);
    return bookingWithId;
  }, [currentVenue.id, currentVenue.slug, currentVenue.ownerId, isOwner, user?.id]);

  const updateBookingStatus = useCallback((bookingId, newStatus, extraData = {}) => {
    const targetBooking = ownerDbBookings.find(b => b.id === bookingId || b.dbId === bookingId)
      || allBookings.find(b => b.id === bookingId || b.dbId === bookingId);

    setAllBookings(prev => prev.map(b => {
      if (b.id === bookingId || b.dbId === bookingId) {
        return { ...b, status: newStatus, ...extraData, updatedAt: new Date().toISOString() };
      }
      return b;
    }));

    setOwnerDbBookings(prev => prev.map(b => {
      if (b.id === bookingId || b.dbId === bookingId) {
        return { ...b, status: newStatus, ...extraData, updatedAt: new Date().toISOString() };
      }
      return b;
    }));

    const dbTargetId = targetBooking?.dbId || bookingId;
    const dbUpdates = { status: newStatus };
    if (extraData.customerAcceptedAdjustedQuote !== undefined) {
      dbUpdates.customer_accepted_adjusted_quote = extraData.customerAcceptedAdjustedQuote;
    }

    updateSupabaseBooking(dbTargetId, dbUpdates).then(() => {
      refreshUnavailableDates();
    });
  }, [ownerDbBookings, allBookings, refreshUnavailableDates]);

  const adjustBookingQuote = useCallback((bookingId, newQuote, reason) => {
    setAllBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        return {
          ...b,
          ownerFinalQuote: Number(newQuote),
          isQuoteAdjusted: true,
          priceAdjustmentReason: reason || 'Venue price adjustment',
          customerAcceptedAdjustedQuote: false,
          status: 'Under Review',
          pendingAmount: Number(newQuote) - (b.paidAmount || 0),
          advanceRequired: Math.round(Number(newQuote) * ((b.advanceDepositPercent || 25) / 100)),
          updatedAt: new Date().toISOString()
        };
      }
      return b;
    }));
  }, []);

  const sendMessage = useCallback((bookingId, text, sender = 'owner', senderName = 'Venue Manager') => {
    if (!text || !text.trim()) return;
    const newMsg = {
      id: 'm_' + Date.now(),
      sender,
      senderName,
      text: text.trim(),
      time: 'Just now'
    };
    setMessages(prev => ({
      ...prev,
      [bookingId]: [...(prev[bookingId] || []), newMsg]
    }));
  }, []);

  const addCalendarBlock = useCallback((startDate, endDate, reason, type = 'blocked') => {
    const block = {
      id: 'b_' + Date.now(),
      startDate,
      endDate: endDate || startDate,
      reason: reason || 'Owner manual block',
      type
    };
    setCalendarBlocks(prev => [...prev, block]);
  }, []);

  const removeCalendarBlock = useCallback((blockId) => {
    setCalendarBlocks(prev => prev.filter(b => b.id !== blockId));
  }, []);

  const markNotificationAsRead = useCallback((notifId) => {
    setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, read: true } : n));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const venues = useMemo(() => {
    const bySlug = new Map();
    // Put live Supabase mahals first so newly registered active mahals appear prominently
    dbMahals.forEach(m => {
      if (m?.slug && m.venueStatus === 'active') {
        bySlug.set(m.slug, m);
      }
    });
    if (user && isOwner && ownerVenueData?.slug && ownerVenueData.venueStatus !== 'unavailable' && ownerVenueData.venueStatus !== 'archived') {
      bySlug.set(ownerVenueData.slug, { ...(bySlug.get(ownerVenueData.slug) || {}), ...ownerVenueData });
    }
    ALL_MAHALS.forEach(m => {
      const override = venueOverrides[m.id];
      const existing = bySlug.get(m.slug);
      if (existing) {
        bySlug.set(m.slug, { ...m, ...(override || {}), ...existing });
      } else {
        bySlug.set(m.slug, override ? { ...m, ...override } : m);
      }
    });
    return Array.from(bySlug.values());
  }, [user, isOwner, ownerVenueData, dbMahals, venueOverrides]);

  const savedMahals = useMemo(() => (
    venues.filter(v => savedMahalIds.includes(v.id))
  ), [venues, savedMahalIds]);

  // Check if a mahal is available for [reqStart, reqEnd] (excludes approved bookings & calendar blocks)
  const isMahalAvailableForDates = useCallback((mahal, reqStart, reqEnd) => {
    if (!mahal || !reqStart) return true;
    const end = reqEnd || reqStart;
    const mahalIdentifiers = [mahal.id, mahal.dbMahalId, mahal.slug].filter(Boolean);

    // 1. Check Supabase RPC unavailable dates (Confirmed / Partially Paid / Fully Paid / Completed + calendar_blocks)
    const blockedInDb = unavailableDates.some(item => {
      const matchesMahal =
        (item.mahal_id && mahalIdentifiers.includes(item.mahal_id)) ||
        (item.mahal_slug && mahalIdentifiers.includes(item.mahal_slug));
      if (!matchesMahal || !item.start_date) return false;
      const bEnd = item.end_date || item.start_date;
      return item.start_date <= end && bEnd >= reqStart;
    });
    if (blockedInDb) return false;

    // 2. Also check local confirmed bookings (excluding 'Cancelled' rejected bookings & pending requests)
    const APPROVED_STATUSES = ['Confirmed', 'Partially Paid', 'Fully Paid', 'Completed'];
    const blockedLocally = allBookings.some(b => {
      if (!APPROVED_STATUSES.includes(b.status)) return false;
      const matchesMahal =
        (b.mahalId && mahalIdentifiers.includes(b.mahalId)) ||
        (b.mahalSlug && mahalIdentifiers.includes(b.mahalSlug));
      if (!matchesMahal || !b.startDate) return false;
      const bEnd = b.endDate || b.startDate;
      return b.startDate <= end && bEnd >= reqStart;
    });
    if (blockedLocally) return false;

    return true;
  }, [unavailableDates, allBookings]);

  const value = {
    venues,
    dbMahals,
    mahalsLoading,
    mahalsError,
    refreshPublicMahals,
    unavailableDates,
    refreshUnavailableDates,
    isMahalAvailableForDates,
    activeVenueId: currentVenue.id,
    setActiveVenueId,
    currentVenue,
    updateCurrentVenue,
    updateVenueStatus,
    bookings,
    allBookings,
    addBooking,
    updateBookingStatus,
    adjustBookingQuote,
    messages,
    sendMessage,
    notifications,
    markNotificationAsRead,
    markAllNotificationsRead,
    calendarBlocks,
    addCalendarBlock,
    removeCalendarBlock,
    savedMahalIds,
    savedMahals,
    toggleSaveMahal: (id) => setSavedMahalIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]),
    isMahalSaved: (id) => savedMahalIds.includes(id)
  };

  return (
    <VenueContext.Provider value={value}>
      {children}
    </VenueContext.Provider>
  );
}

export function useVenue() {
  const context = useContext(VenueContext);
  if (!context) {
    throw new Error('useVenue must be used within a VenueProvider');
  }
  return context;
}
