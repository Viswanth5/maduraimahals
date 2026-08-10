import { useState, useEffect, useRef, useMemo } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { ALL_MAHALS, POPULAR_LOCATIONS } from '../data/mahals';
import SearchSelect from './SearchSelect';
import DatePickerSelect from './DatePickerSelect';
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

  // Search & Filter State
  const [searchLocation, setSearchLocation] = useState('All Areas');
  const [searchCapacity, setSearchCapacity] = useState('any');
  const [searchBudget, setSearchBudget] = useState('any');
  const [searchDate, setSearchDate] = useState('');

  const [activeAreaSlug, setActiveAreaSlug] = useState(initialLocationSlug);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [minRating, setMinRating] = useState('any');
  const [sortBy, setSortBy] = useState('recommended');

  // UI Control States
  const [openDropdown, setOpenDropdown] = useState(null); // 'location' | 'capacity' | 'budget' | 'sort'
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [showMobileBottomSheet, setShowMobileBottomSheet] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [visibleCount, setVisibleCount] = useState(9);

  const searchWidgetRef = useRef(null);
  const dateInputRef = useRef(null);

  // Synchronize state from URL query parameters (Location, Capacity, Budget, Date)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const locParam = params.get('location');
    const capParam = params.get('capacity');
    const budgetParam = params.get('budget');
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
    }, 300);
  };

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    setOpenDropdown(null);
    setVisibleCount(9);
    triggerLoading();
  };

  const handleDateFieldClick = () => {
    setOpenDropdown(null);
    if (dateInputRef.current) {
      if (typeof dateInputRef.current.showPicker === 'function') {
        try { dateInputRef.current.showPicker(); } catch { dateInputRef.current.focus(); }
      } else {
        dateInputRef.current.focus();
      }
    }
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
    return ALL_MAHALS.filter(mahal => {
      // Location filter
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

      // Capacity filter
      if (searchCapacity !== 'any') {
        const cap = parseInt(searchCapacity, 10);
        if (cap === 100 && mahal.capacityNum > 100) return false;
        if (cap === 200 && mahal.capacityNum > 200) return false;
        if (cap === 500 && mahal.capacityNum > 500) return false;
        if (cap === 1000 && mahal.capacityNum > 1000) return false;
        if (cap === 2000 && mahal.capacityNum < 1000) return false;
      }

      // Budget filter
      if (searchBudget !== 'any') {
        const b = parseInt(searchBudget, 10);
        if (b === 50000 && mahal.priceNum > 50000) return false;
        if (b === 100000 && mahal.priceNum > 100000) return false;
        if (b === 200000 && mahal.priceNum > 200000) return false;
        if (b === 500000 && mahal.priceNum > 500000) return false;
        if (b === 1000000 && mahal.priceNum < 500000) return false;
      }

      // Rating filter
      if (minRating !== 'any') {
        if (mahal.rating < parseFloat(minRating)) return false;
      }

      // Amenities filter
      if (selectedAmenities.length > 0) {
        const hasAll = selectedAmenities.every(a => mahal.amenities?.includes(a));
        if (!hasAll) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'price_asc') return a.priceNum - b.priceNum;
      if (sortBy === 'price_desc') return b.priceNum - a.priceNum;
      if (sortBy === 'popular') return b.capacityNum - a.capacityNum;
      return 0; // recommended
    });
  }, [activeAreaSlug, searchLocation, searchCapacity, searchBudget, minRating, selectedAmenities, sortBy]);

  const displayedMahals = filteredMahals.slice(0, visibleCount);
  const activeFiltersCount = selectedAmenities.length + (minRating !== 'any' ? 1 : 0) + (searchCapacity !== 'any' ? 1 : 0) + (searchBudget !== 'any' ? 1 : 0) + (searchLocation !== 'All Areas' ? 1 : 0);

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

  const getDateDisplay = () => {
    if (!searchDate) return lang === 'ta' ? 'தேதியைத் தேர்ந்தெடுக்கவும்' : 'Select Date';
    const [y, m, d] = searchDate.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${parseInt(d)} ${months[parseInt(m) - 1]} ${y}`;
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

  // Amenity Label Resolver
  const getAmenityLabel = (amenityId) => {
    const item = AMENITY_OPTIONS.find(a => a.id === amenityId);
    if (!item) return amenityId;
    return lang === 'ta' ? item.labelTa : item.labelEn;
  };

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

          {/* ── 2. SEARCH & FILTER CONTROLS BAR ── */}
          <div
            ref={searchWidgetRef}
            className={`explore-search-controls ${openDropdown ? 'has-dropdown-open' : ''}`}
          >
            {/* LOCATION FIELD */}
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

            {/* CAPACITY FIELD */}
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

            {/* BUDGET FIELD */}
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

            {/* DATE FIELD */}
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

            {/* SEARCH BUTTON */}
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
              <h2 className="results-title-heading">
                {lang === 'ta' ? 'மதுரையில் உள்ள மஹால்கள்' : 'Mahals in Madurai'}
              </h2>
              <span className="results-count-text">
                ({filteredMahals.length} {lang === 'ta' ? 'மஹால்கள் உள்ளன' : 'Mahals Found'})
              </span>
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

          {/* ── 5. DESKTOP FILTER PANEL (STRUCTURED & RESTRAINED) ── */}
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

          {/* ── 6. FOUR-COLUMN DESKTOP VENUE GRID ── */}
          {isLoading ? (
            /* SKELETON LOADERS (3-COLUMN GRID) */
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
            /* EMPTY RESULTS STATE */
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
            /* 3-COLUMN DESKTOP MAHAL CARDS GRID */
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
                  </div>

                  {/* Card Content Body */}
                  <div className="venue-card-body">
                    {/* Top Row: Location & Rating */}
                    <div className="venue-meta-top">
                      <span className="venue-location">
                        <i className="fas fa-map-marker-alt" /> {mahal.area}
                      </span>
                      <span className="venue-rating-badge">
                        <i className="fas fa-star" /> {mahal.rating}
                        {mahal.reviewCount && <span className="review-count">({mahal.reviewCount})</span>}
                      </span>
                    </div>

                    {/* Venue Name */}
                    <h3 className="venue-name">{mahal.name}</h3>

                    {/* Capacity & Price Metadata Row */}
                    <div className="venue-specs-row">
                      <span className="venue-spec-item">
                        <i className="fas fa-users" />
                        <span>{mahal.capacity}</span>
                      </span>
                      <span className="venue-price-tag">
                        <span className="price-label">{lang === 'ta' ? 'தொடங்கும் விலை' : 'Starting from'}</span>
                        <strong className="price-amount">{mahal.price}</strong>
                      </span>
                    </div>

                    {/* Restrained Amenity Chips (Max 3 visible) */}
                    <div className="venue-amenities-row">
                      {mahal.amenities.slice(0, 3).map(amId => (
                        <span key={amId} className="venue-amenity-chip">
                          {getAmenityLabel(amId)}
                        </span>
                      ))}
                      {mahal.amenities.length > 3 && (
                        <span className="venue-amenity-more">
                          +{mahal.amenities.length - 3}
                        </span>
                      )}
                    </div>

                    {/* Action Button */}
                    <div className="venue-card-footer">
                      <button className="btn-view-mahal">
                        <span>{t('explore.viewDetails')}</span>
                        <i className="fas fa-arrow-right" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* LOAD MORE BUTTON */}
          {!isLoading && filteredMahals.length > visibleCount && (
            <div className="explore-load-more-wrap">
              <button
                className="btn-load-more-mahals"
                onClick={() => setVisibleCount(prev => prev + 6)}
              >
                <span>{t('explore.loadMore')}</span>
                <i className="fas fa-chevron-down" />
              </button>
              <span className="load-more-status">
                {t('explore.showing')} {Math.min(visibleCount, filteredMahals.length)} {t('explore.of')} {filteredMahals.length} {t('explore.mahals')}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* ── 7. MOBILE BOTTOM SHEET FILTER DRAWER ── */}
      {showMobileBottomSheet && (
        <div className="mobile-sheet-overlay" onClick={() => setShowMobileBottomSheet(false)}>
          <div className="mobile-sheet-container" onClick={e => e.stopPropagation()}>
            <div className="mobile-sheet-handle" />
            <div className="mobile-sheet-header">
              <h3>{lang === 'ta' ? 'வடிகட்டிகள்' : 'Filters & Amenities'}</h3>
              <button className="btn-close-sheet" onClick={() => setShowMobileBottomSheet(false)}>
                <i className="fas fa-times" />
              </button>
            </div>

            <div className="mobile-sheet-body">
              <div className="sheet-filter-group">
                <span className="sheet-group-label">{lang === 'ta' ? 'மஹால் வசதிகள்' : 'Venue Facilities'}</span>
                <div className="sheet-amenity-list">
                  {AMENITY_OPTIONS.map(opt => {
                    const isChecked = selectedAmenities.includes(opt.id);
                    return (
                      <label key={opt.id} className={`sheet-amenity-row ${isChecked ? 'active' : ''}`}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleAmenity(opt.id)}
                        />
                        <span className="sheet-checkbox">
                          {isChecked && <i className="fas fa-check" />}
                        </span>
                        <span>{lang === 'ta' ? opt.labelTa : opt.labelEn}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="sheet-filter-group">
                <span className="sheet-group-label">{lang === 'ta' ? 'குறைந்தபட்ச மதிப்பீடு' : 'Minimum Rating'}</span>
                <div className="sheet-rating-row">
                  {[
                    { key: 'any', label: lang === 'ta' ? 'அனைத்து மதிப்பீடு' : 'All Ratings' },
                    { key: '4.5', label: '4.5+ ★' },
                    { key: '4.8', label: '4.8+ ★' },
                  ].map(r => (
                    <button
                      key={r.key}
                      className={`rating-pill-btn ${minRating === r.key ? 'active' : ''}`}
                      onClick={() => setMinRating(r.key)}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mobile-sheet-footer">
              <button className="btn-sheet-clear" onClick={handleClearFilters}>
                {t('explore.clearFilters')}
              </button>
              <button
                className="btn-sheet-apply"
                onClick={() => {
                  setShowMobileBottomSheet(false);
                  triggerLoading();
                }}
              >
                {t('explore.applyFilters')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
