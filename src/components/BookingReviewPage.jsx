import { useState, useMemo, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useVenue } from '../context/VenueContext';
import { useAuth } from '../auth/AuthContext';
import { createSupabaseBooking } from '../auth/authService';
import { getMahalBySlug } from '../data/mahals';
import { normalizeVenueConfig } from '../utils/capacityUtils';
import EventConfiguratorModal from './EventConfiguratorModal';
import AuthModal from './auth/AuthModal';
import './BookingReviewPage.css';

export default function BookingReviewPage({ slug }) {
  const { t } = useLanguage();
  const { addBooking, bookings, updateBookingStatus, sendMessage, venues, isMahalAvailableForDates } = useVenue();

  // Parse active slug from prop or URL
  const activeSlug = useMemo(() => {
    if (slug) return slug;
    const params = new URLSearchParams(window.location.search);
    return params.get('slug') || 'meenakshi-grand';
  }, [slug]);

  const mahal = useMemo(() => (
    venues.find(m => m.slug === activeSlug || m.id === activeSlug) || getMahalBySlug(activeSlug)
  ), [venues, activeSlug]);

  // Unified single booking state model
  const defaultBookingState = useMemo(() => {
    const saved = localStorage.getItem('madurai_mahals_pending_booking');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.mahalId === mahal.id || parsed.mahalSlug === mahal.slug) {
          return parsed;
        }
      } catch (e) {
        console.error("Failed parsing stored booking:", e);
      }
    }

    // Default pre-populated state
    return {
      mahalId: mahal.id,
      mahalSlug: mahal.slug,
      selectedEvents: ['Wedding', 'Reception'],
      startDate: '2026-10-12',
      endDate: '2026-10-13',
      checkInDate: '2026-10-12',
      checkOutDate: '2026-10-14',
      guests: 800,
      guestBreakdown: { Wedding: 500, Reception: 800 },
      selectedExtraRooms: 2,
      cateringChoice: 'in_house', // 'in_house' | 'outside' | 'none'
      selectedCateringPkgId: mahal.config?.catering?.packages?.[0]?.id || 'std',
      decorChoice: 'in_house', // 'in_house' | 'outside' | 'none'
      selectedDecorPkgId: mahal.config?.decoration?.packages?.[0]?.id || 'std',
      musicChoice: 'in_house', // 'in_house' | 'outside' | 'none'
      dailySchedules: [
        { dayNum: 1, date: '12 October 2026', eventName: 'Wedding', startTime: '10:00 AM', endTime: '04:00 PM' },
        { dayNum: 2, date: '13 October 2026', eventName: 'Reception', startTime: '06:00 PM', endTime: '10:00 PM' }
      ]
    };
  }, [mahal]);

  const [bookingData, setBookingData] = useState(defaultBookingState);

  useEffect(() => {
    setBookingData(defaultBookingState);
  }, [defaultBookingState]);

  // Safely normalized config shortcuts
  const config = useMemo(() => normalizeVenueConfig(mahal), [mahal]);

  // Modal editing states
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [targetEditStep, setTargetEditStep] = useState(1);
  const [activePolicyModal, setActivePolicyModal] = useState(null); // 'terms' | 'cancellation' | 'payment'

  // Customer form inputs
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [specialNotes, setSpecialNotes] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);

  // Submission & Confirmation state
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [bookingReference, setBookingReference] = useState('');
  const [ownerStatus, setOwnerStatus] = useState('awaiting'); // 'awaiting' | 'confirmed' | 'price_updated'

  // Calculate Event Days (Start to End inclusive)
  const eventDaysCount = useMemo(() => {
    if (!bookingData.startDate || !bookingData.endDate) return 1;
    const p1 = bookingData.startDate.split('-').map(Number);
    const p2 = bookingData.endDate.split('-').map(Number);
    if (p1.length !== 3 || p2.length !== 3) return 1;
    const start = new Date(p1[0], p1[1] - 1, p1[2]);
    const end = new Date(p2[0], p2[1] - 1, p2[2]);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 1;
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return diff < 1 ? 1 : diff;
  }, [bookingData.startDate, bookingData.endDate]);

  // Calculate Stay Nights (Check-in to Check-out)
  const roomNightsCount = useMemo(() => {
    if (!bookingData.checkInDate || !bookingData.checkOutDate) return 1;
    const p1 = bookingData.checkInDate.split('-').map(Number);
    const p2 = bookingData.checkOutDate.split('-').map(Number);
    if (p1.length !== 3 || p2.length !== 3) return 1;
    const start = new Date(p1[0], p1[1] - 1, p1[2]);
    const end = new Date(p2[0], p2[1] - 1, p2[2]);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 1;
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff < 1 ? 1 : diff;
  }, [bookingData.checkInDate, bookingData.checkOutDate]);

  // Dynamic cost calculations based on shared booking state
  const costs = useMemo(() => {
    const hallRental = config.hallRentalPerDay * eventDaysCount;
    const extraRoomsCost = bookingData.selectedExtraRooms * config.extraRoomPricePerNight * roomNightsCount;

    let cateringCost = 0;
    let cateringLabel = 'Not Selected';
    if (bookingData.cateringChoice === 'in_house') {
      const pkg = config.catering.packages.find(p => p.id === bookingData.selectedCateringPkgId) || config.catering.packages[0];
      const price = pkg ? pkg.pricePerPerson : 450;
      cateringCost = price * bookingData.guests;
      cateringLabel = pkg ? pkg.name : 'Mahal Catering';
    } else if (bookingData.cateringChoice === 'outside') {
      cateringCost = config.catering.outsideFee || 0;
      cateringLabel = 'Outside Catering Fee';
    }

    let decorCost = 0;
    let decorLabel = 'Not Selected';
    if (bookingData.decorChoice === 'in_house') {
      const pkg = config.decoration.packages.find(p => p.id === bookingData.selectedDecorPkgId) || config.decoration.packages[0];
      decorCost = pkg ? pkg.price : 35000;
      decorLabel = pkg ? pkg.name : 'Mahal Decoration';
    } else if (bookingData.decorChoice === 'outside') {
      decorCost = config.decoration.outsideFee || 0;
      decorLabel = 'Outside Decorator Fee';
    }

    let musicCost = 0;
    let musicLabel = 'Not Selected';
    if (bookingData.musicChoice === 'in_house') {
      musicCost = config.music.inHousePrice || 15000;
      musicLabel = config.music.inHousePackageName || 'Mahal Orchestra';
    } else if (bookingData.musicChoice === 'outside') {
      musicCost = config.music.outsideFee || 0;
      musicLabel = 'Outside Music Fee';
    }

    const subtotal = hallRental + extraRoomsCost + cateringCost + decorCost + musicCost;
    const tax = Math.round((subtotal * (config.taxPercent || 18)) / 100);
    const platformFee = 0; // Transparent zero platform fee
    const estimatedTotal = subtotal + tax + platformFee;
    const advanceRequired = Math.round((estimatedTotal * (config.advanceDepositPercent || 25)) / 100);
    const remainingBalance = estimatedTotal - advanceRequired;

    // Savings calculation if optional items omitted
    const maxFullPackageCost = (config.hallRentalPerDay * eventDaysCount) +
      ((config.catering.packages[0]?.pricePerPerson || 450) * bookingData.guests) +
      (config.decoration.packages[0]?.price || 35000) +
      (config.music.inHousePrice || 15000);
    const savings = Math.max(0, maxFullPackageCost - subtotal);

    return {
      hallRental,
      extraRoomsCost,
      cateringCost,
      cateringLabel,
      decorCost,
      decorLabel,
      musicCost,
      musicLabel,
      subtotal,
      tax,
      platformFee,
      estimatedTotal,
      advanceRequired,
      remainingBalance,
      savings
    };
  }, [config, eventDaysCount, roomNightsCount, bookingData]);

  // Handle Edit Action for specific section
  const handleOpenEdit = (stepNumber) => {
    setTargetEditStep(stepNumber);
    setIsConfigModalOpen(true);
  };

  // Callback when modal updates booking
  const handleSaveModalBooking = (updatedPayload) => {
    setBookingData(prev => ({
      ...prev,
      ...updatedPayload
    }));
  };

  // Inline Remove Service Handlers
  const handleRemoveService = (serviceType) => {
    const updated = { ...bookingData };
    if (serviceType === 'rooms') updated.selectedExtraRooms = 0;
    if (serviceType === 'catering') updated.cateringChoice = 'none';
    if (serviceType === 'decor') updated.decorChoice = 'none';
    if (serviceType === 'music') updated.musicChoice = 'none';

    setBookingData(updated);
    localStorage.setItem('madurai_mahals_pending_booking', JSON.stringify(updated));
  };

  // Change Mahal link
  const handleChangeMahal = () => {
    window.history.pushState({}, '', '/explore');
    window.dispatchEvent(new Event('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const { user, profile, isAuthenticated } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [submittingBooking, setSubmittingBooking] = useState(false);

  // Auto-fill customer details from authenticated user
  useEffect(() => {
    if (profile) {
      if (!fullName && profile.full_name) setFullName(profile.full_name);
      if (!phone && profile.phone) setPhone(profile.phone);
      if (!email && profile.email) setEmail(profile.email);
    } else if (user) {
      if (!email && user.email) setEmail(user.email);
      if (!fullName && user.user_metadata?.full_name) setFullName(user.user_metadata.full_name);
    }
  }, [profile, user]);

  const isDatesAvailable = useMemo(
    () => isMahalAvailableForDates(mahal, bookingData.startDate, bookingData.endDate),
    [isMahalAvailableForDates, mahal, bookingData.startDate, bookingData.endDate]
  );

  // Execute actual booking submission
  const performBookingSubmit = async (authenticatedUser = user) => {
    setSubmittingBooking(true);
    const bookingRefId = `MM-${Math.floor(100000 + Math.random() * 900000)}`;

    const newBookingObj = {
      id: bookingRefId,
      bookingRef: bookingRefId,
      customerId: authenticatedUser?.id || null,
      mahalId: mahal.id,
      mahalSlug: mahal.slug,
      customerName: fullName.trim() || profile?.full_name || 'Guest Customer',
      customerPhone: phone.trim() || profile?.phone || '',
      customerEmail: email.trim() || authenticatedUser?.email || '',
      customerCity: 'Madurai',
      eventType: bookingData.selectedEvents?.join(' + ') || 'Wedding',
      selectedEvents: bookingData.selectedEvents || ['Wedding'],
      startDate: bookingData.startDate,
      endDate: bookingData.endDate,
      eventDaysCount: eventDaysCount,
      guests: Number(bookingData.guests),
      guestBreakdown: bookingData.guestBreakdown || { Wedding: bookingData.guests },
      roomsRequired: config.includedRoomsCount + (bookingData.selectedExtraRooms || 0),
      selectedExtraRooms: bookingData.selectedExtraRooms || 0,
      roomNightsCount: roomNightsCount,
      cateringChoice: bookingData.cateringChoice,
      selectedCateringPkgId: bookingData.selectedCateringPkgId,
      cateringPackageName: costs.cateringLabel,
      cateringPerPerson: bookingData.cateringChoice === 'in_house' ? (config.catering?.packages?.find(p => p.id === bookingData.selectedCateringPkgId)?.pricePerPerson || 450) : 0,
      decorChoice: bookingData.decorChoice,
      selectedDecorPkgId: bookingData.selectedDecorPkgId,
      decorPackageName: costs.decorLabel,
      decorPrice: costs.decorCost,
      musicChoice: bookingData.musicChoice,
      musicPackageName: costs.musicLabel,
      musicPrice: costs.musicCost,
      dailySchedules: bookingData.dailySchedules,
      specialNotes: specialNotes,
      customerEstimatedTotal: costs.estimatedTotal,
      ownerFinalQuote: costs.estimatedTotal,
      isQuoteAdjusted: false,
      priceAdjustmentReason: '',
      customerAcceptedAdjustedQuote: false,
      status: 'New Request',
      paidAmount: 0,
      pendingAmount: costs.estimatedTotal,
      advanceDepositPercent: config.advanceDepositPercent || 25,
      advanceRequired: costs.advanceRequired,
      financialBreakdown: {
        hallRental: costs.hallRental,
        extraRoomsCost: costs.extraRoomsCost,
        cateringCost: costs.cateringCost,
        decorCost: costs.decorCost,
        musicCost: costs.musicCost,
        subtotal: costs.subtotal,
        tax: costs.tax,
        total: costs.estimatedTotal
      },
      requestDate: new Date().toLocaleDateString('en-GB') + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      source: 'MaduraiMahals Online'
    };

    // Save in context
    const saved = addBooking(newBookingObj);
    setBookingReference(saved.id || bookingRefId);

    // Save to Supabase database
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const resolvedDbMahalId = uuidRegex.test(mahal?.dbMahalId || '')
      ? mahal.dbMahalId
      : uuidRegex.test(mahal?.id || '')
        ? mahal.id
        : null;

    try {
      await createSupabaseBooking({
        booking_ref: bookingRefId,
        customer_id: authenticatedUser?.id || null,
        mahal_id: resolvedDbMahalId,
        mahal_slug: mahal.slug,
        customer_name: fullName.trim() || profile?.full_name || 'Guest Customer',
        customer_phone: phone.trim() || profile?.phone || '',
        customer_email: email.trim() || authenticatedUser?.email || '',
        customer_city: 'Madurai',
        event_type: bookingData.selectedEvents?.join(' + ') || 'Wedding',
        selected_events: bookingData.selectedEvents || ['Wedding'],
        start_date: bookingData.startDate,
        end_date: bookingData.endDate,
        event_days_count: eventDaysCount,
        guests: Number(bookingData.guests),
        guest_breakdown: bookingData.guestBreakdown || { Wedding: bookingData.guests },
        rooms_required: config.includedRoomsCount + (bookingData.selectedExtraRooms || 0),
        selected_extra_rooms: bookingData.selectedExtraRooms || 0,
        room_nights_count: roomNightsCount,
        catering_choice: bookingData.cateringChoice,
        selected_catering_pkg_id: bookingData.selectedCateringPkgId,
        catering_package_name: costs.cateringLabel,
        catering_per_person: bookingData.cateringChoice === 'in_house' ? (config.catering?.packages?.find(p => p.id === bookingData.selectedCateringPkgId)?.pricePerPerson || 450) : 0,
        decor_choice: bookingData.decorChoice,
        selected_decor_pkg_id: bookingData.selectedDecorPkgId,
        decor_package_name: costs.decorLabel,
        decor_price: costs.decorCost,
        music_choice: bookingData.musicChoice,
        music_package_name: costs.musicLabel,
        music_price: costs.musicCost,
        daily_schedules: bookingData.dailySchedules,
        special_notes: specialNotes,
        customer_estimated_total: costs.estimatedTotal,
        owner_final_quote: costs.estimatedTotal,
        advance_required: costs.advanceRequired,
        status: 'New Request',
        financial_breakdown: newBookingObj.financialBreakdown,
      });
    } catch (dbErr) {
      console.warn('[BookingReviewPage] Notice saving to Supabase:', dbErr);
    } finally {
      setSubmittingBooking(false);
      setIsSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Submit Request Form handler
  const handleSubmitRequest = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !agreedTerms || !isDatesAvailable) return;

    if (!isAuthenticated) {
      // Prompt user to sign in / create account before submitting
      setAuthModalOpen(true);
      return;
    }

    performBookingSubmit(user);
  };

  return (
    <div className="booking-review-page-wrapper">
      {/* ── 1. PAGE HEADER & PROGRESS TRACKER ── */}
      <section className="review-header-section">
        <div className="review-header-container">
          <div className="review-progress-tracker">
            <span className="step-item done"><i className="fas fa-check" /> {t('bookingReview.steps.event')}</span>
            <span className="step-arrow">→</span>
            <span className="step-item done"><i className="fas fa-check" /> {t('bookingReview.steps.dates')}</span>
            <span className="step-arrow">→</span>
            <span className="step-item done"><i className="fas fa-check" /> {t('bookingReview.steps.services')}</span>
            <span className="step-arrow">→</span>
            <span className="step-item active"><i className="fas fa-clipboard-check" /> {t('bookingReview.steps.review')}</span>
          </div>

          <h1 className="review-page-headline">{t('bookingReview.pageTitle')}</h1>
          <p className="review-page-subtitle">{t('bookingReview.pageSubtitle')}</p>
        </div>
      </section>

      {/* ── RESPONSIVE 1400PX MAX-WIDTH CONTAINER ── */}
      <div className="review-main-container">
        {!isSubmitted ? (
          /* ── PERFECT 55% / 45% BALANCED TWO-COLUMN DESKTOP GRID ── */
          <div className="review-grid-layout">

            {/* ══════════════════════════════════════════
                LEFT COLUMN: EVENT SPECS & VENUE SERVICES (58%)
               ══════════════════════════════════════════ */}
            <div className="review-left-content-column">

              {/* ── 2. MAHAL SUMMARY CARD ── */}
              <div className="review-card mahal-summary-card">
                <div className="mahal-thumb-box">
                  <img src={mahal.image} alt={mahal.name} loading="lazy" />
                  {mahal.isVerified && (
                    <span className="verified-badge-pill">
                      <i className="fas fa-shield-alt" /> {t('bookingReview.verifiedVenue')}
                    </span>
                  )}
                </div>

                <div className="mahal-info-body">
                  <div className="title-row">
                    <h2>{mahal.name}</h2>
                    <button className="btn-change-mahal" onClick={handleChangeMahal}>
                      <i className="fas fa-exchange-alt" /> {t('bookingReview.changeMahal')}
                    </button>
                  </div>
                  <p className="mahal-location"><i className="fas fa-map-marker-alt" /> {mahal.area}</p>
                  <div className="mahal-rating-row">
                    <span className="star">★ {mahal.rating}</span>
                    <span className="dot">•</span>
                    <span className="reviews">{mahal.reviewCount || 126} Reviews</span>
                    <span className="dot">•</span>
                    <span className="category-tag">{mahal.category}</span>
                  </div>
                </div>
              </div>

              {/* ── 3. EVENT DETAILS & DAILY TIMELINE ── */}
              <div className="review-card">
                <div className="card-header-row">
                  <h3><i className="fas fa-glass-cheers" /> {t('bookingReview.eventDetailsTitle')}</h3>
                  <button className="btn-inline-edit" onClick={() => handleOpenEdit(1)}>
                    <i className="fas fa-pen" /> Edit
                  </button>
                </div>

                <div className="event-specs-grid">
                  <div className="spec-box">
                    <span className="lbl">{t('bookingReview.eventTypeLabel')}</span>
                    <strong>{bookingData.selectedEvents?.join(' + ') || 'Wedding'}</strong>
                  </div>
                  <div className="spec-box">
                    <span className="lbl">{t('bookingReview.eventDurationLabel')}</span>
                    <strong>{eventDaysCount} {t('bookingReview.daysCountSuffix')}</strong>
                  </div>
                  <div className="spec-box">
                    <span className="lbl">{t('bookingReview.expectedGuestsLabel')}</span>
                    <strong>{bookingData.guests} Guests</strong>
                  </div>
                </div>

                {/* Daily Timeline */}
                <div className="daily-timeline-block">
                  <h4>{t('bookingReview.dailyScheduleTitle')}</h4>
                  <div className="timeline-items-list">
                    {bookingData.dailySchedules?.map((sch, idx) => (
                      <div key={idx} className="timeline-card-item">
                        <div className="timeline-day-num">Day {sch.dayNum}</div>
                        <div className="timeline-content">
                          <span className="event-title">{sch.eventName}</span>
                          <span className="event-date">{sch.date}</span>
                        </div>
                        <div className="timeline-time-badge">
                          <i className="far fa-clock" /> {sch.startTime} – {sch.endTime}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* ── 4. DATE SUMMARY & STAY NIGHTS ── */}
              <div className="review-card">
                <div className="card-header-row">
                  <h3><i className="far fa-calendar-alt" /> {t('bookingReview.dateSummaryTitle')}</h3>
                  <button className="btn-inline-edit" onClick={() => handleOpenEdit(2)}>
                    <i className="fas fa-pen" /> Edit
                  </button>
                </div>

                <div className="dates-comparison-grid">
                  <div className="date-block event-dates">
                    <span className="block-tag">EVENT DATES</span>
                    <div className="d-line">
                      <span>{t('bookingReview.eventStartLabel')}:</span>
                      <strong>{bookingData.startDate}</strong>
                    </div>
                    <div className="d-line">
                      <span>{t('bookingReview.eventEndLabel')}:</span>
                      <strong>{bookingData.endDate}</strong>
                    </div>
                    <div className="d-total">
                      <span>{t('bookingReview.totalEventDaysLabel')}:</span>
                      <span className="highlight-pill">{eventDaysCount} Event Days</span>
                    </div>
                  </div>

                  <div className="date-block stay-dates">
                    <span className="block-tag">ROOM STAY NIGHTS</span>
                    <div className="d-line">
                      <span>{t('bookingReview.checkInLabel')}:</span>
                      <strong>{bookingData.checkInDate}</strong>
                    </div>
                    <div className="d-line">
                      <span>{t('bookingReview.checkOutLabel')}:</span>
                      <strong>{bookingData.checkOutDate}</strong>
                    </div>
                    <div className="d-total">
                      <span>{t('bookingReview.totalStayLabel')}:</span>
                      <span className="highlight-pill stay">{roomNightsCount} Stay Nights</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── 5 & 6. ROOM ACCOMMODATION SUMMARY ── */}
              <div className="review-card">
                <div className="card-header-row">
                  <h3><i className="fas fa-bed" /> {t('bookingReview.roomStayTitle')}</h3>
                  <div className="header-actions">
                    <button className="btn-inline-edit mr-2" onClick={() => handleOpenEdit(3)}>
                      <i className="fas fa-pen" /> Edit
                    </button>
                    {bookingData.selectedExtraRooms > 0 && (
                      <button className="btn-inline-remove" onClick={() => handleRemoveService('rooms')}>
                        {t('bookingReview.removeService')}
                      </button>
                    )}
                  </div>
                </div>

                <div className="rooms-summary-table">
                  <div className="room-row included">
                    <div className="r-left">
                      <i className="fas fa-check-circle text-emerald" />
                      <span>{t('bookingReview.includedRoomsLabel')} ({config.includedRoomsCount} AC Rooms)</span>
                    </div>
                    <span className="badge-included">{t('bookingReview.includedCostTag')}</span>
                  </div>

                  {bookingData.selectedExtraRooms > 0 ? (
                    <div className="room-row extra">
                      <div className="r-left">
                        <i className="fas fa-plus-circle text-gold" />
                        <span>{t('bookingReview.additionalRoomsLabel')} ({bookingData.selectedExtraRooms} Rooms × {roomNightsCount} Nights)</span>
                      </div>
                      <span className="extra-price">₹{costs.extraRoomsCost.toLocaleString()}</span>
                    </div>
                  ) : (
                    <div className="room-row muted">
                      <span>No additional extra rooms selected.</span>
                    </div>
                  )}
                </div>
              </div>

              {/* ── 7, 8, 9. CATERING, DECORATION & MUSIC SUMMARIES ── */}
              <div className="review-card">
                <div className="card-header-row">
                  <h3><i className="fas fa-concierge-bell" /> Venue Services Summary</h3>
                </div>

                <div className="services-summary-stack">
                  {/* Catering */}
                  <div className="service-summary-item">
                    <div className="s-header">
                      <strong><i className="fas fa-utensils" /> {t('bookingReview.cateringTitle')}</strong>
                      <div className="s-actions">
                        <button className="btn-inline-edit" onClick={() => handleOpenEdit(4)}>
                          <i className="fas fa-pen" /> Edit
                        </button>
                        {bookingData.cateringChoice !== 'none' && (
                          <button className="btn-inline-remove" onClick={() => handleRemoveService('catering')}>
                            {t('bookingReview.removeService')}
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="s-desc">
                      {bookingData.cateringChoice === 'in_house'
                        ? `${costs.cateringLabel} (₹${(costs.cateringCost / (bookingData.guests || 1)).toFixed(0)} × ${bookingData.guests} Guests)`
                        : bookingData.cateringChoice === 'outside'
                          ? `Outside Caterer (Venue Fee: ₹${costs.cateringCost.toLocaleString()})`
                          : 'No Catering Selected'}
                    </p>
                    <div className="s-price">₹{costs.cateringCost.toLocaleString()}</div>
                  </div>

                  {/* Decoration */}
                  <div className="service-summary-item">
                    <div className="s-header">
                      <strong><i className="fas fa-magic" /> {t('bookingReview.decorTitle')}</strong>
                      <div className="s-actions">
                        <button className="btn-inline-edit" onClick={() => handleOpenEdit(5)}>
                          <i className="fas fa-pen" /> Edit
                        </button>
                        {bookingData.decorChoice !== 'none' && (
                          <button className="btn-inline-remove" onClick={() => handleRemoveService('decor')}>
                            {t('bookingReview.removeService')}
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="s-desc">
                      {bookingData.decorChoice === 'in_house'
                        ? costs.decorLabel
                        : bookingData.decorChoice === 'outside'
                          ? `Customer's Decorator (Permission Fee: ₹${costs.decorCost.toLocaleString()})`
                          : 'No Decoration Selected'}
                    </p>
                    <div className="s-price">₹{costs.decorCost.toLocaleString()}</div>
                  </div>

                  {/* Music */}
                  <div className="service-summary-item">
                    <div className="s-header">
                      <strong><i className="fas fa-music" /> {t('bookingReview.musicTitle')}</strong>
                      <div className="s-actions">
                        <button className="btn-inline-edit" onClick={() => handleOpenEdit(6)}>
                          <i className="fas fa-pen" /> Edit
                        </button>
                        {bookingData.musicChoice !== 'none' && (
                          <button className="btn-inline-remove" onClick={() => handleRemoveService('music')}>
                            {t('bookingReview.removeService')}
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="s-desc">
                      {bookingData.musicChoice === 'in_house'
                        ? costs.musicLabel
                        : bookingData.musicChoice === 'outside'
                          ? `Customer's Orchestra (Allowed: ₹${costs.musicCost.toLocaleString()})`
                          : 'No Music Selected'}
                    </p>
                    <div className="s-price">₹{costs.musicCost.toLocaleString()}</div>
                  </div>
                </div>
              </div>

              {/* ── 10. INCLUDED SERVICES (FREE BENEFITS) ── */}
              <div className="review-card included-features-card">
                <h3><i className="fas fa-gift" /> {t('bookingReview.includedSectionTitle')}</h3>
                <p className="sub">{t('bookingReview.includedSectionSub')}</p>

                <div className="included-grid">
                  <div className="inc-item"><i className="fas fa-check text-emerald" /> {config.includedRoomsCount} AC Guest Rooms</div>
                  <div className="inc-item"><i className="fas fa-check text-emerald" /> Centralized Air Conditioning</div>
                  <div className="inc-item"><i className="fas fa-check text-emerald" /> Ample Car & Bike Parking</div>
                  <div className="inc-item"><i className="fas fa-check text-emerald" /> Basic Wooden Marriage Stage</div>
                  <div className="inc-item"><i className="fas fa-check text-emerald" /> 100% Power Generator Backup</div>
                  <div className="inc-item"><i className="fas fa-check text-emerald" /> Spacious Dining Hall Access</div>
                </div>
              </div>
            </div>

            {/* ══════════════════════════════════════════
                RIGHT COLUMN: STICKY SUMMARY + CUSTOMER FORM (42%)
               ══════════════════════════════════════════ */}
            <div className="review-right-summary-column">

              {/* ── 5, 6. STICKY BOOKING SUMMARY CARD ── */}
              <div className="sticky-booking-summary-card">
                <h3 className="fin-title">BOOKING SUMMARY</h3>

                {/* Micro Specs */}
                <div className="micro-summary-specs">
                  <div className="m-spec">
                    <span>Venue:</span>
                    <strong>{mahal.name}</strong>
                  </div>
                  <div className="m-spec">
                    <span>Dates:</span>
                    <strong>{bookingData.startDate} ({eventDaysCount} Days)</strong>
                  </div>
                  <div className="m-spec">
                    <span>Guests:</span>
                    <strong>{bookingData.guests} Guests</strong>
                  </div>
                  <div className="m-spec">
                    <span>Rooms:</span>
                    <strong>{config.includedRoomsCount + (bookingData.selectedExtraRooms || 0)} Rooms ({roomNightsCount} Nights)</strong>
                  </div>
                </div>

                <div className="fin-divider" />

                {/* Itemized Costs */}
                <div className="fin-line">
                  <span>{t('bookingReview.hallRentalItem')} ({eventDaysCount} Days)</span>
                  <strong>₹{costs.hallRental.toLocaleString()}</strong>
                </div>

                {costs.extraRoomsCost > 0 && (
                  <div className="fin-line">
                    <span>{t('bookingReview.roomsItem')} ({bookingData.selectedExtraRooms} rooms)</span>
                    <strong>₹{costs.extraRoomsCost.toLocaleString()}</strong>
                  </div>
                )}

                {costs.cateringCost > 0 && (
                  <div className="fin-line">
                    <span>{t('bookingReview.cateringItem')}</span>
                    <strong>₹{costs.cateringCost.toLocaleString()}</strong>
                  </div>
                )}

                {costs.decorCost > 0 && (
                  <div className="fin-line">
                    <span>{t('bookingReview.decorItem')}</span>
                    <strong>₹{costs.decorCost.toLocaleString()}</strong>
                  </div>
                )}

                {costs.musicCost > 0 && (
                  <div className="fin-line">
                    <span>{t('bookingReview.musicItem')}</span>
                    <strong>₹{costs.musicCost.toLocaleString()}</strong>
                  </div>
                )}

                <div className="fin-divider" />

                <div className="fin-line subtotal">
                  <span>{t('bookingReview.subtotalItem')}</span>
                  <span>₹{costs.subtotal.toLocaleString()}</span>
                </div>

                <div className="fin-line">
                  <span>{t('bookingReview.taxItem')}</span>
                  <span>₹{costs.tax.toLocaleString()}</span>
                </div>

                <div className="fin-line free-line">
                  <span>{t('bookingReview.platformFeeItem')}</span>
                  <span className="green-free">{t('bookingReview.freeTag')}</span>
                </div>

                {costs.savings > 0 && (
                  <div className="savings-badge-box">
                    <i className="fas fa-tags" />
                    <span>Optional savings: <strong>₹{costs.savings.toLocaleString()}</strong></span>
                  </div>
                )}

                <div className="fin-total-highlight">
                  <span>{t('bookingReview.estimatedTotalItem')}</span>
                  <strong className="amount">₹{costs.estimatedTotal.toLocaleString()}</strong>
                </div>

                <div className="advance-breakdown-box">
                  <div className="adv-row">
                    <span>Advance ({config.advanceDepositPercent}%):</span>
                    <strong className="gold">₹{costs.advanceRequired.toLocaleString()}</strong>
                  </div>
                  <div className="adv-row">
                    <span>Remaining:</span>
                    <span>₹{costs.remainingBalance.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* ── 9, 17, 18, 20. CUSTOMER DETAILS & REQUEST FORM CARD (RIGHT SIDE) ── */}
              <div className="review-card customer-details-card" id="booking-review-form">
                <h3><i className="fas fa-user-check" /> {t('bookingReview.customerDetailsTitle')}</h3>

                <form onSubmit={handleSubmitRequest}>
                  <div className="form-grid-2">
                    <div className="form-field">
                      <label>{t('bookingReview.fullNameLabel')} *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Sundararam"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label>{t('bookingReview.phoneLabel')} *</label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label>{t('bookingReview.emailLabel')}</label>
                      <input
                        type="email"
                        placeholder="sundar@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label>{t('bookingReview.whatsappLabel')}</label>
                      <input
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-field mt-3">
                    <label>{t('bookingReview.specialReqTitle')}</label>
                    <textarea
                      rows="3"
                      placeholder={t('bookingReview.specialReqPlaceholder')}
                      value={specialNotes}
                      onChange={(e) => setSpecialNotes(e.target.value)}
                    />
                  </div>

                  {/* Terms & Conditions */}
                  <div className="terms-checkbox-row">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        required
                        checked={agreedTerms}
                        onChange={(e) => setAgreedTerms(e.target.checked)}
                      />
                      <span>{t('bookingReview.termsAgreeText')}</span>
                    </label>

                    <div className="policy-links-row">
                      <button type="button" onClick={() => setActivePolicyModal('terms')}>{t('bookingReview.viewVenueTerms')}</button>
                      <span className="dot">•</span>
                      <button type="button" onClick={() => setActivePolicyModal('cancellation')}>{t('bookingReview.viewCancellationPolicy')}</button>
                      <span className="dot">•</span>
                      <button type="button" onClick={() => setActivePolicyModal('payment')}>{t('bookingReview.viewPaymentPolicy')}</button>
                    </div>
                  </div>

                  {!isDatesAvailable && (
                    <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#991B1B', padding: '10px 14px', borderRadius: 8, marginBottom: 14, fontSize: '0.85rem' }}>
                      <i className="fas fa-calendar-times" style={{ marginRight: 8 }} />
                      This mahal is already booked or blocked for <strong>{bookingData.startDate}</strong>{bookingData.endDate && bookingData.endDate !== bookingData.startDate ? ` to ${bookingData.endDate}` : ''}. Please edit your dates to continue.
                    </div>
                  )}

                  {/* Primary Request Booking CTA */}
                  <button
                    type="submit"
                    className="btn-primary-request-booking"
                    disabled={!agreedTerms || !fullName || !phone || !isDatesAvailable}
                  >
                    <i className="fas fa-paper-plane" /> {t('bookingReview.btnRequestBooking')}
                  </button>

                  <p className="no-payment-microcopy">
                    <i className="fas fa-lock" /> {t('bookingReview.paymentNote')}
                  </p>
                </form>
              </div>

            </div>

          </div>
        ) : (
          /* ── CONFIRMATION SCREEN ── */
          <div className="confirmation-screen-card animate-fade-in">
            <div className="confirmation-header">
              <div className="success-icon-badge">
                <i className="fas fa-check-circle" />
              </div>
              <h2>{t('bookingReview.confirmationTitle')}</h2>
              <p className="sub">{t('bookingReview.confirmationSub')}</p>
              <div className="reference-code-box">
                <span>{t('bookingReview.refNumberLabel')}:</span>
                <strong>{bookingReference}</strong>
              </div>
            </div>

            <div className="confirmation-summary-grid">
              <div className="c-item">
                <span>Venue:</span>
                <strong>{mahal.name} ({mahal.area})</strong>
              </div>
              <div className="c-item">
                <span>Event:</span>
                <strong>{bookingData.selectedEvents?.join(' + ')} ({eventDaysCount} Days)</strong>
              </div>
              <div className="c-item">
                <span>Event Dates:</span>
                <strong>{bookingData.startDate} to {bookingData.endDate}</strong>
              </div>
              <div className="c-item">
                <span>Guest Count:</span>
                <strong>{bookingData.guests} Guests</strong>
              </div>
              <div className="c-item">
                <span>Estimated Total:</span>
                <strong className="gold-text">
                  ₹{(bookings.find(b => b.id === bookingReference)?.ownerFinalQuote || costs.estimatedTotal).toLocaleString()}
                </strong>
              </div>
              <div className="c-item">
                <span>Status:</span>
                <span className="status-chip awaiting">
                  {bookings.find(b => b.id === bookingReference)?.status || t('bookingReview.statusAwaiting')}
                </span>
              </div>
            </div>

            {/* Price Changes Notification & Live Owner Synchronization */}
            {(() => {
              const liveBooking = bookings.find(b => b.id === bookingReference);
              const isAdjusted = liveBooking?.isQuoteAdjusted && !liveBooking?.customerAcceptedAdjustedQuote;
              if (!isAdjusted && ownerStatus !== 'price_updated') return null;

              const finalQuote = liveBooking?.ownerFinalQuote || (costs.estimatedTotal + 15000);
              const reason = liveBooking?.priceAdjustmentReason || 'Additional stage flower backdrop setup requested.';

              return (
                <div className="venue-updated-quote-banner animate-fade-in">
                  <div className="banner-hdr">
                    <i className="fas fa-bell text-gold" />
                    <h4>{t('bookingReview.venueUpdatedNoticeTitle')}</h4>
                  </div>
                  <p className="updated-reason">
                    <strong>{t('bookingReview.updateReasonLabel')}:</strong> "{reason}"
                  </p>

                  <div className="price-compare-lines">
                    <div className="p-line">
                      <span>{t('bookingReview.previousEstimateLabel')}:</span>
                      <strike>₹{costs.estimatedTotal.toLocaleString()}</strike>
                    </div>
                    <div className="p-line new-total">
                      <span>{t('bookingReview.updatedAmountLabel')}:</span>
                      <strong>₹{finalQuote.toLocaleString()}</strong>
                    </div>
                  </div>

                  <div className="customer-action-buttons">
                    <button
                      className="btn-accept-quote"
                      onClick={() => {
                        if (bookingReference) {
                          updateBookingStatus(bookingReference, 'Confirmed', { customerAcceptedAdjustedQuote: true });
                          sendMessage(bookingReference, `Customer accepted the updated final quote of ₹${finalQuote.toLocaleString()}.`, 'customer', fullName || 'Customer');
                        }
                        setOwnerStatus('confirmed');
                      }}
                    >
                      <i className="fas fa-check" /> {t('bookingReview.btnAcceptChanges')}
                    </button>
                    <button
                      className="btn-clarify-quote"
                      onClick={() => {
                        const q = window.prompt('Enter your message / question for the Mahal Manager:');
                        if (q && bookingReference) {
                          sendMessage(bookingReference, q, 'customer', fullName || 'Customer');
                          alert('Message sent to Mahal Manager!');
                        }
                      }}
                    >
                      <i className="fas fa-comment-dots" /> {t('bookingReview.btnRequestClarification')}
                    </button>
                    <button className="btn-cancel-quote" onClick={() => setIsSubmitted(false)}>
                      <i className="fas fa-times" /> {t('bookingReview.btnCancelRequest')}
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* What Happens Next */}
            <div className="what-happens-next-card">
              <h4><i className="fas fa-list-ol" /> {t('bookingReview.whatHappensNextTitle')}</h4>
              <div className="next-steps-list">
                <div className="step-row"><span className="num">1</span> <span>{t('bookingReview.nextStep1')}</span></div>
                <div className="step-row"><span className="num">2</span> <span>{t('bookingReview.nextStep2')}</span></div>
                <div className="step-row"><span className="num">3</span> <span>{t('bookingReview.nextStep3')}</span></div>
                <div className="step-row"><span className="num">4</span> <span>{t('bookingReview.nextStep4')}</span></div>
                <div className="step-row"><span className="num">5</span> <span>{t('bookingReview.nextStep5')}</span></div>
              </div>
            </div>

            {/* Mahal Owner Simulator Bar */}
            <div className="owner-simulator-toolbar">
              <span className="sim-title"><i className="fas fa-user-shield" /> {t('bookingReview.ownerSimTitle')}</span>
              <p className="sim-sub">{t('bookingReview.ownerSimSub')}</p>
              <div className="sim-buttons-row">
                <button
                  className="btn-sim-accept"
                  onClick={() => setOwnerStatus('confirmed')}
                >
                  <i className="fas fa-check-double" /> {t('bookingReview.ownerBtnAccept')}
                </button>
                <button
                  className="btn-sim-price"
                  onClick={() => setOwnerStatus('price_updated')}
                >
                  <i className="fas fa-edit" /> {t('bookingReview.ownerBtnPriceUpdate')}
                </button>
              </div>
            </div>

            <div className="confirmation-actions-row">
              <button
                className="btn-return-home"
                onClick={() => {
                  window.history.pushState({}, '', '/');
                  window.dispatchEvent(new Event('popstate'));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Return to Home Page
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MOBILE STICKY BAR */}
      {!isSubmitted && (
        <div className="mobile-sticky-review-bar">
          <div className="m-left">
            <span className="lbl">{t('bookingReview.estimatedTotalItem')}</span>
            <strong className="val">₹{costs.estimatedTotal.toLocaleString()}</strong>
          </div>
          <button
            className="btn-mobile-request"
            onClick={() => {
              const el = document.getElementById('booking-review-form');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
          >
            {t('bookingReview.btnRequestBooking')} <i className="fas fa-arrow-right" />
          </button>
        </div>
      )}

      {/* RE-CONFIGURATOR MODAL FOR EDITING SECTIONS */}
      {isConfigModalOpen && (
        <EventConfiguratorModal
          isOpen={isConfigModalOpen}
          mahal={mahal}
          initialDate={bookingData.startDate}
          initialEventType={bookingData.selectedEvents[0]}
          initialGuests={bookingData.guests}
          initialStep={targetEditStep}
          onClose={() => setIsConfigModalOpen(false)}
          onSaveBooking={handleSaveModalBooking}
        />
      )}

      {/* POLICY MODALS */}
      {activePolicyModal && (
        <div className="policy-modal-overlay" onClick={() => setActivePolicyModal(null)}>
          <div className="policy-modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="policy-close-btn" onClick={() => setActivePolicyModal(null)}>
              <i className="fas fa-times" />
            </button>
            {activePolicyModal === 'terms' && (
              <>
                <h3>Venue Terms & Conditions</h3>
                <p>1. Hall rental timing begins strictly as per selected schedule slots.</p>
                <p>2. Alcohol and prohibited items are strictly forbidden on premises.</p>
                <p>3. Loud music must conclude by 10:00 PM per local police guidelines.</p>
              </>
            )}
            {activePolicyModal === 'cancellation' && (
              <>
                <h3>Cancellation Policy</h3>
                <p>1. 100% advance deposit refund if cancelled 30+ days prior to event date.</p>
                <p>2. 50% advance deposit refund if cancelled 15 to 29 days prior.</p>
                <p>3. Non-refundable within 14 days of event date.</p>
              </>
            )}
            {activePolicyModal === 'payment' && (
              <>
                <h3>Payment Policy</h3>
                <p>1. 25% advance required upon venue confirmation.</p>
                <p>2. 75% remaining balance payable on or before check-in day.</p>
                <p>3. All official receipts issued directly by Mahal management.</p>
              </>
            )}
          </div>
        </div>
      )}

      {/* AUTH MODAL FOR GUESTS */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(authenticatedUser) => {
          setAuthModalOpen(false);
          performBookingSubmit(authenticatedUser);
        }}
        initialData={{
          fullName,
          phone,
          email
        }}
      />
    </div>
  );
}
