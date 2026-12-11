import { useState, useEffect, useRef, useMemo } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useVenue } from '../context/VenueContext';
import { ALL_MAHALS, POPULAR_LOCATIONS } from '../data/mahals';
import SearchSelect from './SearchSelect';
import DatePickerSelect from './DatePickerSelect';
import { isSubhaMuhurthamDate } from '../data/muhurthamDates';
import './ExplorePage.css';

const LOCATIONS = [
  'All Areas',
  'Anna Nagar',
  'KK Nagar',
  'Thirunagar',
  'Tallakulam',
  'Mattuthavani',
  'Bypass Road',
  'Goripalayam',
  'Villapuram',
  'Arapalayam',
];

const PURPOSE_OPTIONS = [
  { val: 'any', labelEn: 'Any Purpose', labelTa: 'அனைத்து நிகழ்வுகள்' },
  { val: 'wedding', labelEn: 'Wedding', labelTa: 'திருமணம்' },
  { val: 'reception', labelEn: 'Reception', labelTa: 'வரவேற்பு' },
  { val: 'engagement', labelEn: 'Engagement', labelTa: 'நிச்சயதார்த்தம்' },
  { val: 'birthday', labelEn: 'Birthday Party', labelTa: 'பிறந்தநாள் விழா' },
  { val: 'family', labelEn: 'Family Function', labelTa: 'குடும்ப விழா' },
  { val: 'conference', labelEn: 'Conference', labelTa: 'மாநாடு' },
  { val: 'meeting', labelEn: 'Business Meeting', labelTa: 'வணிக சந்திப்பு' },
  { val: 'corporate', labelEn: 'Corporate Event', labelTa: 'நிறுவன நிகழ்ச்சி' },
  { val: 'seminar', labelEn: 'Seminar / Workshop', labelTa: 'கருத்தரங்கு' },
  { val: 'baby_shower', labelEn: 'Baby Shower', labelTa: 'வளைகாப்பு' },
  { val: 'cultural', labelEn: 'Cultural Event', labelTa: 'கலாச்சார நிகழ்வு' },
  { val: 'other', labelEn: 'Other Event', labelTa: 'மற்ற நிகழ்வுகள்' },
];

const AMENITY_OPTIONS = [
  { id: 'ac', labelEn: 'AC Available', labelTa: 'குளிரூட்டப்பட்ட அரங்கு (AC)' },
  { id: 'non_ac', labelEn: 'Non-AC', labelTa: 'சாதாரண அரங்கு (Non-AC)' },
  { id: 'catering', labelEn: 'Catering Available', labelTa: 'உணவு உபசரிப்பு வசதி' },
  { id: 'outside_catering', labelEn: 'Outside Catering Allowed', labelTa: 'வெளியே சமையல் செய்ய அனுமதி' },
  { id: 'decor', labelEn: 'Decoration Available', labelTa: 'அலங்கார வசதி' },
  { id: 'outside_decor', labelEn: 'Outside Decoration Allowed', labelTa: 'வெளியே அலங்காரம் செய்ய அனுமதி' },
  { id: 'parking', labelEn: 'Parking Available', labelTa: 'வாகன நிறுத்துமிடம்' },
  { id: 'dining', labelEn: 'Dining Area', labelTa: 'உணவருந்தும் இடம்' },
  { id: 'outdoor', labelEn: 'Outdoor Space', labelTa: 'வெளிப்புற இடம்' },
  { id: 'rooms', labelEn: 'Rooms Available', labelTa: 'தங்கும் அறைகள்' },
  { id: 'stage', labelEn: 'Wedding Stage', labelTa: 'திருமண மேடை' },
  { id: 'veg_food', labelEn: 'Vegetarian Food', labelTa: 'சைவ உணவு மட்டும்' },
  { id: 'generator', labelEn: 'Power Backup', labelTa: 'மின்சார வசதி' },
];

