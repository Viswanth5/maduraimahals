import React, { useState, useEffect } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { useVenue } from '../../context/VenueContext';
import { useLanguage } from '../../context/LanguageContext';
import { fetchCustomerBookings, updateProfile, updateSupabaseBooking } from '../../auth/authService';
import './CustomerDashboard.css';

export default function CustomerDashboard() {
  const { user, profile, refreshProfile, signOut } = useAuth();
  const {
    bookings: contextBookings,
    venues,
    updateBookingStatus,
    savedMahals = [],
    toggleSaveMahal,
  } = useVenue();
  const { lang, setLang, t } = useLanguage();

  const [activeTab, setActiveTab] = useState(() => {
    const tab = new URLSearchParams(window.location.search).get('tab');
    return ['bookings', 'profile', 'saved'].includes(tab) ? tab : 'bookings';
  });
  const [dbBookings, setDbBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  useEffect(() => {
    const handlePop = () => {
      const tab = new URLSearchParams(window.location.search).get('tab');
      if (['bookings', 'profile', 'saved'].includes(tab)) {
        setActiveTab(tab);
      }
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  // Profile Form state
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [preferredLang, setPreferredLang] = useState(profile?.language || lang || 'en');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileStatus, setProfileStatus] = useState('success');

  // Sync state when profile changes
  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone || '');
      setPreferredLang(profile.language || lang || 'en');
    }
  }, [profile, lang]);

  // Load customer bookings from Supabase
  useEffect(() => {
    async function loadBookings() {
      if (!user?.id) return;
      setLoadingBookings(true);
      try {
        const records = await fetchCustomerBookings(user.id);
        setDbBookings(records);
      } catch (e) {
        console.warn('[CustomerDashboard] Error fetching DB bookings:', e);
      } finally {
        setLoadingBookings(false);
      }
    }
    loadBookings();
  }, [user]);

  // Merge database bookings with context bookings
  const allUserBookings = React.useMemo(() => {
    const combined = [...dbBookings];
    // Add local context bookings that match user email or phone if not in DB
    contextBookings.forEach(cb => {
      const match = combined.some(b => b.id === cb.id || b.booking_ref === cb.id);
      if (!match) {
        if (cb.customerEmail === user?.email || cb.customerPhone === profile?.phone) {
          combined.push({
            id: cb.id,
            booking_ref: cb.id,
            mahal_slug: cb.mahalSlug || 'meenakshi-grand',
            customer_name: cb.customerName,
            event_type: cb.eventType,
            start_date: cb.startDate,
            end_date: cb.endDate,
            guests: cb.guests,
            status: cb.status,
            customer_estimated_total: cb.customerEstimatedTotal || cb.ownerFinalQuote,
            owner_final_quote: cb.ownerFinalQuote,
            is_quote_adjusted: cb.isQuoteAdjusted,
            price_adjustment_reason: cb.priceAdjustmentReason,
            advance_required: cb.advanceRequired,
            paid_amount: cb.paidAmount || 0,
            catering_package_name: cb.cateringPackageName,
            decor_package_name: cb.decorPackageName,
            music_package_name: cb.musicPackageName,
            selected_extra_rooms: cb.selectedExtraRooms,
          });
        }
      }
    });
    return combined;
  }, [dbBookings, contextBookings, user, profile]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!user?.id) return;
    setProfileSaving(true);
    setProfileMessage('');

    try {
      await updateProfile(user.id, {
        full_name: fullName.trim(),
        phone: phone.trim(),
        language: preferredLang,
      });

      if (preferredLang !== lang) {
        setLang(preferredLang);
      }

      await refreshProfile();
      setProfileStatus('success');
      setProfileMessage(lang === 'ta' ? 'சுயவிவரம் வெற்றிகரமாக சேமிக்கப்பட்டது!' : 'Profile updated successfully!');
    } catch (err) {
      console.error('[CustomerDashboard] Update profile error:', err);
      setProfileStatus('error');
      setProfileMessage(err.message || 'Failed to update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleAcceptAdjustedQuote = async (bookingId) => {
    try {
      updateBookingStatus(bookingId, 'Confirmed', {
        customerAcceptedAdjustedQuote: true,
      });
      setDbBookings(prev => prev.map(b => (
        b.id === bookingId
          ? { ...b, status: 'Confirmed', customer_accepted_adjusted_quote: true }
          : b
      )));
      await updateSupabaseBooking(bookingId, {
        status: 'Confirmed',
        customer_accepted_adjusted_quote: true,
      });
    } catch (e) {
      console.warn('Error accepting quote:', e);
    }
  };

  const displayName = profile?.full_name || user?.user_metadata?.full_name || fullName || 'Valued Customer';

  return (
    <div className="customer-dashboard-wrapper">
      <div className="customer-dashboard-container">
        {/* ── Top Header Hero ── */}
        <div className="customer-hero-card">
          <div className="customer-hero-left">
            <div className="customer-avatar-badge">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="customer-title-group">
              <h1>{displayName}</h1>
              <p>{user?.email || 'Logged in Customer'}</p>
              <div className="customer-role-tag">
                <i className="fas fa-shield-alt" /> {t('auth.roleCustomer')}
              </div>
            </div>
          </div>

          <div className="customer-hero-right">
            <button
              className="btn-customer-logout"
              onClick={async () => {
                await signOut();
                window.history.pushState({}, '', '/');
                window.dispatchEvent(new Event('popstate'));
              }}
            >
              <i className="fas fa-sign-out-alt" />
              <span>{t('auth.signOut')}</span>
            </button>
          </div>
        </div>

        {/* ── Tabs Bar ── */}
        <div className="customer-tabs-bar">
          <button
            className={`customer-tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            <i className="fas fa-calendar-check" />
            <span>{t('customerDashboard.tabBookings')} ({allUserBookings.length})</span>
          </button>

          <button
            className={`customer-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <i className="fas fa-user-cog" />
            <span>{t('customerDashboard.tabProfile')}</span>
          </button>

          <button
            className={`customer-tab-btn ${activeTab === 'saved' ? 'active' : ''}`}
            onClick={() => setActiveTab('saved')}
          >
            <i className="fas fa-heart" />
            <span>{t('customerDashboard.tabSaved')} ({savedMahals.length})</span>
          </button>
        </div>

        {/* ══════════════════════════════════════════
            TAB 1: BOOKINGS & INQUIRIES
           ══════════════════════════════════════════ */}
        {activeTab === 'bookings' && (
          <div className="bookings-tab-content">
            {allUserBookings.length === 0 ? (
              <div className="empty-bookings-card">
                <i className="fas fa-calendar-times" />
                <h3>{t('customerDashboard.noBookingsTitle')}</h3>
                <p>{t('customerDashboard.noBookingsSub')}</p>
                <button
                  className="btn-auth-submit"
                  style={{ maxWidth: 220, margin: '0 auto' }}
                  onClick={() => {
                    window.history.pushState({}, '', '/explore');
                    window.dispatchEvent(new Event('popstate'));
                  }}
                >
                  <i className="fas fa-compass" />
                  <span>{t('customerDashboard.exploreMahals')}</span>
                </button>
              </div>
            ) : (
              <div className="bookings-list-grid">
                {allUserBookings.map((b) => {
                  const mahal = venues.find(v => v.slug === b.mahal_slug || v.id === b.mahal_slug) || venues[0];
                  const isAdjusted = b.is_quote_adjusted;
                  const isUnderReview = b.status === 'Under Review';

                  return (
                    <div key={b.id || b.booking_ref} className="customer-booking-card">
                      {/* Card Header */}
                      <div className="booking-card-top">
                        <div>
                          <span className="booking-ref-tag">
                            REF: {b.booking_ref || b.id}
                          </span>
                          <h2 className="booking-mahal-title">{mahal?.name}</h2>
                          <div className="booking-meta-subtitle">
                            <i className="fas fa-map-marker-alt" /> {mahal?.area}
                          </div>
                        </div>

                        <div className="booking-status-col">
                          <span className={`booking-status-pill ${b.status?.toLowerCase().replace(/\s+/g, '-')}`}>
                            {b.status}
                          </span>
                        </div>
                      </div>

                      {/* Event Details Grid */}
                      <div className="booking-details-grid">
                        <div className="booking-detail-item">
                          <span className="label">Event Type</span>
                          <strong>{b.event_type || 'Wedding & Reception'}</strong>
                        </div>

                        <div className="booking-detail-item">
                          <span className="label">Dates</span>
                          <strong>{b.start_date} {b.end_date && b.end_date !== b.start_date ? `to ${b.end_date}` : ''}</strong>
                        </div>

                        <div className="booking-detail-item">
                          <span className="label">Guests</span>
                          <strong>{b.guests || 800} Guests</strong>
                        </div>

                        <div className="booking-detail-item">
                          <span className="label">Total Price / Final Quote</span>
                          <strong className="booking-price-amount">
                            ₹{Number(b.owner_final_quote || b.customer_estimated_total || 0).toLocaleString()}
                          </strong>
                        </div>
                      </div>

                      {/* Owner Adjusted Quote Banner */}
                      {isAdjusted && (
                        <div className="adjusted-quote-banner">
                          <div className="adjusted-quote-info">
                            <i className="fas fa-info-circle" />
                            <div>
                              <strong>Updated Manager Quote: ₹{Number(b.owner_final_quote).toLocaleString()}</strong>
                              <p>Note: {b.price_adjustment_reason || 'Custom pricing based on selected date & catering requirements.'}</p>
                            </div>
                          </div>

                          {isUnderReview && (
                            <button
                              className="btn-accept-quote"
                              onClick={() => handleAcceptAdjustedQuote(b.id)}
                            >
                              <i className="fas fa-check-circle" />
                              <span>Accept Updated Quote</span>
                            </button>
                          )}
                        </div>
                      )}

                      {/* Inclusions summary */}
                      <div className="booking-inclusions-row">
                        {b.catering_package_name && (
                          <span className="inclusion-chip">
                            <i className="fas fa-utensils" /> {b.catering_package_name}
                          </span>
                        )}
                        {b.decor_package_name && (
                          <span className="inclusion-chip">
                            <i className="fas fa-paint-brush" /> {b.decor_package_name}
                          </span>
                        )}
                        {b.selected_extra_rooms > 0 && (
                          <span className="inclusion-chip">
                            <i className="fas fa-bed" /> +{b.selected_extra_rooms} Extra AC Rooms
                          </span>
                        )}
                      </div>

                      {/* Actions row */}
                      <div className="booking-card-actions">
                        <button
                          className="btn-booking-action secondary"
                          onClick={() => {
                            window.history.pushState({}, '', `/mahal/${b.mahal_slug}`);
                            window.dispatchEvent(new Event('popstate'));
                          }}
                        >
                          <i className="fas fa-eye" />
                          <span>View Mahal Details</span>
                        </button>

                        <button
                          className="btn-booking-action primary"
                          onClick={() => {
                            window.history.pushState({}, '', `/mahal/${b.mahal_slug || 'meenakshi-grand'}/review`);
                            window.dispatchEvent(new Event('popstate'));
                          }}
                        >
                          <i className="fas fa-receipt" />
                          <span>View Full Estimate</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════
            TAB 2: PERSONAL PROFILE SETTINGS
           ══════════════════════════════════════════ */}
        {activeTab === 'profile' && (
          <div className="customer-profile-card">
            <div className="profile-card-header">
              <h2>{t('customerDashboard.profileHeading')}</h2>
              <p>{t('customerDashboard.profileSub')}</p>
            </div>

            {profileMessage && (
              <div className={`auth-alert-box ${profileStatus === 'error' ? 'error' : 'success'}`} style={{ marginBottom: '20px' }}>
                <i className={`fas ${profileStatus === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'}`} />
                <div>{profileMessage}</div>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSaveProfile}>
              <div className="auth-form-row">
                <div className="auth-field">
                  <label htmlFor="prof-name">{t('auth.fullName')} *</label>
                  <div className="auth-input-container">
                    <i className="fas fa-user field-icon" />
                    <input
                      id="prof-name"
                      type="text"
                      required
                      className="auth-input"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="prof-phone">{t('auth.phone')}</label>
                  <div className="auth-input-container">
                    <i className="fas fa-phone field-icon" />
                    <input
                      id="prof-phone"
                      type="tel"
                      className="auth-input"
                      placeholder="+91 98401 23456"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="auth-form-row">
                <div className="auth-field">
                  <label htmlFor="prof-email">{t('auth.email')}</label>
                  <div className="auth-input-container">
                    <i className="fas fa-envelope field-icon" />
                    <input
                      id="prof-email"
                      type="email"
                      disabled
                      className="auth-input"
                      value={user?.email || ''}
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="prof-lang">{t('auth.languagePref')}</label>
                  <select
                    id="prof-lang"
                    className="auth-input no-icon"
                    value={preferredLang}
                    onChange={(e) => setPreferredLang(e.target.value)}
                  >
                    <option value="en">English (Default)</option>
                    <option value="ta">தமிழ் (Tamil)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="btn-auth-submit"
                style={{ maxWidth: 240, marginTop: '12px' }}
                disabled={profileSaving}
              >
                {profileSaving ? (
                  <>
                    <div className="spinner-small" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <i className="fas fa-save" />
                    <span>{t('customerDashboard.saveProfile')}</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* ══════════════════════════════════════════
            TAB 3: SAVED MAHALS COLLECTION
           ══════════════════════════════════════════ */}
        {activeTab === 'saved' && (
          <div className="saved-mahals-section">
            {savedMahals.length === 0 ? (
              <div className="empty-bookings-card">
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: 'rgba(212, 175, 55, 0.12)',
                  color: '#AA8010',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.8rem',
                  margin: '0 auto 16px',
                }}>
                  <i className="far fa-heart" />
                </div>
                <h3>{lang === 'ta' ? 'சேமிக்கப்பட்ட மஹால்கள் இல்லை' : 'No Saved Mahals Yet'}</h3>
                <p>{lang === 'ta' ? 'உங்களுக்குப் பிடித்த மண்டபங்களைச் சேமிக்க explore பக்கத்தில் உள்ள இதயக்குறியைக் கிளிக் செய்யவும்.' : 'Bookmark your favorite wedding venues and Mandapams in Madurai to compare and book later!'}</p>
                <button
                  className="btn-auth-submit"
                  style={{ maxWidth: 240, margin: '16px auto 0' }}
                  onClick={() => {
                    window.history.pushState({}, '', '/explore');
                    window.dispatchEvent(new Event('popstate'));
                  }}
                >
                  <i className="fas fa-compass" />
                  <span>{lang === 'ta' ? 'மஹால்களைத் தேடுங்கள்' : 'Explore Top Mahals'}</span>
                </button>
              </div>
            ) : (
              <div className="saved-mahals-container">
                <div className="saved-mahals-header-row">
                  <div>
                    <h2 className="saved-mahals-title">
                      {lang === 'ta' ? 'சேமிக்கப்பட்ட மண்டபங்கள்' : 'Your Saved Mahals Collection'}
                    </h2>
                    <p className="saved-mahals-sub">
                      {lang === 'ta'
                        ? `${savedMahals.length} மண்டபங்கள் உங்கள் பட்டியலில் உள்ளன.`
                        : `${savedMahals.length} wedding venues saved for easy comparison and booking.`}
                    </p>
                  </div>

                  <button
                    className="btn-add-more-saved"
                    onClick={() => {
                      window.history.pushState({}, '', '/explore');
                      window.dispatchEvent(new Event('popstate'));
                    }}
                  >
                    <i className="fas fa-plus" />
                    <span>{lang === 'ta' ? 'மேலும் மஹால்களைச் சேர்க்க' : 'Explore More Venues'}</span>
                  </button>
                </div>

                <div className="saved-mahals-grid">
                  {savedMahals.map((mahal) => (
                    <div key={mahal.id} className="saved-mahal-card">
                      {/* Image Frame */}
                      <div className="saved-card-image-wrap">
                        <img src={mahal.image} alt={mahal.name} className="saved-card-img" />
                        <span className="saved-category-pill">{mahal.category}</span>
                        <button
                          className="btn-remove-saved"
                          onClick={() => toggleSaveMahal(mahal.id)}
                          title={lang === 'ta' ? 'சேமிப்பிலிருந்து நீக்கு' : 'Remove from Saved'}
                          aria-label="Remove from saved"
                        >
                          <i className="fas fa-heart" />
                        </button>
                      </div>

                      {/* Card Content */}
                      <div className="saved-card-body">
                        <div className="saved-card-meta-top">
                          <span className="saved-location">
                            <i className="fas fa-map-marker-alt" /> {mahal.area}
                          </span>
                          <span className="saved-rating">
                            <i className="fas fa-star" /> {mahal.rating}
                          </span>
                        </div>

                        <h3
                          className="saved-mahal-name"
                          onClick={() => {
                            window.history.pushState({}, '', `/mahal/${mahal.slug}`);
                            window.dispatchEvent(new Event('popstate'));
                          }}
                        >
                          {mahal.name}
                        </h3>

                        <div className="saved-specs-box">
                          <div className="saved-spec-item">
                            <i className="fas fa-users" />
                            <span>{mahal.capacity}</span>
                          </div>
                          <div className="saved-spec-item price">
                            <i className="fas fa-tag" />
                            <span>{mahal.price}</span>
                          </div>
                        </div>

                        <div className="saved-card-actions">
                          <button
                            className="btn-saved-details"
                            onClick={() => {
                              window.history.pushState({}, '', `/mahal/${mahal.slug}`);
                              window.dispatchEvent(new Event('popstate'));
                            }}
                          >
                            <i className="fas fa-eye" />
                            <span>{lang === 'ta' ? 'விவரங்கள்' : 'View Details'}</span>
                          </button>

                          <button
                            className="btn-saved-book"
                            onClick={() => {
                              window.history.pushState({}, '', `/mahal/${mahal.slug}/review`);
                              window.dispatchEvent(new Event('popstate'));
                            }}
                          >
                            <i className="fas fa-calendar-check" />
                            <span>{lang === 'ta' ? 'முன்பதிவு செய்ய' : 'Book Venue'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
