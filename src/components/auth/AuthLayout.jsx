import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import './Auth.css';

const CINEMATIC_VENUES = [
  {
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1600&q=85',
    title: 'Meenakshi Grand Palace',
    location: 'Anna Nagar, Madurai',
    headline: {
      en: 'Find a place worthy of your sacred celebration.',
      ta: 'உங்கள் புனிதமான கொண்டாட்டத்திற்கு ஏற்ற பிரம்மாண்டமான இடம்.'
    },
    sub: {
      en: 'Over 100+ verified heritage and luxury marriage halls across Madurai with direct manager quotes.',
      ta: 'மதுரையின் பாரம்பரியம் மற்றும் நவீன வசதிகளுடன் கூடிய 100+ திருமண மண்டபங்கள்.'
    }
  },
  {
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1600&q=85',
    title: 'Raja Muthiah Mandapam',
    location: 'KK Nagar, Madurai',
    headline: {
      en: 'Where tradition meets majestic South Indian elegance.',
      ta: 'பாரம்பரியமும் கம்பீரமும் இணையும் தெய்வீகத் திருமண இடம்.'
    },
    sub: {
      en: 'High-ceiling air-conditioned mandapams with grand stages and spacious dining halls.',
      ta: 'ஏசி மண்டபங்கள், பிரம்மாண்ட மேடை அலங்காரம் மற்றும் விசாலமான உணவுக்கூடங்கள்.'
    }
  },
  {
    image: 'https://images.unsplash.com/photo-1545232979-fbfd42e000b9?w=1600&q=85',
    title: 'Thangam Grand Palace',
    location: 'Tallakulam, Madurai',
    headline: {
      en: 'Experience celebrations with royal grandeur.',
      ta: 'ராஜ கம்பீரத்துடன் உங்கள் வாழ்வின் பொன்னான தருணங்கள்.'
    },
    sub: {
      en: 'Direct manager negotiation, authentic Tamil hospitality, and verified calendar availability.',
      ta: 'நேரடி மேலாளர் முன்பதிவு, சிறந்த விருந்தோம்பல் மற்றும் உறுதிசெய்யப்பட்ட தேதிகள்.'
    }
  }
];

export default function AuthLayout({ children, activeRole = 'customer' }) {
  const { lang, setLang, t } = useLanguage();
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  // Subtle image crossfade every 8 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % CINEMATIC_VENUES.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const handleNavigate = (path, e) => {
    if (e) e.preventDefault();
    window.history.pushState({}, '', path);
    window.dispatchEvent(new Event('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleLanguage = () => {
    setLang(lang === 'en' ? 'ta' : 'en');
  };

  const currentVenue = CINEMATIC_VENUES[currentSlideIndex];

  return (
    <div className="luxury-auth-root">
      {/* ── 1. MINIMAL LUXURY AUTH TOP-BAR ── */}
      <header className="auth-minimal-nav">
        <a href="/" className="auth-nav-logo" onClick={(e) => handleNavigate('/', e)}>
          Madurai<span>Mahals</span>
        </a>

        <div className="auth-nav-actions">
          <button
            className="auth-nav-lang-pill"
            onClick={toggleLanguage}
            title="Switch Language / மொழியை மாற்ற"
          >
            <span className={lang === 'en' ? 'active' : ''}>EN</span>
            <span className="sep">|</span>
            <span className={lang === 'ta' ? 'active' : ''}>தமிழ்</span>
          </button>

          <a
            href="/explore"
            className="auth-nav-back-link"
            onClick={(e) => handleNavigate('/explore', e)}
          >
            <i className="fas fa-arrow-left" />
            <span>{lang === 'ta' ? 'மஹால்களைப் பார்க்க' : 'Explore Mahals'}</span>
          </a>
        </div>
      </header>

      {/* ── 2. SPLIT SCREEN WORKSPACE (55% / 45%) ── */}
      <div className="luxury-auth-split-grid">
        {/* ══════════════════════════════════════════
            LEFT COLUMN: 55% CINEMATIC VISUAL
           ══════════════════════════════════════════ */}
        <aside className="auth-cinematic-side" aria-hidden="true">
          {CINEMATIC_VENUES.map((venue, index) => (
            <div
              key={venue.image}
              className={`cinematic-bg-layer ${index === currentSlideIndex ? 'active' : ''}`}
              style={{ backgroundImage: `url(${venue.image})` }}
            />
          ))}

          {/* Neutral Clean Cinematic Vignette Overlay (NO GREEN) */}
          <div className="cinematic-gradient-vignette" />

          {/* Moveable & Animated Cinematic Content Overlay */}
          <div className="cinematic-content-overlay">
            <div className="cinematic-animated-text" key={currentSlideIndex}>
              <div className="luxury-emblem-badge">
                <i className="fas fa-crown" />
                <span>{lang === 'ta' ? 'மதுரையின் தலைசிறந்த மண்டபங்கள்' : 'Madurai Premier Venues'}</span>
              </div>

              <h2 className="cinematic-headline">
                {currentVenue.headline[lang] || currentVenue.headline.en}
              </h2>

              <p className="cinematic-sub">
                {currentVenue.sub[lang] || currentVenue.sub.en}
              </p>

              {/* Dynamic Venue Location Badge */}
              <div className="active-venue-badge">
                <div className="venue-indicator-dot" />
                <div className="venue-meta-info">
                  <strong>{currentVenue.title}</strong>
                  <span>{currentVenue.location}</span>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* ══════════════════════════════════════════
            RIGHT COLUMN: 45% REFINED AUTH SURFACE
           ══════════════════════════════════════════ */}
        <main className="auth-form-side">
          <div className="auth-form-scroll-container">
            <div className="auth-surface-box animate-slide-up">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