export default function ExplorePage({ initialLocationSlug = 'all' }) {
  const { lang, t } = useLanguage();
  const { venues, mahalsLoading, mahalsError, isMahalAvailableForDates, toggleSaveMahal, isMahalSaved } = useVenue();

  // Search & Filter State
  const [searchLocation, setSearchLocation] = useState('All Areas');
  const [searchCapacity, setSearchCapacity] = useState('any');
  const [searchBudget, setSearchBudget] = useState('any');
  const [searchPurpose, setSearchPurpose] = useState('any');
  const [searchDate, setSearchDate] = useState('');

  const [activeAreaSlug, setActiveAreaSlug] = useState(initialLocationSlug);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [minRating, setMinRating] = useState('any');
  const [sortBy, setSortBy] = useState('recommended');

  // UI Control States
  const [openDropdown, setOpenDropdown] = useState(null); // 'location' | 'capacity' | 'budget' | 'purpose' | 'date' | 'sort'
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [showMobileBottomSheet, setShowMobileBottomSheet] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [visibleCount, setVisibleCount] = useState(9);

  const searchWidgetRef = useRef(null);

  // Synchronize state from URL query parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const locParam = params.get('location');
    const capParam = params.get('capacity');
    const budgetParam = params.get('budget');
    const purposeParam = params.get('purpose');
    const dateParam = params.get('date');

    if (locParam) {
      setSearchLocation(locParam);
      const found = POPULAR_LOCATIONS.find(loc => loc.label.toLowerCase() === locParam.toLowerCase());
      setActiveAreaSlug(found ? found.slug : 'all');
    } else if (initialLocationSlug && initialLocationSlug !== 'all') {
      const found = POPULAR_LOCATIONS.find(loc => loc.slug === initialLocationSlug);
      if (found) {
        setSearchLocation(found.label);
        setActiveAreaSlug(found.slug);
      }
    } else {
      setActiveAreaSlug('all');
    }

    if (capParam) setSearchCapacity(capParam);
    if (budgetParam) setSearchBudget(budgetParam);
    if (purposeParam) setSearchPurpose(purposeParam);
    if (dateParam) setSearchDate(dateParam);
  }, [initialLocationSlug]);

  // Outside click & ESC key listener for custom dropdowns
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchWidgetRef.current && !searchWidgetRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleAreaPillClick = (slug, label) => {
    setActiveAreaSlug(slug);
    setSearchLocation(label === 'All Areas' ? 'All Areas' : label);
    setVisibleCount(9);

    const newPath = slug === 'all' ? '/explore' : `/explore/${slug}`;
    if (window.location.pathname !== newPath) {
      window.history.pushState({}, '', newPath);
    }
    triggerLoading();
  };

  const triggerLoading = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 280);
  };

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    setOpenDropdown(null);
    setVisibleCount(9);
    triggerLoading();
  };

  const toggleAmenity = (id) => {
    setSelectedAmenities(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleClearFilters = () => {
    setSearchLocation('All Areas');
    setSearchCapacity('any');
    setSearchBudget('any');
    setSearchPurpose('any');
    setSearchDate('');
    setActiveAreaSlug('all');
    setSelectedAmenities([]);
    setMinRating('any');
    setSortBy('recommended');
    setVisibleCount(9);
    if (window.location.pathname !== '/explore') {
      window.history.pushState({}, '', '/explore');
    }
    triggerLoading();
  };

  // Filter & Sort Logic
  const filteredMahals = useMemo(() => {
    const sourceMahals = venues && venues.length > 0 ? venues : ALL_MAHALS;
    return sourceMahals.filter(mahal => {
      // 1. Location filter
      if (activeAreaSlug !== 'all') {
        const targetArea = POPULAR_LOCATIONS.find(l => l.slug === activeAreaSlug)?.label;
        if (targetArea && !mahal.area.toLowerCase().includes(targetArea.toLowerCase())) {
          return false;
        }
      } else if (searchLocation !== 'All Areas') {
        if (!mahal.area.toLowerCase().includes(searchLocation.toLowerCase())) {
          return false;
        }
      }

      // 2. Capacity filter
      if (searchCapacity !== 'any') {
        if (!mahal.capacityNum) return false;
        const cap = parseInt(searchCapacity, 10);
        if (cap === 100 && mahal.capacityNum > 100) return false;
        if (cap === 200 && mahal.capacityNum > 200) return false;
        if (cap === 500 && mahal.capacityNum > 500) return false;
        if (cap === 1000 && mahal.capacityNum > 1000) return false;
        if (cap === 2000 && mahal.capacityNum < 1000) return false;
      }

      // 3. Budget filter
      if (searchBudget !== 'any') {
        const b = parseInt(searchBudget, 10);
        if (b === 50000 && mahal.priceNum > 50000) return false;
        if (b === 100000 && mahal.priceNum > 100000) return false;
        if (b === 200000 && mahal.priceNum > 200000) return false;
        if (b === 500000 && mahal.priceNum > 500000) return false;
        if (b === 1000000 && mahal.priceNum < 500000) return false;
      }

      // 4. Purpose / Event Type filter
      if (searchPurpose && searchPurpose !== 'any') {
        const p = searchPurpose.toLowerCase();
        const matchesPurpose = mahal.eventTypes?.some(et => {
          const etLower = et.toLowerCase();
          if (p === 'wedding') return etLower.includes('wedding');
          if (p === 'reception') return etLower.includes('reception');
          if (p === 'engagement') return etLower.includes('engagement');
          if (p === 'birthday') return etLower.includes('birthday') || etLower.includes('party');
          if (p === 'family') return etLower.includes('family') || etLower.includes('function');
          if (p === 'conference') return etLower.includes('conference');
          if (p === 'meeting') return etLower.includes('meeting') || etLower.includes('business') || etLower.includes('corporate');
          if (p === 'corporate') return etLower.includes('corporate') || etLower.includes('conference') || etLower.includes('meeting');
          if (p === 'seminar') return etLower.includes('seminar') || etLower.includes('workshop') || etLower.includes('conference');
          if (p === 'baby_shower') return etLower.includes('baby') || etLower.includes('shower') || etLower.includes('family');
          if (p === 'cultural') return etLower.includes('cultural') || etLower.includes('traditional');
          if (p === 'other') return true;
          return etLower.includes(p);
        });
        if (!matchesPurpose) return false;
      }

      // 5. Rating filter
      if (minRating !== 'any') {
        if (mahal.rating < parseFloat(minRating)) return false;
      }

      // 6. Amenities filter
      if (selectedAmenities.length > 0) {
        const hasAll = selectedAmenities.every(a => mahal.amenities?.includes(a));
        if (!hasAll) return false;
      }

      // 7. Date availability filter (exclude mahals with approved bookings / blocks on requested dates)
      if (searchDate) {
        const parts = searchDate.includes(' to ') ? searchDate.split(' to ') : [searchDate, searchDate];
        const reqStart = parts[0]?.trim();
        const reqEnd = (parts[1] || parts[0])?.trim();
        if (reqStart && !isMahalAvailableForDates(mahal, reqStart, reqEnd)) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      if (sortBy === 'price_asc') return (a.priceNum || 0) - (b.priceNum || 0);
      if (sortBy === 'price_desc') return (b.priceNum || 0) - (a.priceNum || 0);
      if (sortBy === 'popular') return (b.capacityNum || 0) - (a.capacityNum || 0);
      return 0; // recommended
    });
  }, [venues, activeAreaSlug, searchLocation, searchCapacity, searchBudget, searchPurpose, searchDate, minRating, selectedAmenities, sortBy, isMahalAvailableForDates]);

  const displayedMahals = filteredMahals.slice(0, visibleCount);
  const activeFiltersCount =
    selectedAmenities.length +
    (minRating !== 'any' ? 1 : 0) +
    (searchCapacity !== 'any' ? 1 : 0) +
    (searchBudget !== 'any' ? 1 : 0) +
    (searchPurpose !== 'any' ? 1 : 0) +
    (searchDate ? 1 : 0) +
    (searchLocation !== 'All Areas' ? 1 : 0);

  // Formatted Field Displays
  const getLocationDisplay = () => {
    if (searchLocation === 'All Areas') return t('explore.filterPillAll');
    return searchLocation;
  };

  const getCapacityDisplay = () => {
    switch (searchCapacity) {
      case '100': return t('hero.search.upto100');
      case '200': return t('hero.search.upto200');
      case '500': return t('hero.search.upto500');
      case '1000': return t('hero.search.upto1000');
      case '2000': return t('hero.search.above1000');
      default: return lang === 'ta' ? 'அனைத்து திறன்' : 'Any Capacity';
    }
  };

  const getBudgetDisplay = () => {
    switch (searchBudget) {
      case '50000': return t('hero.search.under50k');
      case '100000': return t('hero.search.under1L');
      case '200000': return t('hero.search.under2L');
      case '500000': return t('hero.search.under5L');
      case '1000000': return t('hero.search.over5L');
      default: return lang === 'ta' ? 'அனைத்து பட்ஜெட்' : 'Any Budget';
    }
  };

  const getPurposeDisplay = () => {
    const item = PURPOSE_OPTIONS.find(p => p.val === searchPurpose);
    if (!item || item.val === 'any') return lang === 'ta' ? 'அனைத்து நிகழ்வுகள்' : 'Any Purpose';
    return lang === 'ta' ? item.labelTa : item.labelEn;
  };

  const getSortDisplay = () => {
    switch (sortBy) {
      case 'rating': return t('explore.ratingHigh');
      case 'price_asc': return t('explore.priceLow');
      case 'price_desc': return t('explore.priceHigh');
      case 'popular': return t('explore.popular');
      default: return t('explore.recommended');
    }
  };

  const getAmenityLabel = (amenityId) => {
    const item = AMENITY_OPTIONS.find(a => a.id === amenityId);
    if (!item) return amenityId;
    return lang === 'ta' ? item.labelTa : item.labelEn;
  };

  // Active filters summary breadcrumb string
  const activeCriteriaSummary = useMemo(() => {
    const parts = [];
    if (searchPurpose !== 'any') parts.push(getPurposeDisplay());
    if (searchLocation !== 'All Areas') parts.push(searchLocation);
    if (searchCapacity !== 'any') parts.push(getCapacityDisplay());
    if (searchBudget !== 'any') parts.push(getBudgetDisplay());
    if (searchDate) {
      const firstDate = searchDate.includes(' to ') ? searchDate.split(' to ')[0].trim() : searchDate.trim();
      const isMuhurtham = isSubhaMuhurthamDate(firstDate);
      parts.push(isMuhurtham ? `✦ Subha Muhurtham · ${searchDate}` : `Date: ${searchDate}`);
    }
    return parts.join(' · ');
  }, [searchPurpose, searchLocation, searchCapacity, searchBudget, searchDate, lang]);

  return (
    <div className="explore-page-wrapper">
      {/* ── 1. REFINED PAGE HEADER & SEARCH SECTION ── */}
      <section className="explore-header-section">
        <div className="container explore-header-container">
          <div className="explore-title-block">
            <h1 className="explore-main-title">
              {lang === 'ta' ? 'மதுரையில் உள்ள திருமண மஹால்கள்' : 'Explore Marriage Halls in Madurai'}
            </h1>
            <p className="explore-main-desc">
              {lang === 'ta'
                ? 'உங்கள் குடும்ப விழா மற்றும் திருமணத்திற்கான சரிபார்க்கப்பட்ட மஹால்களை ஒப்பீடு செய்து தேர்வு செய்யுங்கள்.'
                : 'Compare verified marriage halls, banquets, and mandapams across Madurai with transparent pricing and direct venue information.'}
            </p>
          </div>

          {/* ── 2. BALANCED PROFESSIONAL SEARCH CONTROLS BAR ── */}
          <div
            ref={searchWidgetRef}
            className={`explore-search-controls ${openDropdown ? 'has-dropdown-open' : ''}`}
          >
            {/* 1. LOCATION */}
            <SearchSelect
              icon="fas fa-map-marker-alt"
              label={t('hero.search.location')}
              displayValue={getLocationDisplay()}
              selectedValue={searchLocation}
              options={LOCATIONS.map(loc => ({
                val: loc,
                label: loc === 'All Areas' ? t('explore.filterPillAll') : loc,
              }))}
              isOpen={openDropdown === 'location'}
              onToggle={(state) => setOpenDropdown(state === false ? null : (prev => prev === 'location' ? null : 'location'))}
              onChange={(loc) => {
                setSearchLocation(loc);
                const matched = POPULAR_LOCATIONS.find(p => p.label === loc);
                setActiveAreaSlug(matched ? matched.slug : 'all');
                triggerLoading();
              }}
              hasActiveDot={searchLocation !== 'All Areas'}
            />

            <div className="explore-search-divider" />

            {/* 2. CAPACITY */}
            <SearchSelect
              icon="fas fa-users"
              label={t('hero.search.capacity')}
              displayValue={getCapacityDisplay()}
              selectedValue={searchCapacity}
              options={[
                { val: 'any', label: lang === 'ta' ? 'அனைத்து திறன்' : 'Any Capacity' },
                { val: '100', label: t('hero.search.upto100') },
                { val: '200', label: t('hero.search.upto200') },
                { val: '500', label: t('hero.search.upto500') },
                { val: '1000', label: t('hero.search.upto1000') },
                { val: '2000', label: t('hero.search.above1000') },
              ]}
              isOpen={openDropdown === 'capacity'}
              onToggle={(state) => setOpenDropdown(state === false ? null : (prev => prev === 'capacity' ? null : 'capacity'))}
              onChange={(val) => {
                setSearchCapacity(val);
                triggerLoading();
              }}
              hasActiveDot={searchCapacity !== 'any'}
            />

            <div className="explore-search-divider" />

            {/* 3. BUDGET */}
            <SearchSelect
              icon="fas fa-wallet"
              label={t('hero.search.budget')}
              displayValue={getBudgetDisplay()}
              selectedValue={searchBudget}
              options={[
                { val: 'any', label: lang === 'ta' ? 'அனைத்து பட்ஜெட்' : 'Any Budget' },
                { val: '50000', label: t('hero.search.under50k') },
                { val: '100000', label: t('hero.search.under1L') },
                { val: '200000', label: t('hero.search.under2L') },
                { val: '500000', label: t('hero.search.under5L') },
                { val: '1000000', label: t('hero.search.over5L') },
              ]}
              isOpen={openDropdown === 'budget'}
              onToggle={(state) => setOpenDropdown(state === false ? null : (prev => prev === 'budget' ? null : 'budget'))}
              onChange={(val) => {
                setSearchBudget(val);
                triggerLoading();
              }}
              hasActiveDot={searchBudget !== 'any'}
            />

            <div className="explore-search-divider" />

            {/* 4. PURPOSE / EVENT TYPE */}
            <SearchSelect
              icon="fas fa-calendar-check"
              label={t('hero.search.purpose') || (lang === 'ta' ? 'நிகழ்வு' : 'Purpose')}
              displayValue={getPurposeDisplay()}
              selectedValue={searchPurpose}
              options={PURPOSE_OPTIONS.map(opt => ({
                val: opt.val,
                label: lang === 'ta' ? opt.labelTa : opt.labelEn,
              }))}
              isOpen={openDropdown === 'purpose'}
              onToggle={(state) => setOpenDropdown(state === false ? null : (prev => prev === 'purpose' ? null : 'purpose'))}
              onChange={(val) => {
                setSearchPurpose(val);
                triggerLoading();
              }}
              hasActiveDot={searchPurpose !== 'any'}
            />

            <div className="explore-search-divider" />

            {/* 5. DATE (CONTAINED OVERLAY) */}
            <DatePickerSelect
              label={t('hero.search.date')}
              value={searchDate}
              onChange={(val) => {
                setSearchDate(val);
                triggerLoading();
              }}
              isOpen={openDropdown === 'date'}
              onToggle={(state) => setOpenDropdown(state === false ? null : (prev => prev === 'date' ? null : 'date'))}
              lang={lang}
            />

            {/* 6. SEARCH BUTTON */}
            <button className="explore-submit-btn" onClick={handleSearchSubmit} aria-label="Search mahals">
              <i className="fas fa-search" />
              <span>{t('hero.search.searchBtn')}</span>
            </button>
          </div>

          {/* ── 3. QUICK LOCATION DISCOVERY BAR ── */}
          <div className="explore-area-filter-row">
            <span className="area-filter-label">
              <i className="fas fa-map-marker-alt" /> {t('explore.popularAreas')}:
            </span>
            <div className="area-pills-list">
              {POPULAR_LOCATIONS.map(loc => {
                const isActive = activeAreaSlug === loc.slug;
                const label = loc.slug === 'all' ? t('explore.filterPillAll') : loc.label;
                return (
                  <button
                    key={loc.slug}
                    className={`area-pill ${isActive ? 'active' : ''}`}
                    onClick={() => handleAreaPillClick(loc.slug, loc.label)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. RESULTS SECTION & TOOLBAR ── */}
      <section className="explore-content-section">
        <div className="container">
          {/* TOOLBAR HEADER */}
          <div className="explore-results-toolbar">
            <div className="results-count-group">
              <div className="results-count-headline">
                <h2 className="results-title-heading">
                  {lang === 'ta' ? 'மதுரையில் உள்ள மஹால்கள்' : 'Mahals in Madurai'}
                </h2>
                <span className="results-count-text">
                  ({filteredMahals.length} {lang === 'ta' ? 'மஹால்கள் உள்ளன' : 'Mahals Found'})
                </span>
              </div>
              {activeCriteriaSummary && (
                <div className="results-criteria-summary">
                  <span className="for-label">{lang === 'ta' ? 'தேடல் விபரம்:' : 'For:'}</span>
                  <span className="criteria-text">{activeCriteriaSummary}</span>
                </div>
              )}
            </div>

            <div className="toolbar-right-actions">
              {/* Filter Panel Toggle */}
              <button
                className={`btn-filter-toggle ${showFilterPanel ? 'active' : ''}`}
                onClick={() => {
                  if (window.innerWidth <= 768) {
                    setShowMobileBottomSheet(true);
                  } else {
                    setShowFilterPanel(prev => !prev);
                  }
                }}
              >
                <i className="fas fa-sliders-h" />
                <span>{lang === 'ta' ? 'கூடுதல் வடிகட்டிகள்' : 'Amenities & Filters'}</span>
                {activeFiltersCount > 0 && (
                  <span className="filter-count-badge">{activeFiltersCount}</span>
                )}
              </button>

              {/* Sort Dropdown */}
              <div className="sort-select-wrapper">
                <button
                  className="sort-trigger-button"
                  onClick={() => setOpenDropdown(prev => prev === 'sort' ? null : 'sort')}
                >
                  <span className="sort-trigger-label">{t('explore.sortBy')}:</span>
                  <span className="sort-trigger-value">{getSortDisplay()}</span>
                  <i className={`fas fa-chevron-down sort-caret-icon ${openDropdown === 'sort' ? 'open' : ''}`} />
                </button>

                {openDropdown === 'sort' && (
                  <div className="sort-options-menu">
                    {[
                      { key: 'recommended', label: t('explore.recommended') },
                      { key: 'rating', label: t('explore.ratingHigh') },
                      { key: 'price_asc', label: t('explore.priceLow') },
                      { key: 'price_desc', label: t('explore.priceHigh') },
                      { key: 'popular', label: t('explore.popular') },
                    ].map(item => (
                      <div
                        key={item.key}
                        className={`sort-option-item ${sortBy === item.key ? 'selected' : ''}`}
                        onClick={() => {
                          setSortBy(item.key);
                          setOpenDropdown(null);
                        }}
                      >
                        <span>{item.label}</span>
                        {sortBy === item.key && <i className="fas fa-check" />}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ACTIVE FILTER CHIPS BAR */}
          {activeFiltersCount > 0 && (
            <div className="active-chips-bar">
              <span className="chips-bar-label">{lang === 'ta' ? 'தேர்ந்தெடுக்கப்பட்டவை:' : 'Active Filters:'}</span>
              {searchLocation !== 'All Areas' && (
                <span className="active-chip">
                  <span>Location: {searchLocation}</span>
                  <i className="fas fa-times" onClick={() => { setSearchLocation('All Areas'); setActiveAreaSlug('all'); }} />
                </span>
              )}
              {searchCapacity !== 'any' && (
                <span className="active-chip">
                  <span>Capacity: {getCapacityDisplay()}</span>
                  <i className="fas fa-times" onClick={() => setSearchCapacity('any')} />
                </span>
              )}
              {searchBudget !== 'any' && (
                <span className="active-chip">
                  <span>Budget: {getBudgetDisplay()}</span>
                  <i className="fas fa-times" onClick={() => setSearchBudget('any')} />
                </span>
              )}
              {searchPurpose !== 'any' && (
                <span className="active-chip">
                  <span>Purpose: {getPurposeDisplay()}</span>
                  <i className="fas fa-times" onClick={() => setSearchPurpose('any')} />
                </span>
              )}
              {searchDate && (
                <span className="active-chip">
                  <span>
                    {(() => {
                      const firstDate = searchDate.includes(' to ') ? searchDate.split(' to ')[0].trim() : searchDate.trim();
                      return isSubhaMuhurthamDate(firstDate) ? `✦ Muhurtham: ${searchDate}` : `Date: ${searchDate}`;
                    })()}
                  </span>
                  <i className="fas fa-times" onClick={() => setSearchDate('')} />
                </span>
              )}
              {minRating !== 'any' && (
                <span className="active-chip">
                  <span>Rating: {minRating}+ ★</span>
                  <i className="fas fa-times" onClick={() => setMinRating('any')} />
                </span>
              )}
              {selectedAmenities.map(amId => (
                <span key={amId} className="active-chip">
                  <span>{getAmenityLabel(amId)}</span>
                  <i className="fas fa-times" onClick={() => toggleAmenity(amId)} />
                </span>
              ))}

              <button className="btn-clear-all-chips" onClick={handleClearFilters}>
                {t('explore.clearFilters')}
              </button>
            </div>
          )}

          {/* ── 5. DESKTOP FILTER PANEL ── */}
          {showFilterPanel && (
            <div className="desktop-filter-card">
              <div className="filter-card-header">
                <div className="filter-card-title">
                  <i className="fas fa-sliders-h" />
                  <span>{lang === 'ta' ? 'வசதிகள் மற்றும் சேவைகள்' : 'Amenities & Services'}</span>
                </div>
                <button className="btn-close-filter-card" onClick={() => setShowFilterPanel(false)}>
                  <i className="fas fa-times" />
                </button>
              </div>

              <div className="filter-card-body">
                {/* AMENITIES SECTION */}
                <div className="filter-section">
                  <span className="filter-section-title">
                    {lang === 'ta' ? 'மஹால் வசதிகள்' : 'Venue Facilities'}
                  </span>
                  <div className="amenities-options-grid">
                    {AMENITY_OPTIONS.map(opt => {
                      const isChecked = selectedAmenities.includes(opt.id);
                      return (
                        <label key={opt.id} className={`amenity-option-label ${isChecked ? 'active' : ''}`}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleAmenity(opt.id)}
                          />
                          <span className="option-checkbox">
                            {isChecked && <i className="fas fa-check" />}
                          </span>
                          <span className="option-text">
                            {lang === 'ta' ? opt.labelTa : opt.labelEn}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* RATING SECTION */}
                <div className="filter-section">
                  <span className="filter-section-title">
                    {lang === 'ta' ? 'குறைந்தபட்ச மதிப்பீடு' : 'Minimum Rating'}
                  </span>
                  <div className="rating-options-row">
                    {[
                      { key: 'any', label: lang === 'ta' ? 'அனைத்து மதிப்பீடு' : 'All Ratings' },
                      { key: '4.5', label: '4.5+ ★' },
                      { key: '4.8', label: '4.8+ ★' },
                    ].map(r => (
                      <button
                        key={r.key}
                        className={`rating-option-btn ${minRating === r.key ? 'active' : ''}`}
                        onClick={() => setMinRating(r.key)}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="filter-card-footer">
                <button className="btn-filter-reset" onClick={handleClearFilters}>
                  {t('explore.clearFilters')}
                </button>
                <button className="btn-filter-apply" onClick={() => setShowFilterPanel(false)}>
                  {t('explore.applyFilters')}
                </button>
              </div>
            </div>
          )}

          {/* ── 6. VENUE GRID ── */}
          {mahalsError && (
            <div style={{ background: '#FEF3C7', border: '1px solid #F59E0B', color: '#92400E', padding: '10px 14px', borderRadius: 8, marginBottom: 16, fontSize: '0.86rem' }}>
              <i className="fas fa-exclamation-triangle" style={{ marginRight: 8 }} />
              {mahalsError}
            </div>
          )}

          {isLoading || (mahalsLoading && filteredMahals.length === 0) ? (
            <div className="explore-3col-grid">
              {[1, 2, 3, 4, 5, 6].map(n => (
                <div key={n} className="mahal-skeleton-card">
                  <div className="skeleton-image-placeholder">
                    <div className="shimmer-wave" />
                  </div>
                  <div className="skeleton-content">
                    <div className="skeleton-bar bar-short shimmer-wave" />
                    <div className="skeleton-bar bar-long shimmer-wave" />
                    <div className="skeleton-bar bar-medium shimmer-wave" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredMahals.length === 0 ? (
            <div className="explore-empty-container">
              <div className="empty-state-icon">
                <i className="fas fa-building" />
              </div>
              <h3 className="empty-state-title">{t('explore.noMahalsFound')}</h3>
              <p className="empty-state-desc">{t('explore.emptyDesc')}</p>
              <button className="btn-empty-reset" onClick={handleClearFilters}>
                {t('explore.clearFilters')}
              </button>
            </div>
          ) : (
            <div className="explore-3col-grid">
              {displayedMahals.map((mahal) => (
                <div
                  key={mahal.id}
                  className="explore-venue-card"
                  onClick={() => {
                    window.history.pushState({}, '', `/mahal/${mahal.slug}`);
                    window.dispatchEvent(new Event('popstate'));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Image Container */}
                  <div className="venue-card-image-wrap">
                    <div
                      className="venue-card-img"
                      style={{ backgroundImage: `url(${mahal.image})` }}
                    />
                    {mahal.isVerified && (
                      <span className="venue-verified-badge">
                        <i className="fas fa-check-circle" />
                        <span>{lang === 'ta' ? 'சரிபார்க்கப்பட்டது' : 'Verified Venue'}</span>
                      </span>
                    )}

                    {/* Heart Bookmark Button */}
                    <button
                      className={`venue-save-btn ${isMahalSaved(mahal.id) ? 'saved' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSaveMahal(mahal.id);
                      }}
                      aria-label={isMahalSaved(mahal.id) ? 'Remove from Saved' : 'Save this Mahal'}
                      title={isMahalSaved(mahal.id) ? (lang === 'ta' ? 'சேமிப்பிலிருந்து நீக்கு' : 'Remove from Saved') : (lang === 'ta' ? 'மஹால் சேமிக்க' : 'Save to Favorites')}
                    >
                      <i className={isMahalSaved(mahal.id) ? 'fas fa-heart' : 'far fa-heart'} />
                    </button>
                  </div>

                  {/* Card Content Body */}
                  <div className="venue-card-body">
                    {/* Top Row: Location & Rating */}
                    <div className="venue-meta-top">
                      <span className="venue-location">
                        <i className="fas fa-map-marker-alt" /> {mahal.area}
                      </span>
                      <span className="venue-rating-badge">
                        <i className="fas fa-star" /> {mahal.rating || 'New'}
                        {mahal.reviewCount > 0 && <span className="review-count">({mahal.reviewCount})</span>}
                      </span>
                    </div>

                    {/* Venue Name */}
                    <h3 className="venue-name">{mahal.name}</h3>

                    {/* Capacity & Price Metadata Row */}
                    <div className="venue-specs-row">
                      <span className="venue-spec-item">
                        <i className="fas fa-users" />
                        <span>{mahal.capacity || 'Capacity on Request'}</span>
                      </span>
                      <span className="venue-price-tag">
                        <span className="price-label">{lang === 'ta' ? 'தொடங்கும் விலை' : 'Starting from'}</span>
                        <strong className="price-amount">{mahal.price}</strong>
                      </span>
                    </div>

                    {/* Restrained Amenity Chips */}
                    <div className="venue-amenities-row">
                      {(mahal.amenities || []).slice(0, 3).map(amId => (
                        <span key={amId} className="venue-amenity-chip">
                          {getAmenityLabel(amId)}
                        </span>
                      ))}
                      {(mahal.amenities || []).length > 3 && (
                        <span className="venue-amenity-more">
                          +{mahal.amenities.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── 7. PAGINATION / LOAD MORE ── */}
          {filteredMahals.length > visibleCount && (
            <div className="explore-load-more-row">
              <button
                className="btn-load-more"
                onClick={() => setVisibleCount(prev => prev + 6)}
              >
                <span>{t('explore.loadMore')}</span>
                <i className="fas fa-arrow-down" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ── 8. MOBILE AMENITIES BOTTOM SHEET ── */}
      {showMobileBottomSheet && (
        <div className="mobile-filter-drawer-overlay" onClick={() => setShowMobileBottomSheet(false)}>
          <div className="mobile-filter-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <span className="drawer-title">{lang === 'ta' ? 'கூடுதல் வடிகட்டிகள்' : 'Amenities & Filters'}</span>
              <button className="btn-close-drawer" onClick={() => setShowMobileBottomSheet(false)}>
                <i className="fas fa-times" />
              </button>
            </div>

            <div className="drawer-body">
              <span className="drawer-section-title">{lang === 'ta' ? 'வசதிகள்' : 'Facilities'}</span>
              <div className="drawer-amenities-list">
                {AMENITY_OPTIONS.map(opt => {
                  const isChecked = selectedAmenities.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      className={`drawer-amenity-btn ${isChecked ? 'active' : ''}`}
                      onClick={() => toggleAmenity(opt.id)}
                    >
                      <span>{lang === 'ta' ? opt.labelTa : opt.labelEn}</span>
                      {isChecked && <i className="fas fa-check" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="drawer-footer">
              <button className="btn-drawer-clear" onClick={handleClearFilters}>
                {t('explore.clearFilters')}
              </button>
              <button className="btn-drawer-apply" onClick={() => setShowMobileBottomSheet(false)}>
                {t('explore.applyFilters')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
