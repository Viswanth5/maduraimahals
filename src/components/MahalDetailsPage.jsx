import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useVenue, mapDbMahalToVenue } from '../context/VenueContext';
import { fetchMahalByIdOrSlug, fetchPublishedMahalLayout } from '../auth/authService';
import { getMahalBySlug, ALL_MAHALS } from '../data/mahals';
import MahalLayoutCanvas from './layout/MahalLayoutCanvas';
import {
  DEFAULT_CANVAS_WIDTH,
  DEFAULT_CANVAS_HEIGHT,
  sanitizeLayoutElements,
  calculateLayoutCapacities,
} from '../utils/layoutUtils';
import {
  normalizeSeatingDiningCapacity,
  hasAnySeatingCapacity,
  hasAnyDiningCapacity,
  hasAnyConfiguredCapacity,
  formatConfiguredGuestCapacity,
} from '../utils/capacityUtils';
import ImageGalleryModal from './ImageGalleryModal';
import EventConfiguratorModal from './EventConfiguratorModal';
import DatePickerSelect from './DatePickerSelect';
import './MahalDetailsPage.css';

export default function MahalDetailsPage({ slug }) {
  const { lang, t } = useLanguage();
  const { venues } = useVenue();
  const [fetchedDbMahal, setFetchedDbMahal] = useState(null);

  useEffect(() => {
    let active = true;
    setFetchedDbMahal(null);
    fetchMahalByIdOrSlug(slug).then((row) => {
      if (active && row) {
        setFetchedDbMahal(mapDbMahalToVenue(row));
      }
    });
    return () => { active = false; };
  }, [slug]);

  const mahal = useMemo(() => {
    const fromContext = venues.find((m) => m.slug === slug || m.id === slug || m.dbMahalId === slug);
    if (fromContext && fetchedDbMahal && fromContext.slug === fetchedDbMahal.slug) {
      return { ...fetchedDbMahal, ...fromContext };
    }
    return fromContext || fetchedDbMahal || getMahalBySlug(slug);
  }, [venues, fetchedDbMahal, slug]);

  const seatingCap = useMemo(() => normalizeSeatingDiningCapacity(mahal), [mahal]);
  const hasSeating = hasAnySeatingCapacity(seatingCap);
  const hasDining = hasAnyDiningCapacity(seatingCap);
  const hasConfiguredCap = hasAnyConfiguredCapacity(seatingCap);
  const displayCapacityLabel = formatConfiguredGuestCapacity(seatingCap) || mahal.capacity || '';

  // Dynamic SEO title, meta description & EventVenue JSON-LD for each Mahal page
  useEffect(() => {
    if (!mahal?.name) return;
    const prevTitle = document.title;
    document.title = `${mahal.name} (${mahal.area || 'Madurai'}) · MaduraiMahals.in`;

    const metaDesc = document.querySelector('meta[name="description"]');
    const prevDesc = metaDesc?.getAttribute('content') || '';
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        `Book ${mahal.name} in ${mahal.area || 'Madurai'}. ${displayCapacityLabel ? `Capacity: ${displayCapacityLabel}. ` : ''}Starting from ${mahal.price || '₹50,000'}. View floor layout, dining capacity & direct quotes.`
      );
    }

    const scriptId = 'mahal-eventvenue-jsonld';
    let jsonLdEl = document.getElementById(scriptId);
    if (!jsonLdEl) {
      jsonLdEl = document.createElement('script');
      jsonLdEl.id = scriptId;
      jsonLdEl.type = 'application/ld+json';
      document.head.appendChild(jsonLdEl);
    }
    jsonLdEl.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'EventVenue',
      name: mahal.name,
      description: mahal.about?.en || `${mahal.name} wedding hall in ${mahal.area || 'Madurai'}.`,
      image: mahal.image,
      url: `${window.location.origin}/mahal/${mahal.slug}`,
      address: {
        '@type': 'PostalAddress',
        streetAddress: mahal.locationDetails?.address || mahal.area || 'Madurai',
        addressLocality: mahal.city || 'Madurai',
        addressRegion: 'Tamil Nadu',
        addressCountry: 'IN',
      },
      ...(seatingCap.totalGuestCapacity || mahal.capacityNum
        ? { maximumAttendeeCapacity: seatingCap.totalGuestCapacity || mahal.capacityNum }
        : {}),
    });

    return () => {
      document.title = prevTitle;
      if (metaDesc && prevDesc) metaDesc.setAttribute('content', prevDesc);
      const existing = document.getElementById(scriptId);
      if (existing) existing.remove();
    };
  }, [mahal, displayCapacityLabel, seatingCap.totalGuestCapacity]);

  // Published Visual Layout (read-only for customers)
  const [publishedLayout, setPublishedLayout] = useState(null);
  const [layoutZoom, setLayoutZoom] = useState(0.75);
  const [customerLayoutZone, setCustomerLayoutZone] = useState('hall'); // 'hall' | 'dining'
  const [customerLayoutFullscreen, setCustomerLayoutFullscreen] = useState(false);

  useEffect(() => {
    let active = true;
    setPublishedLayout(null);
    const targetMahalId = mahal?.dbMahalId || (
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(mahal?.id || '') ? mahal.id : null
    );

    async function loadPublished() {
      if (targetMahalId) {
        const dbLayout = await fetchPublishedMahalLayout(targetMahalId);
        if (active && dbLayout && dbLayout.status === 'published') {
          const els = sanitizeLayoutElements(dbLayout.layout_data?.elements);
          setPublishedLayout({
            elements: els,
            canvasWidth: dbLayout.canvas_width || DEFAULT_CANVAS_WIDTH,
            canvasHeight: dbLayout.canvas_height || DEFAULT_CANVAS_HEIGHT,
            capacities: calculateLayoutCapacities(els),
          });
          return;
        }
      }

      // Check localStorage fallback ONLY if status === 'published'
      try {
        const key = `madurai_mahals_layout_${targetMahalId || mahal?.slug || mahal?.id}`;
        const cached = localStorage.getItem(key);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (active && parsed?.status === 'published') {
            const els = sanitizeLayoutElements(parsed.elements);
            setPublishedLayout({
              elements: els,
              canvasWidth: DEFAULT_CANVAS_WIDTH,
              canvasHeight: DEFAULT_CANVAS_HEIGHT,
              capacities: calculateLayoutCapacities(els),
            });
          }
        }
      } catch {
        // Ignore parse errors
      }
    }

    loadPublished();
    return () => { active = false; };
  }, [mahal?.dbMahalId, mahal?.id, mahal?.slug]);

  // States
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [galleryInitialIdx, setGalleryInitialIdx] = useState(0);
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);

  // Booking Form State
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedEventType, setSelectedEventType] = useState('Wedding');
  const [selectedGuests, setSelectedGuests] = useState(500);

  // Scroll observer refs
  const heroRef = useRef(null);
  const reviewCardsRef = useRef([]);

  // Photos array
  const galleryPhotos = mahal.gallery || [
    { url: mahal.image, title: mahal.name, category: 'Main' }
  ];

  // Sticky Bar Scroll Listener
  useEffect(() => {
    const handleScroll = () => {
      if (heroRef.current) {
        const heroBottom = heroRef.current.getBoundingClientRect().bottom;
        setShowStickyBar(heroBottom < 100);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Review cards reveal animation via IntersectionObserver
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    reviewCardsRef.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [mahal]);

  // Open full screen gallery
  const handleOpenGallery = (idx = 0) => {
    setGalleryInitialIdx(idx);
    setIsGalleryOpen(true);
  };

  // Open booking modal
  const handleOpenInquiry = () => {
    setIsInquiryOpen(true);
  };

  // Handle navigate to another mahal
  const handleNavigateMahal = useCallback((targetSlug) => {
    window.history.pushState({}, '', `/mahal/${targetSlug}`);
    window.dispatchEvent(new Event('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Handle breadcrumb click
  const handleNavigatePath = useCallback((path) => {
    window.history.pushState({}, '', path);
    window.dispatchEvent(new Event('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Similar Mahals (exclude current)
  const similarMahals = ALL_MAHALS.filter((m) => m.id !== mahal.id).slice(0, 4);

  // Icon mapping helper for amenities
  const getAmenityInfo = (key) => {
    const map = {
      ac: { labelEn: 'AC Available', labelTa: 'ஏசி வசதி', icon: 'fa-snowflake' },
      non_ac: { labelEn: 'Non-AC Hall', labelTa: 'ஏசி இல்லா ஹால்', icon: 'fa-wind' },
      catering: { labelEn: 'In-House Catering Available', labelTa: 'உள் கேட்டரிங் வசதி', icon: 'fa-utensils' },
      outside_catering: { labelEn: 'Outside Catering Allowed', labelTa: 'வெளி கேட்டரிங் அனுமதி', icon: 'fa-user-chef' },
      decor: { labelEn: 'In-House Decoration Available', labelTa: 'உள் அலங்காரம் வசதி', icon: 'fa-paint-brush' },
      outside_decor: { labelEn: 'Outside Decoration Allowed', labelTa: 'வெளி அலங்காரம் அனுமதி', icon: 'fa-sparkles' },
      parking: { labelEn: 'Parking Available', labelTa: 'வாகன நிறுத்துமிடம்', icon: 'fa-car' },
      dining: { labelEn: 'Dining Area', labelTa: 'உணவுக்கூடம்', icon: 'fa-concierge-bell' },
      outdoor: { labelEn: 'Outdoor Space / Lawn', labelTa: 'திறந்தவெளி புல்வெளி', icon: 'fa-tree' },
      rooms: { labelEn: 'Guest Rooms Available', labelTa: 'தங்கும் அறைகள்', icon: 'fa-bed' },
      stage: { labelEn: 'Wedding Stage', labelTa: 'மணமேடை', icon: 'fa-archway' },
      generator: { labelEn: 'Generator Backup', labelTa: 'ஜெனரேட்டர் பேக்கப்', icon: 'fa-bolt' },
      power_backup: { labelEn: 'Power Backup', labelTa: 'மின்சார பேக்கப்', icon: 'fa-plug' },
      veg_food: { labelEn: 'Vegetarian Food', labelTa: 'சைவ உணவு', icon: 'fa-leaf' },
      washrooms: { labelEn: 'Washrooms', labelTa: 'கழிப்பறை வசதி', icon: 'fa-restroom' },
      changing_room: { labelEn: 'Changing Room', labelTa: 'ஆடை மாற்றும் அறை', icon: 'fa-user-tie' },
      wheelchair: { labelEn: 'Wheelchair Access', labelTa: 'சக்கர நாற்காலி பாதை', icon: 'fa-wheelchair' },
    };
    return map[key] || { labelEn: key, labelTa: key, icon: 'fa-check-circle' };
  };

  return (
    <div className="mahal-details-wrapper">
      {/* 18. STICKY BOOKING BAR */}
      <div className={`sticky-booking-bar ${showStickyBar ? 'visible' : ''}`}>
        <div className="sticky-bar-container">
          <div className="sticky-mahal-info">
            <h4 className="sticky-mahal-name">{mahal.name}</h4>
            <div className="sticky-mahal-meta">
              <span className="sticky-location">
                <i className="fas fa-map-marker-alt" /> {mahal.area}
              </span>
              <span className="sticky-rating">
                <i className="fas fa-star" /> {mahal.rating} ({mahal.reviewCount})
              </span>
            </div>
          </div>

          <div className="sticky-action-group">
            <div className="sticky-price-tag">
              <span className="lbl">{t('details.startingPrice')}</span>
              <span className="amt">{mahal.price}</span>
            </div>
            <button className="btn-sticky-cta" onClick={handleOpenInquiry}>
              <i className="fas fa-calendar-check" /> {t('details.checkAvailability')}
            </button>
          </div>
        </div>
      </div>

      <div className="details-container">
        {/* 1. BREADCRUMB NAVIGATION */}
        <nav className="breadcrumb-nav" aria-label="Breadcrumb">
          <span className="crumb-item" onClick={() => handleNavigatePath('/')}>
            {t('details.breadcrumbHome')}
          </span>
          <span className="crumb-sep">/</span>
          <span className="crumb-item" onClick={() => handleNavigatePath('/explore')}>
            {t('details.breadcrumbExplore')}
          </span>
          <span className="crumb-sep">/</span>
          <span className="crumb-item active">{mahal.name}</span>
        </nav>

        {/* 2. HERO IMAGE GALLERY */}
        <div className="hero-gallery-section" ref={heroRef}>
          <div className="gallery-grid">
            {/* Primary Large Image */}
            <div
              className="gallery-primary-box"
              onClick={() => handleOpenGallery(0)}
            >
              <img
                src={galleryPhotos[0]?.url || mahal.image}
                alt={galleryPhotos[0]?.title || mahal.name}
                className="gallery-img"
              />
              <div className="gallery-img-overlay" />
              <span className="gallery-tag-badge">
                {galleryPhotos[0]?.category || 'Primary View'}
              </span>
            </div>

            {/* Supporting Images Grid */}
            <div className="gallery-support-grid">
              {galleryPhotos.slice(1, 5).map((photo, index) => (
                <div
                  key={photo.url + index}
                  className="gallery-support-box"
                  onClick={() => handleOpenGallery(index + 1)}
                >
                  <img src={photo.url} alt={photo.title || ''} className="gallery-img" />
                  <div className="gallery-img-overlay" />
                  <span className="gallery-subtag">{photo.category}</span>
                </div>
              ))}
            </div>
          </div>

          {/* "View all photos" Button */}
          <button className="btn-view-photos" onClick={() => handleOpenGallery(0)}>
            <i className="fas fa-images" />
            <span>{t('details.viewAllPhotos')} ({galleryPhotos.length})</span>
          </button>
        </div>

        {/* 3. VENUE INFORMATION & 4. VERIFICATION */}
        <div className="venue-header-section">
          <div className="venue-title-row">
            <div>
              <div className="venue-category-pill">{mahal.category}</div>
              <h1 className="venue-title-name">{mahal.name}</h1>
              <div className="venue-submeta-row">
                <span className="meta-item location">
                  <i className="fas fa-map-marker-alt" /> {mahal.area}
                </span>
                <span className="meta-sep">•</span>
                <span className="meta-item rating">
                  <i className="fas fa-star" /> <strong>{mahal.rating}</strong> ({mahal.reviewCount} {t('details.reviewsCountLabel')})
                </span>
                {mahal.isVerified && (
                  <>
                    <span className="meta-sep">•</span>
                    <span className="verified-status-badge">
                      <i className="fas fa-check-circle" /> {t('details.verifiedBadge')}
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="venue-header-price-box">
              <span className="price-label">{t('details.startingPrice')}</span>
              <div className="price-value-row">
                <span className="price-amount">{mahal.price}</span>
                <span className="price-unit">/{lang === 'ta' ? 'நாள் வாடகை' : 'day'}</span>
              </div>
            </div>
          </div>

          {/* 5. VENUE HIGHLIGHTS BAR */}
          <div className="highlights-row">
            {mahal.highlights?.map((hl, i) => (
              <div key={i} className="highlight-chip">
                <i className="fas fa-check" />
                <span>{hl}</span>
              </div>
            )) || (
              <>
                {displayCapacityLabel && (
                  <div className="highlight-chip"><i className="fas fa-users" /> {displayCapacityLabel}</div>
                )}
                <div className="highlight-chip"><i className="fas fa-snowflake" /> AC Available</div>
                <div className="highlight-chip"><i className="fas fa-car" /> Parking Available</div>
                <div className="highlight-chip"><i className="fas fa-utensils" /> Catering Available</div>
              </>
            )}
          </div>
        </div>

        {/* TWO-COLUMN LAYOUT: MAIN CONTENT + STICKY BOOKING PANEL */}
        <div className="details-layout-grid">
          {/* LEFT MAIN CONTENT COLUMN */}
          <div className="main-details-column">
            {/* 6. ABOUT THE MAHAL */}
            <section className="detail-card-section" id="about">
              <h3 className="section-title">
                <i className="fas fa-landmark" /> {t('details.aboutHeading')}
              </h3>
              <p className="about-text-content">
                {mahal.about ? mahal.about[lang] || mahal.about.en : (
                  `${mahal.name} is a premier venue in ${mahal.area}, thoughtfully designed for weddings, receptions, and traditional family celebrations.`
                )}
              </p>
            </section>

            {/* 7. AMENITIES & FACILITIES */}
            <section className="detail-card-section" id="amenities">
              <h3 className="section-title">
                <i className="fas fa-concierge-bell" /> {t('details.amenitiesHeading')}
              </h3>
              <div className="amenities-grid">
                {mahal.amenities?.map((amenityKey) => {
                  const info = getAmenityInfo(amenityKey);
                  return (
                    <div key={amenityKey} className="amenity-item-card">
                      <div className="amenity-icon">
                        <i className={`fas ${info.icon}`} />
                      </div>
                      <span className="amenity-label">
                        {lang === 'ta' ? info.labelTa : info.labelEn}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 8. SEATING & DINING CAPACITY */}
            <section className="detail-card-section" id="capacity">
              <h3 className="section-title">
                <i className="fas fa-users" /> {t('details.capacityHeading')}
              </h3>

              {hasConfiguredCap ? (
                <div className="capacity-sections-stack">
                  {hasSeating && (
                    <div className="capacity-group-block">
                      <div className="capacity-group-heading">
                        <i className="fas fa-chair" />
                        <span>{lang === 'ta' ? 'அமர்வு கொள்ளளவு' : 'Guest Seating Capacity'}</span>
                      </div>
                      <div className="capacity-cards-grid">
                        {seatingCap.totalGuestCapacity && (
                          <div className="capacity-card">
                            <div className="cap-card-header">
                              <i className="fas fa-users" />
                              <span className="cap-label">Total Guest Seating</span>
                            </div>
                            <div className="cap-count-badge">{seatingCap.totalGuestCapacity.toLocaleString()} Guests</div>
                            <p className="cap-desc">Overall venue seating capacity configured by the owner.</p>
                          </div>
                        )}
                        {seatingCap.weddingSeatingCapacity && (
                          <div className="capacity-card">
                            <div className="cap-card-header">
                              <i className="fas fa-ring" />
                              <span className="cap-label">Wedding Seating</span>
                            </div>
                            <div className="cap-count-badge">{seatingCap.weddingSeatingCapacity.toLocaleString()} Guests</div>
                            <p className="cap-desc">Main mandapam seating for wedding ceremonies.</p>
                          </div>
                        )}
                        {seatingCap.receptionSeatingCapacity && (
                          <div className="capacity-card">
                            <div className="cap-card-header">
                              <i className="fas fa-glass-cheers" />
                              <span className="cap-label">Reception Seating</span>
                            </div>
                            <div className="cap-count-badge">{seatingCap.receptionSeatingCapacity.toLocaleString()} Guests</div>
                            <p className="cap-desc">Hall seating arrangement for reception events.</p>
                          </div>
                        )}
                        {seatingCap.otherEventSeatingCapacity && (
                          <div className="capacity-card">
                            <div className="cap-card-header">
                              <i className="fas fa-calendar-alt" />
                              <span className="cap-label">Other Events Seating</span>
                            </div>
                            <div className="cap-count-badge">{seatingCap.otherEventSeatingCapacity.toLocaleString()} Guests</div>
                            <p className="cap-desc">Engagement, family functions, and cultural gatherings.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {hasDining && (
                    <div className="capacity-group-block">
                      <div className="capacity-group-heading">
                        <i className="fas fa-utensils" />
                        <span>{lang === 'ta' ? 'உணவுக்கூட கொள்ளளவு' : 'Dining Capacity & Arrangements'}</span>
                      </div>
                      <div className="capacity-cards-grid">
                        {seatingCap.diningCapacityPerBatch && (
                          <div className="capacity-card">
                            <div className="cap-card-header">
                              <i className="fas fa-utensils" />
                              <span className="cap-label">Dining Capacity (Per Batch)</span>
                            </div>
                            <div className="cap-count-badge">{seatingCap.diningCapacityPerBatch.toLocaleString()} Guests</div>
                            <p className="cap-desc">Simultaneous dining hall seating per batch.</p>
                          </div>
                        )}
                        {seatingCap.diningTablesCount && (
                          <div className="capacity-card">
                            <div className="cap-card-header">
                              <i className="fas fa-border-all" />
                              <span className="cap-label">Dining Tables</span>
                            </div>
                            <div className="cap-count-badge">{seatingCap.diningTablesCount.toLocaleString()} Tables</div>
                            <p className="cap-desc">Total dining tables available in the dining hall.</p>
                          </div>
                        )}
                        {seatingCap.seatsPerTable && (
                          <div className="capacity-card">
                            <div className="cap-card-header">
                              <i className="fas fa-chair" />
                              <span className="cap-label">Seats Per Table</span>
                            </div>
                            <div className="cap-count-badge">{seatingCap.seatsPerTable.toLocaleString()} Seats</div>
                            <p className="cap-desc">Seating capacity at each dining table.</p>
                          </div>
                        )}
                        {seatingCap.diningBatchesCount && (
                          <div className="capacity-card">
                            <div className="cap-card-header">
                              <i className="fas fa-layer-group" />
                              <span className="cap-label">Dining Batches</span>
                            </div>
                            <div className="cap-count-badge">{seatingCap.diningBatchesCount.toLocaleString()} Batches</div>
                            <p className="cap-desc">Typical dining service batches supported per event.</p>
                          </div>
                        )}
                      </div>

                      {seatingCap.additionalDiningArrangements && (
                        <div className="capacity-arrangement-note">
                          <i className="fas fa-info-circle" />
                          <div>
                            <strong>Additional Dining Arrangements:</strong>{' '}
                            <span>{seatingCap.additionalDiningArrangements}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : Array.isArray(mahal.capacityBreakdown) && mahal.capacityBreakdown.length > 0 ? (
                <div className="capacity-cards-grid">
                  {mahal.capacityBreakdown.map((cap, i) => (
                    <div key={i} className="capacity-card">
                      <div className="cap-card-header">
                        <i className="fas fa-building" />
                        <span className="cap-label">{cap.label}</span>
                      </div>
                      <div className="cap-count-badge">{cap.capacity}</div>
                      <p className="cap-desc">{cap.desc}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="spec-note-text">
                  <i className="fas fa-info-circle" /> Seating and dining capacity details have not been published by this venue yet. Please contact the venue manager for exact hall and dining capacities.
                </p>
              )}
            </section>

            {/* 8B. VISUAL VENUE LAYOUT PREVIEW (READ-ONLY) */}
            <section
              className={`detail-card-section ${customerLayoutFullscreen ? 'layout-fullscreen-customer' : ''}`}
              id="venue-layout"
            >
              <div className="customer-layout-header-row">
                <h3 className="section-title" style={{ marginBottom: 0 }}>
                  <i className="fas fa-drafting-compass" /> {lang === 'ta' ? 'அரங்க அமைப்பு வரைபடம்' : 'Venue Floor Layout Preview'}
                </h3>

                {publishedLayout && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <div className="layout-zoom-controls">
                      <button
                        type="button"
                        title="Zoom Out"
                        onClick={() => setLayoutZoom((z) => Math.max(0.45, Number((z - 0.1).toFixed(2))))}
                      >
                        <i className="fas fa-minus" />
                      </button>
                      <span>{Math.round(layoutZoom * 100)}%</span>
                      <button
                        type="button"
                        title="Zoom In"
                        onClick={() => setLayoutZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(2))))}
                      >
                        <i className="fas fa-plus" />
                      </button>
                      <button
                        type="button"
                        title="Reset Zoom"
                        onClick={() => setLayoutZoom(0.75)}
                      >
                        <i className="fas fa-compress-arrows-alt" />
                      </button>
                    </div>

                    <button
                      type="button"
                      className="btn-layout-tool"
                      onClick={() => setCustomerLayoutFullscreen((fs) => !fs)}
                    >
                      <i className={`fas ${customerLayoutFullscreen ? 'fa-compress' : 'fa-expand'}`} />
                      <span>{customerLayoutFullscreen ? 'Exit Full Screen' : 'Full Screen'}</span>
                    </button>
                  </div>
                )}
              </div>

              {publishedLayout ? (
                <>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
                    <div className="layout-zone-tabs">
                      <button
                        type="button"
                        className={`layout-zone-tab ${customerLayoutZone === 'hall' ? 'active' : ''}`}
                        onClick={() => setCustomerLayoutZone('hall')}
                      >
                        <i className="fas fa-chair" />
                        <span>Main Hall (Stage &amp; Guest Seating)</span>
                      </button>
                      <button
                        type="button"
                        className={`layout-zone-tab ${customerLayoutZone === 'dining' ? 'active' : ''}`}
                        onClick={() => setCustomerLayoutZone('dining')}
                      >
                        <i className="fas fa-utensils" />
                        <span>Dining Area (Separate)</span>
                      </button>
                    </div>

                    <div className="layout-metrics-strip">
                      <div className="layout-metric-pill">
                        <i className="fas fa-chair" />
                        <div>
                          <span className="lbl">Layout Guest Seating</span>
                          <strong>{publishedLayout.capacities.guestCapacity.toLocaleString()} Guests</strong>
                        </div>
                      </div>
                      <div className="layout-metric-pill">
                        <i className="fas fa-utensils" />
                        <div>
                          <span className="lbl">Layout Dining Capacity</span>
                          <strong>{publishedLayout.capacities.diningCapacity.toLocaleString()} Seats</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  <MahalLayoutCanvas
                    elements={
                      customerLayoutZone === 'dining'
                        ? publishedLayout.elements.filter((el) => el.type === 'dining_group')
                        : publishedLayout.elements.filter((el) => el.type === 'stage' || el.type === 'seating_block')
                    }
                    canvasWidth={publishedLayout.canvasWidth}
                    canvasHeight={publishedLayout.canvasHeight}
                    zoom={layoutZoom}
                    readOnly={true}
                    emptyMessage={
                      customerLayoutZone === 'dining'
                        ? 'No separate dining area layout has been added for this mahal.'
                        : 'No stage or guest seating layout has been added for this mahal.'
                    }
                  />

                  <div className="customer-layout-legend">
                    <span className="legend-item">
                      <span className="legend-swatch stage" /> Mahal Stage
                    </span>
                    <span className="legend-item">
                      <span className="legend-swatch seating" /> Guest Seating Area
                    </span>
                    <span className="legend-item">
                      <span className="legend-swatch dining" /> Dining Area
                    </span>
                  </div>
                </>
              ) : (
                <div className="layout-unavailable-box">
                  <i className="fas fa-drafting-compass" />
                  <h4 style={{ margin: '0 0 4px', color: '#1E293B', fontSize: '0.96rem' }}>
                    Visual Venue Layout Not Published Yet
                  </h4>
                  <p style={{ margin: 0, fontSize: '0.84rem' }}>
                    The venue owner has not published a visual stage, seating, and dining layout for this mahal yet.
                  </p>
                </div>
              )}
            </section>

            {/* 9. EVENT TYPES */}
            <section className="detail-card-section" id="event-types">
              <h3 className="section-title">
                <i className="fas fa-glass-cheers" /> {t('details.eventTypesHeading')}
              </h3>
              <div className="event-tags-row">
                {mahal.eventTypes?.map((evt) => (
                  <div key={evt} className="event-tag-pill">
                    <i className="fas fa-star" /> {evt}
                  </div>
                )) || (
                  <>
                    <span className="event-tag-pill">Wedding</span>
                    <span className="event-tag-pill">Reception</span>
                    <span className="event-tag-pill">Engagement</span>
                    <span className="event-tag-pill">Family Function</span>
                  </>
                )}
              </div>
            </section>

            {/* 10. CATERING INFORMATION */}
            <section className="detail-card-section" id="catering">
              <h3 className="section-title">
                <i className="fas fa-utensils" /> {t('details.cateringHeading')}
              </h3>
              {mahal.cateringDetails ? (
                <div className="info-spec-grid">
                  <div className="spec-item">
                    <span className="spec-lbl">{t('details.cateringAvailable')}</span>
                    <span className="spec-val">
                      {mahal.cateringDetails.available ? (
                        <span className="badge-positive">✓ Yes</span>
                      ) : (
                        <span className="badge-neutral">No (Outside Only)</span>
                      )}
                    </span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-lbl">{t('details.outsideCatering')}</span>
                    <span className="spec-val">
                      {mahal.cateringDetails.outsideAllowed ? (
                        <span className="badge-positive">✓ Permitted</span>
                      ) : (
                        <span className="badge-negative">Not Allowed</span>
                      )}
                    </span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-lbl">Food Preference</span>
                    <span className="spec-val">
                      {mahal.cateringDetails.nonVegAllowed ? t('details.vegNonVeg') : t('details.vegOnly')}
                    </span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-lbl">{t('details.pricePerHead')}</span>
                    <span className="spec-val highlight-gold">{mahal.cateringDetails.pricePerPlate}</span>
                  </div>
                  {mahal.cateringDetails.note && (
                    <div className="spec-item full-width">
                      <p className="spec-note-text"><i className="fas fa-info-circle" /> {mahal.cateringDetails.note}</p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="spec-note-text">{t('details.contactForCatering')}</p>
              )}
            </section>

            {/* 11. DECORATION INFORMATION */}
            <section className="detail-card-section" id="decoration">
              <h3 className="section-title">
                <i className="fas fa-paint-brush" /> {t('details.decorHeading')}
              </h3>
              {mahal.decorDetails ? (
                <div className="info-spec-grid">
                  <div className="spec-item">
                    <span className="spec-lbl">{t('details.decorAvailable')}</span>
                    <span className="spec-val">✓ Yes</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-lbl">{t('details.outsideDecor')}</span>
                    <span className="spec-val">
                      {mahal.decorDetails.outsideAllowed ? '✓ Permitted' : 'In-House Only'}
                    </span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-lbl">{t('details.stageDecor')}</span>
                    <span className="spec-val">✓ Available</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-lbl">{t('details.flowerDecor')}</span>
                    <span className="spec-val">✓ Traditional Jasmine & Rose</span>
                  </div>
                  {mahal.decorDetails.note && (
                    <div className="spec-item full-width">
                      <p className="spec-note-text"><i className="fas fa-info-circle" /> {mahal.decorDetails.note}</p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="spec-note-text">Contact venue for decoration guidelines.</p>
              )}
            </section>

            {/* 12. ROOMS & ACCOMMODATION */}
            <section className="detail-card-section" id="rooms">
              <h3 className="section-title">
                <i className="fas fa-bed" /> {t('details.roomsHeading')}
              </h3>
              {mahal.roomsDetails && mahal.roomsDetails.hasRooms ? (
                <div className="info-spec-grid">
                  <div className="spec-item">
                    <span className="spec-lbl">{t('details.roomsCount')}</span>
                    <span className="spec-val highlight-gold">{mahal.roomsDetails.count} AC Rooms</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-lbl">{t('details.bridalSuites')}</span>
                    <span className="spec-val">{mahal.roomsDetails.roomType}</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-lbl">{t('details.checkInTime')}</span>
                    <span className="spec-val">{mahal.roomsDetails.checkIn}</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-lbl">{t('details.checkOutTime')}</span>
                    <span className="spec-val">{mahal.roomsDetails.checkOut}</span>
                  </div>
                  {mahal.roomsDetails.note && (
                    <div className="spec-item full-width">
                      <p className="spec-note-text"><i className="fas fa-info-circle" /> {mahal.roomsDetails.note}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="no-rooms-box">
                  <i className="fas fa-info-circle" />
                  <span>{t('details.noRoomsAvailable')}</span>
                </div>
              )}
            </section>

            {/* 13. VENUE POLICIES */}
            <section className="detail-card-section" id="policies">
              <h3 className="section-title">
                <i className="fas fa-shield-alt" /> {t('details.policiesHeading')}
              </h3>
              {mahal.policies ? (
                <div className="policies-grid">
                  <div className="policy-box">
                    <div className="policy-hdr"><i className="fas fa-coins" /> {t('details.depositPolicy')}</div>
                    <p>{mahal.policies.depositPercent}</p>
                  </div>
                  <div className="policy-box">
                    <div className="policy-hdr"><i className="fas fa-undo" /> {t('details.cancellationPolicy')}</div>
                    <p>{mahal.policies.cancellationPolicy}</p>
                  </div>
                  <div className="policy-box">
                    <div className="policy-hdr"><i className="fas fa-clock" /> {t('details.eventTimings')}</div>
                    <p>{mahal.policies.eventTimings}</p>
                  </div>
                  <div className="policy-box">
                    <div className="policy-hdr"><i className="fas fa-music" /> {t('details.musicPolicy')}</div>
                    <p>{mahal.policies.musicPolicy}</p>
                  </div>
                  <div className="policy-box">
                    <div className="policy-hdr"><i className="fas fa-parking" /> {t('details.parkingRules')}</div>
                    <p>{mahal.policies.parkingRules}</p>
                  </div>
                  <div className="policy-box">
                    <div className="policy-hdr"><i className="fas fa-user-friends" /> {t('details.outsideVendors')}</div>
                    <p>{mahal.policies.outsideVendors}</p>
                  </div>
                </div>
              ) : (
                <p className="spec-note-text">Contact venue management for policy details.</p>
              )}
            </section>

            {/* 14. LOCATION & MAP */}
            <section className="detail-card-section" id="location">
              <h3 className="section-title">
                <i className="fas fa-map-marked-alt" /> {t('details.locationHeading')}
              </h3>
              <div className="location-box-wrapper">
                <div className="location-address-info">
                  <h4 className="loc-name">{mahal.name}</h4>
                  <p className="loc-addr">
                    <i className="fas fa-map-marker-alt" /> {mahal.locationDetails?.address || mahal.area}, Madurai, Tamil Nadu {mahal.locationDetails?.pin || ''}
                  </p>
                  {mahal.locationDetails?.landmark && (
                    <p className="loc-landmark">
                      <strong>{t('details.nearbyLandmark')}:</strong> {mahal.locationDetails.landmark}
                    </p>
                  )}

                  {/* Distance markers */}
                  <div className="distances-list">
                    {mahal.locationDetails?.distances?.map((d, i) => (
                      <div key={i} className="dist-item">
                        <span className="lbl"><i className="fas fa-location-arrow" /> {d.label}</span>
                        <span className="val">{d.dist}</span>
                      </div>
                    ))}
                  </div>

                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(mahal.name + ' ' + mahal.area + ' Madurai')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-directions-link"
                  >
                    <i className="fas fa-directions" /> {t('details.getDirections')}
                  </a>
                </div>

                {/* Map Visual Placeholder / Embed */}
                <div className="map-visual-card">
                  <div className="map-placeholder-bg">
                    <div className="map-pin-pulse">
                      <i className="fas fa-building" />
                    </div>
                    <span className="map-caption-text">{mahal.name}</span>
                    <span className="map-subcaption">{mahal.area}, Madurai</span>
                  </div>
                </div>
              </div>
            </section>

            {/* 19. CUSTOMER REVIEWS */}
            <section className="detail-card-section" id="reviews">
              <h3 className="section-title">
                <i className="fas fa-star" /> {t('details.reviewsHeading')}
              </h3>

              {/* Overall Score Summary */}
              <div className="reviews-summary-card">
                <div className="score-big-column">
                  <span className="big-rating-num">{mahal.rating}</span>
                  <div className="stars-row">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <i key={s} className="fas fa-star" />
                    ))}
                  </div>
                  <span className="based-on-lbl">
                    {t('details.basedOn')} {mahal.reviewCount} {t('details.reviewsCountLabel')}
                  </span>
                </div>

                {/* Rating Breakdown Bars */}
                <div className="rating-bars-column">
                  {[
                    { star: 5, pct: 88 },
                    { star: 4, pct: 10 },
                    { star: 3, pct: 2 },
                    { star: 2, pct: 0 },
                    { star: 1, pct: 0 },
                  ].map((row) => (
                    <div key={row.star} className="rating-bar-line">
                      <span className="star-lbl">{row.star} ★</span>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${row.pct}%` }} />
                      </div>
                      <span className="pct-val">{row.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reviews List */}
              <div className="reviews-list-grid">
                {mahal.reviewsList?.map((rev, index) => (
                  <div
                    key={rev.id || index}
                    ref={(el) => { reviewCardsRef.current[index] = el; }}
                    className="review-item-card"
                  >
                    <div className="review-card-header">
                      <div className="rev-avatar">
                        {rev.name.charAt(0)}
                      </div>
                      <div>
                        <h5 className="rev-author-name">{rev.name}</h5>
                        <span className="rev-date-str">{rev.date}</span>
                      </div>
                      <div className="rev-stars">
                        {'★'.repeat(Math.floor(rev.rating))}
                      </div>
                    </div>

                    {rev.eventType && (
                      <span className="rev-event-tag">
                        <i className="fas fa-check-circle" /> {t('details.verifiedStay')}: {rev.eventType}
                      </span>
                    )}

                    <p className="rev-comment-text">"{rev.comment}"</p>
                  </div>
                )) || (
                  <div className="review-item-card">
                    <p className="rev-comment-text">"Excellent venue for traditional South Indian weddings."</p>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* RIGHT STICKY BOOKING & INFO SIDEBAR (DESKTOP) */}
          <div className="sidebar-booking-column">
            <div className="desktop-sticky-stack">

              {/* CARD 1: PRIMARY BOOKING & PRICING CARD */}
              <div className="desktop-sticky-card">
                <div className="card-top-price-header">
                  <span className="lbl">{t('details.startingPrice')}</span>
                  <div className="amt-row">
                    <span className="amt">{mahal.price}</span>
                    <span className="unit">/{lang === 'ta' ? 'நாள்' : 'day'}</span>
                  </div>
                  <span className="taxes-note">{t('details.taxesNote')}</span>
                </div>

                <div className="card-form-body">
                  {/* Date Selection */}
                  <div className="panel-field">
                    <label>{t('details.eventDateLabel')}</label>
                    <DatePickerSelect
                      value={selectedDate}
                      onChange={(d) => setSelectedDate(d)}
                      placeholder={t('details.selectDatePlaceholder')}
                    />
                  </div>

                  {/* Event Type */}
                  <div className="panel-field">
                    <label>{t('details.eventTypeLabel')}</label>
                    <select
                      className="panel-select"
                      value={selectedEventType}
                      onChange={(e) => setSelectedEventType(e.target.value)}
                    >
                      {mahal.eventTypes?.map((evt) => (
                        <option key={evt} value={evt}>{evt}</option>
                      )) || (
                        <>
                          <option value="Wedding">Wedding</option>
                          <option value="Reception">Reception</option>
                          <option value="Engagement">Engagement</option>
                        </>
                      )}
                    </select>
                  </div>

                  {/* Guest Count */}
                  <div className="panel-field">
                    <label>{t('details.guestCountLabel')}: <strong>{selectedGuests} Guests</strong></label>
                    <input
                      type="range"
                      min="100"
                      max={mahal.capacityNum || 2000}
                      step="50"
                      value={selectedGuests}
                      onChange={(e) => setSelectedGuests(Number(e.target.value))}
                      className="panel-slider"
                    />
                  </div>

                  {/* Pricing Summary Breakdown */}
                  <div className="pricing-summary-card">
                    <span className="breakdown-title">{t('details.priceBreakdownTitle')}</span>
                    <div className="breakdown-row">
                      <span>{t('details.hallRentalFee')}</span>
                      <strong>{mahal.price}</strong>
                    </div>
                    <div className="breakdown-row">
                      <span>Cleaning & Power</span>
                      <span>Included</span>
                    </div>
                  </div>

                  {/* Action CTAs */}
                  <button className="btn-primary-book" onClick={handleOpenInquiry}>
                    <i className="fas fa-calendar-check" /> {t('details.checkAvailability')}
                  </button>

                  <button className="btn-secondary-contact" onClick={handleOpenInquiry}>
                    <i className="fas fa-envelope" /> {t('details.contactVenue')}
                  </button>

                  <div className="panel-trust-note">
                    <i className="fas fa-shield-check" />
                    <span>Direct venue communication • Best rate guaranteed</span>
                  </div>
                </div>
              </div>

              {/* CARD 2: VENUE SPECS DIGEST WIDGET */}
              <div className="sidebar-widget-card specs-widget">
                <h4 className="widget-title">
                  <i className="fas fa-list-check" /> {lang === 'ta' ? 'மஹால் சுருக்கம்' : 'Venue Specs Digest'}
                </h4>
                <div className="widget-specs-list">
                  <div className="spec-row">
                    <span className="spec-icon"><i className="fas fa-users" /></span>
                    <span className="spec-name">{lang === 'ta' ? 'மண்டபம் கொள்ளளவு' : 'Hall Seating'}</span>
                    <strong className="spec-value">{mahal.capacity}</strong>
                  </div>
                  <div className="spec-row">
                    <span className="spec-icon"><i className="fas fa-utensils" /></span>
                    <span className="spec-name">{lang === 'ta' ? 'உணவுக்கூடம்' : 'Dining Capacity'}</span>
                    <strong className="spec-value">{mahal.diningCapacity || '400 Seats'}</strong>
                  </div>
                  <div className="spec-row">
                    <span className="spec-icon"><i className="fas fa-bed" /></span>
                    <span className="spec-name">{lang === 'ta' ? 'தங்கும் அறைகள்' : 'AC Guest Rooms'}</span>
                    <strong className="spec-value">{mahal.roomsDetails?.count ? `${mahal.roomsDetails.count} Rooms` : 'Available'}</strong>
                  </div>
                  <div className="spec-row">
                    <span className="spec-icon"><i className="fas fa-car" /></span>
                    <span className="spec-name">{lang === 'ta' ? 'வாகன நிறுத்துமிடம்' : 'Car Parking'}</span>
                    <strong className="spec-value">{mahal.parkingCapacity || '150 Cars'}</strong>
                  </div>
                  <div className="spec-row">
                    <span className="spec-icon"><i className="fas fa-bolt" /></span>
                    <span className="spec-name">{lang === 'ta' ? 'மின்சார வசதி' : 'Power Backup'}</span>
                    <strong className="spec-value">100% Generator</strong>
                  </div>
                </div>
              </div>

              {/* CARD 3: HALL MANAGER ASSISTANCE & CALLBACK */}
              <div className="sidebar-widget-card manager-widget">
                <div className="manager-header">
                  <div className="manager-avatar">
                    <i className="fas fa-user-tie" />
                  </div>
                  <div className="manager-info">
                    <h5 className="manager-name">{lang === 'ta' ? 'மஹால் மேலாளர் தொடர்பு' : 'Hall Manager Desk'}</h5>
                    <span className="manager-status">
                      <span className="online-dot" /> {lang === 'ta' ? 'நேரடி தொடர்பு' : 'Instant Support (<15 mins)'}
                    </span>
                  </div>
                </div>
                <p className="manager-desc">
                  {lang === 'ta'
                    ? 'சுப முகூர்த்த தேதிகள் மற்றும் சிறப்பு தள்ளுபடி பெற நேரடியாகத் தொடர்பு கொள்ளவும்.'
                    : 'Need help checking Muhurtham dates or customizing food packages?'}
                </p>
                <div className="manager-actions">
                  <button className="btn-widget-whatsapp" onClick={handleOpenInquiry}>
                    <i className="fab fa-whatsapp" /> {lang === 'ta' ? 'வாட்ஸ்அப்' : 'WhatsApp'}
                  </button>
                  <button className="btn-widget-call" onClick={handleOpenInquiry}>
                    <i className="fas fa-phone-alt" /> {lang === 'ta' ? 'அழைக்கவும்' : 'Call Manager'}
                  </button>
                </div>
              </div>

              {/* CARD 4: MADURAI MAHALS VERIFICATION SHIELD */}
              <div className="sidebar-widget-card trust-shield-widget">
                <div className="shield-header">
                  <i className="fas fa-shield-alt" />
                  <div>
                    <h5>{lang === 'ta' ? 'மதுரை மஹால்ஸ் தர உத்தரவாதம்' : '100% Verified Venue'}</h5>
                    <span>{lang === 'ta' ? 'நேரடி மஹால் பதிவு' : 'Audit Guarantee'}</span>
                  </div>
                </div>
                <ul className="shield-checklist">
                  <li><i className="fas fa-check-circle" /> {lang === 'ta' ? 'நேரடி ஆய்வு செய்யப்பட்ட மஹால்' : 'On-Site Quality Hand-Inspected'}</li>
                  <li><i className="fas fa-check-circle" /> {lang === 'ta' ? 'மறைமுக கட்டணம் எதுவுமில்லை' : 'Zero Hidden Fees / Direct Tariff Lock'}</li>
                  <li><i className="fas fa-check-circle" /> {lang === 'ta' ? 'உடனடி ரசீது & தேதி உறுதி' : 'Official Muhurtham Date Slip'}</li>
                </ul>
              </div>

            </div>
          </div>
        </div>

        {/* 21. SIMILAR MAHALS */}
        <section className="similar-mahals-section" id="similar">
          <div className="similar-header">
            <h3 className="section-title">{t('details.similarHeading')}</h3>
          </div>

          <div className="similar-grid">
            {similarMahals.map((item) => (
              <div
                key={item.id}
                className="similar-card"
                onClick={() => handleNavigateMahal(item.slug)}
              >
                <div className="sim-img-box">
                  <img src={item.image} alt={item.name} />
                  <span className="sim-badge">{item.category}</span>
                </div>
                <div className="sim-body">
                  <div className="sim-top-row">
                    <span className="sim-rating"><i className="fas fa-star" /> {item.rating}</span>
                    <span className="sim-area">{item.area}</span>
                  </div>
                  <h4 className="sim-name">{item.name}</h4>
                  <div className="sim-bottom-row">
                    <span className="sim-price">
                      {lang === 'ta' ? 'முதல்' : 'From'} <strong>{item.price}</strong>
                    </span>
                    <button className="sim-link-btn">
                      {t('explore.viewDetails')} <i className="fas fa-arrow-right" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 22. FINAL CTA */}
        <section className="final-booking-cta-section">
          <div className="final-cta-inner">
            <h3 className="final-cta-title">{t('details.finalCtaTitle')}</h3>
            <p className="final-cta-sub">
              {t('details.finalCtaSub')} <strong>{mahal.name}</strong>.
            </p>
            <div className="final-cta-buttons">
              <button className="btn-primary-book large" onClick={handleOpenInquiry}>
                <i className="fas fa-calendar-check" /> {t('details.checkAvailability')}
              </button>
              <button className="btn-secondary-contact large" onClick={handleOpenInquiry}>
                <i className="fas fa-phone-alt" /> {t('details.contactVenue')}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* FULLSCREEN LIGHTBOX MODAL */}
      <ImageGalleryModal
        isOpen={isGalleryOpen}
        images={galleryPhotos}
        initialIndex={galleryInitialIdx}
        onClose={() => setIsGalleryOpen(false)}
      />

      {/* EVENT CONFIGURATOR & CHECK AVAILABILITY WIZARD MODAL */}
      <EventConfiguratorModal
        isOpen={isInquiryOpen}
        mahal={mahal}
        initialDate={selectedDate}
        initialEventType={selectedEventType}
        initialGuests={selectedGuests}
        onClose={() => setIsInquiryOpen(false)}
      />
    </div>
  );
}
