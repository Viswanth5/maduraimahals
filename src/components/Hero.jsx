import { useEffect, useRef, useState, useCallback } from 'react';
import { useLanguage } from '../context/LanguageContext';
import './Hero.css';

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=2560&q=85',
  'https://images.unsplash.com/photo-1519741497674-611481863552?w=2560&q=85',
  'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=2560&q=85',
  'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=2560&q=85',
  'https://images.unsplash.com/photo-1525772764200-be829a350797?w=2560&q=85',
];

const LOCATIONS = [
  'All Areas',
  'Anna Nagar',
  'KK Nagar',
  'Villapuram',
  'Thirunagar',
  'Tallakulam',
  'Arapalayam',
  'Goripalayam',
  'Bypass Road',
];

export default function Hero() {
  const { lang, t } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [searchData, setSearchData] = useState({
    location: 'All Areas',
    capacity: '200',
    budget: '100000',
    date: '',
  });

  // Custom Luxury Dropdown State
  const [openDropdown, setOpenDropdown] = useState(null);
  const [isSearching, setIsSearching] = useState(false);

  const timerRef = useRef(null);
  const searchWidgetRef = useRef(null);
  const dateInputRef = useRef(null);

  const handleDateFieldClick = () => {
    setOpenDropdown(null);
    if (dateInputRef.current) {
      if (typeof dateInputRef.current.showPicker === 'function') {
        try {
          dateInputRef.current.showPicker();
        } catch {
          dateInputRef.current.focus();
        }
      } else {
        dateInputRef.current.focus();
      }
    }
  };

  // Preload images
  useEffect(() => {
    HERO_IMAGES.forEach(src => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchWidgetRef.current && !searchWidgetRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const goToSlide = useCallback((nextIndex) => {
    if (animating) return;
    setAnimating(true);
    setCurrentSlide(nextIndex);
    setTimeout(() => {
      setAnimating(false);
    }, 800);
  }, [animating]);

  const nextSlide = useCallback(() => {
    const next = (currentSlide + 1) % HERO_IMAGES.length;
    goToSlide(next);
  }, [currentSlide, goToSlide]);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      nextSlide();
    }, 8000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [nextSlide]);

  const handleChange = (field, value) => {
    setSearchData(prev => ({ ...prev, [field]: value }));
    setOpenDropdown(null);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (isSearching) return;
    setIsSearching(true);
    setTimeout(() => {
      setIsSearching(false);
      const target = document.querySelector('#featured');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }, 800);
  };

  const slidesData = t('hero.slides') || [];
  const activeSlideData = slidesData[currentSlide] || slidesData[0] || {};

  // Formatted display values
  const getLocationDisplay = () => {
    if (searchData.location === 'All Areas') return t('hero.search.allAreas');
    return searchData.location;
  };

  const getCapacityDisplay = () => {
    switch (searchData.capacity) {
      case '100': return t('hero.search.upto100');
      case '200': return t('hero.search.upto200');
      case '500': return t('hero.search.upto500');
      case '1000': return t('hero.search.upto1000');
      case '2000': return t('hero.search.above1000');
      default: return t('hero.search.upto200');
    }
  };

  const getBudgetDisplay = () => {
    switch (searchData.budget) {
      case '50000': return t('hero.search.under50k');
      case '100000': return t('hero.search.under1L');
      case '200000': return t('hero.search.under2L');
      case '500000': return t('hero.search.under5L');
      case '1000000': return t('hero.search.over5L');
      default: return t('hero.search.under1L');
    }
  };

  const getDateDisplay = () => {
    if (!searchData.date) return lang === 'ta' ? 'தேதியைத் தேர்ந்தெடுக்கவும்' : 'Select Date';
    const [y, m, d] = searchData.date.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${parseInt(d)} ${months[parseInt(m) - 1]} ${y}`;
  };

  return (
    <section id="hero" className="hero-section">
      {/* Background Carousel Slides */}
      <div className="hero-carousel-container">
        {HERO_IMAGES.map((imgSrc, index) => {
          const isActive = index === currentSlide;
          return (
            <div
              key={index}
              className={`hero-slide ${isActive ? 'active' : ''}`}
              style={{ backgroundImage: `url(${imgSrc})` }}
            />
          );
        })}
      </div>

      {/* Emerald Royale Gradient Overlay */}
      <div className="hero-overlay" />
      <div className="hero-fade" />

      {/* Hero Content */}
      <div className="container hero-content">
        <div className={`hero-text-wrapper ${animating ? 'transitioning' : ''}`}>
          {activeSlideData.eyebrow && (
            <div className="hero-tradition-tag">
              <i className="fas fa-crown" />
              <span>{activeSlideData.eyebrow}</span>
            </div>
          )}

          <h1 className="hero-headline">
            {activeSlideData.title}
          </h1>

          <p className="hero-subtitle">
            {activeSlideData.desc}
          </p>
        </div>

        {/* ULTRA-LUXURIOUS HERO SEARCH WIDGET */}
        <div
          ref={searchWidgetRef}
          className={`hero-search glass ${openDropdown ? 'has-open-dropdown' : ''}`}
        >
          {/* Glass Light Reflection Micro-Animation */}
          <div className="glass-reflection-sweep" />

          {/* 1. LOCATION FIELD */}
          <div
            className={`search-field ${openDropdown === 'location' ? 'active-field' : ''}`}
            onClick={() => setOpenDropdown(prev => prev === 'location' ? null : 'location')}
          >
            <div className="field-label-row">
              <i className="fas fa-map-marker-alt" />
              <span>{t('hero.search.location')}</span>
              {searchData.location !== 'All Areas' && <span className="active-dot">•</span>}
            </div>

            <div className="field-value-row">
              <span className="field-value">{getLocationDisplay()}</span>
              <i className={`fas fa-chevron-down caret-icon ${openDropdown === 'location' ? 'rotated' : ''}`} />
            </div>

            {/* Custom Luxury Location Dropdown */}
            {openDropdown === 'location' && (
              <div className="custom-select-menu" onClick={e => e.stopPropagation()}>
                {LOCATIONS.map(loc => {
                  const isSelected = searchData.location === loc;
                  const label = loc === 'All Areas' ? t('hero.search.allAreas') : loc;
                  return (
                    <div
                      key={loc}
                      className={`select-menu-item ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleChange('location', loc)}
                    >
                      <span>{label}</span>
                      {isSelected && <i className="fas fa-check check-icon" />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="search-divider" />

          {/* 2. CAPACITY FIELD */}
          <div
            className={`search-field ${openDropdown === 'capacity' ? 'active-field' : ''}`}
            onClick={() => setOpenDropdown(prev => prev === 'capacity' ? null : 'capacity')}
          >
            <div className="field-label-row">
              <i className="fas fa-users" />
              <span>{t('hero.search.capacity')}</span>
              {searchData.capacity !== '200' && <span className="active-dot">•</span>}
            </div>

            <div className="field-value-row">
              <span className="field-value">{getCapacityDisplay()}</span>
              <i className={`fas fa-chevron-down caret-icon ${openDropdown === 'capacity' ? 'rotated' : ''}`} />
            </div>

            {/* Custom Luxury Capacity Dropdown */}
            {openDropdown === 'capacity' && (
              <div className="custom-select-menu" onClick={e => e.stopPropagation()}>
                {[
                  { val: '100', label: t('hero.search.upto100') },
                  { val: '200', label: t('hero.search.upto200') },
                  { val: '500', label: t('hero.search.upto500') },
                  { val: '1000', label: t('hero.search.upto1000') },
                  { val: '2000', label: t('hero.search.above1000') },
                ].map(item => {
                  const isSelected = searchData.capacity === item.val;
                  return (
                    <div
                      key={item.val}
                      className={`select-menu-item ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleChange('capacity', item.val)}
                    >
                      <span>{item.label}</span>
                      {isSelected && <i className="fas fa-check check-icon" />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="search-divider" />

          {/* 3. BUDGET FIELD */}
          <div
            className={`search-field ${openDropdown === 'budget' ? 'active-field' : ''}`}
            onClick={() => setOpenDropdown(prev => prev === 'budget' ? null : 'budget')}
          >
            <div className="field-label-row">
              <i className="fas fa-wallet" />
              <span>{t('hero.search.budget')}</span>
              {searchData.budget !== '100000' && <span className="active-dot">•</span>}
            </div>

            <div className="field-value-row">
              <span className="field-value">{getBudgetDisplay()}</span>
              <i className={`fas fa-chevron-down caret-icon ${openDropdown === 'budget' ? 'rotated' : ''}`} />
            </div>

            {/* Custom Luxury Budget Dropdown */}
            {openDropdown === 'budget' && (
              <div className="custom-select-menu" onClick={e => e.stopPropagation()}>
                {[
                  { val: '50000', label: t('hero.search.under50k') },
                  { val: '100000', label: t('hero.search.under1L') },
                  { val: '200000', label: t('hero.search.under2L') },
                  { val: '500000', label: t('hero.search.under5L') },
                  { val: '1000000', label: t('hero.search.over5L') },
                ].map(item => {
                  const isSelected = searchData.budget === item.val;
                  return (
                    <div
                      key={item.val}
                      className={`select-menu-item ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleChange('budget', item.val)}
                    >
                      <span>{item.label}</span>
                      {isSelected && <i className="fas fa-check check-icon" />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="search-divider" />

          {/* 4. DATE FIELD */}
          <div
            className="search-field date-field-wrap"
            onClick={handleDateFieldClick}
          >
            <div className="field-label-row">
              <i className="far fa-calendar" />
              <span>{t('hero.search.date')}</span>
              {searchData.date && <span className="active-dot">•</span>}
            </div>

            <div className="field-value-row">
              <span className="field-value">{getDateDisplay()}</span>
              <input
                ref={dateInputRef}
                type="date"
                id="search-date"
                className="hidden-date-input"
                value={searchData.date}
                onChange={(e) => handleChange('date', e.target.value)}
              />
            </div>
          </div>

          {/* SEARCH BUTTON */}
          <button
            className={`search-btn ${isSearching ? 'loading' : ''}`}
            onClick={handleSearch}
            aria-label="Search venues"
            disabled={isSearching}
          >
            {isSearching ? (
              <>
                <i className="fas fa-spinner fa-spin" />
                <span>{lang === 'ta' ? 'தேடப்படுகிறது...' : 'Finding Mahals...'}</span>
              </>
            ) : (
              <>
                <span>{t('hero.search.searchBtn')}</span>
                <i className="fas fa-arrow-right btn-arrow" />
              </>
            )}
          </button>
        </div>

        {/* Carousel Slide Indicators */}
        <div className="hero-indicators">
          {HERO_IMAGES.map((_, i) => (
            <button
              key={i}
              className={`indicator-dot ${i === currentSlide ? 'active' : ''}`}
              onClick={() => goToSlide(i)}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>

        {/* Trust Footer */}
        <div className="hero-trust">
          <div className="trust-avatars">
            <div className="trust-avatar" style={{ background: '#0F5340' }}>A</div>
            <div className="trust-avatar" style={{ background: '#D4AF37' }}>K</div>
            <div className="trust-avatar" style={{ background: '#17704F' }}>R</div>
          </div>
          <span>{t('hero.trust')}</span>
        </div>
      </div>
    </section>
  );
}
