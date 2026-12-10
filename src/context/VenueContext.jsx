import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { ALL_MAHALS } from '../data/mahals';
import { useAuth } from '../auth/AuthContext';

const VenueContext = createContext(null);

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

  // Re-sync owner venue when auth user changes
  useEffect(() => {
    if (user && isOwner) {
      const saved = localStorage.getItem(STORAGE_KEYS.OWNER_VENUE_PREFIX + user.id);
      if (saved) {
        try {
          setOwnerVenueData(JSON.parse(saved));
          return;
        } catch (e) {}
      }

      // Generate default owner venue structure based on signup metadata
      const businessName = user.user_metadata?.business_name || user.user_metadata?.mahal_name || ownerProfile?.business_name || ownerProfile?.mahals?.[0]?.name || 'MAVAMM';
      const ownerName = user.user_metadata?.owner_name || profile?.full_name || 'Naveen Kumar';
      const area = user.user_metadata?.area || ownerProfile?.area || 'Anna Nagar';
      const city = user.user_metadata?.city || ownerProfile?.city || 'Madurai';
      const slug = businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `mahal-${user.id.substring(0, 6)}`;
      const venueId = `venue_${user.id}`;

      const newOwnerVenue = {
        id: venueId,
        ownerId: user.id,
        name: businessName,
        slug,
        ownerName,
        ownerPhone: user.user_metadata?.phone || profile?.phone || '+91 98401 23456',
        ownerEmail: user.email || 'owner@mavamm.com',
        category: 'LUXURY MANDAPAM',
        capacity: '1,000 Guests',
        capacityNum: 1000,
        diningCapacity: 300,
        parkingCount: 150,
        price: '₹1,50,000',
        rating: 0,
        reviewCount: 0,
        location: `${area}, ${city}`,
        area,
        city,
        address: `${area}, ${city}`,
        image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&q=85',
        about: {
          en: `Welcome to ${businessName}, Madurai's premier luxury wedding mandapam located in ${area}.`,
          ta: `${businessName} - மதுரையின் முன்னணி திருமண மஹால்.`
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
          landmark: `Near ${area} Main Road`
        },
        roomsDetails: {
          totalRooms: 14,
          includedRooms: 4,
          extraRoomPrice: 2500
        },
        cateringDetails: {
          inHouse: true,
          outsideAllowed: true,
          vegPerPlate: 450,
          nonVegPerPlate: 650
        },
        decorDetails: {
          inHouse: true,
          outsideAllowed: true,
          minDecorPrice: 25000
        },
        verificationDetails: {
          status: 'verified',
          verifiedDate: '2026-08-20',
          gstNumber: '33AAACM1234K1ZV',
          fssaiNumber: '12423015000452'
        },
        venueStatus: 'active',
        onboardingComplete: false,
        onboardingStep: 1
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

  // Venue-filtered bookings
  const bookings = useMemo(() => {
    if (user && isOwner && ownerVenueData) {
      return allBookings.filter(b => b.mahalId === ownerVenueData.id || b.ownerId === user.id);
    }
    return allBookings.filter(b => b.mahalId === currentVenue.id || b.mahalSlug === currentVenue.slug);
  }, [allBookings, user, isOwner, ownerVenueData, currentVenue]);

  // Update current venue state
  const updateCurrentVenue = useCallback((updates) => {
    if (user && isOwner && ownerVenueData) {
      const updated = {
        ...ownerVenueData,
        ...updates
      };
      setOwnerVenueData(updated);
      localStorage.setItem(STORAGE_KEYS.OWNER_VENUE_PREFIX + user.id, JSON.stringify(updated));
    } else {
      setVenueOverrides(prev => {
        const venueId = currentVenue.id;
        const currentOverride = prev[venueId] || {};
        const newOverride = { ...currentOverride, ...updates };
        localStorage.setItem(STORAGE_KEYS.VENUE_OVERRIDE_PREFIX + venueId, JSON.stringify(newOverride));
        return { ...prev, [venueId]: newOverride };
      });
    }
  }, [user, isOwner, ownerVenueData, currentVenue.id]);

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
    setAllBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        return { ...b, status: newStatus, ...extraData, updatedAt: new Date().toISOString() };
      }
      return b;
    }));
  }, []);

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

  const venues = useMemo(() => (
    user && isOwner && ownerVenueData ? [ownerVenueData, ...ALL_MAHALS] : ALL_MAHALS
  ), [user, isOwner, ownerVenueData]);

  const savedMahals = useMemo(() => (
    venues.filter(v => savedMahalIds.includes(v.id))
  ), [venues, savedMahalIds]);

  const value = {
    venues,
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
