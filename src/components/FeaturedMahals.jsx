import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../context/LanguageContext';
import { useVenue } from '../context/VenueContext';
import './FeaturedMahals.css';

gsap.registerPlugin(ScrollTrigger);

const MAHALS = [
  {
    id: 'meenakshi-grand',
    name: 'Meenakshi Grand Palace',
    area: 'Anna Nagar, Madurai',
    rating: 4.9,
    capacity: '1,200 Guests',
    price: '₹1,50,000',
    category: 'LUXURY MANDAPAM',
    slug: 'meenakshi-grand',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&q=85',
  },
  {
    id: 'nayak-palace',
    name: 'Nayak Heritage Palace',
    area: 'Tallakulam, Madurai',
    rating: 5.0,
    capacity: '1,500 Guests',
    price: '₹2,00,000',
    category: 'ROYAL HERITAGE',
    slug: 'nayak-palace',
    image: 'https://images.unsplash.com/photo-1478146059778-26028b07395a?w=1200&q=85',
  },
  {
    id: 'vaigai-garden',
    name: 'Vaigai Garden Lawn',
    area: 'Bypass Road, Madurai',
    rating: 4.8,
    capacity: '800 Guests',
    price: '₹85,000',
    category: 'OPEN AIR LAWN',
    slug: 'vaigai-garden',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1200&q=85',
  },
  {
    id: 'thirumalai-terrace',
    name: 'Thirumalai Terrace',
    area: 'KK Nagar, Madurai',
    rating: 4.7,
    capacity: '500 Guests',
    price: '₹60,000',
    category: 'ROOFTOP MANDAPAM',
    slug: 'thirumalai-terrace',
    image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&q=85',
  },
  {
    id: 'koodal-banquet',
    name: 'Koodal Banquet Hall',
    area: 'Goripalayam, Madurai',
    rating: 4.8,
    capacity: '600 Guests',
    price: '₹75,000',
    category: 'MODERN BANQUET',
    slug: 'koodal-banquet',
    image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200&q=85',
  },
  {
    id: 'pandya-convention',
    name: 'Pandya Convention Centre',
    area: 'Villapuram, Madurai',
    rating: 4.6,
    capacity: '900 Guests',
    price: '₹1,20,000',
    category: 'CONVENTION HALL',
    slug: 'pandya-convention',
    image: 'https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=1200&q=85',
  },
];

export default function FeaturedMahals() {
  const { lang, t } = useLanguage();
  const { toggleSaveMahal, isMahalSaved } = useVenue();
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const cardsRef = useRef([]);
  const timerRef = useRef(null);
  const progressAnimRef = useRef(null);

  const SPOTLIGHT_DURATION = 6000; // 6 seconds per spotlighted mahal

  const startSpotlightTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (progressAnimRef.current) cancelAnimationFrame(progressAnimRef.current);

    const startTime = performance.now();

    const animateProgress = (now) => {
      const elapsed = now - startTime;
      const pct = Math.min((elapsed / SPOTLIGHT_DURATION) * 100, 100);
      setProgress(pct);

      if (elapsed < SPOTLIGHT_DURATION) {
        progressAnimRef.current = requestAnimationFrame(animateProgress);
      } else {
        setActiveIndex(prev => (prev + 1) % MAHALS.length);
      }
    };

    progressAnimRef.current = requestAnimationFrame(animateProgress);
  }, [SPOTLIGHT_DURATION]);

  useEffect(() => {
    startSpotlightTimer();
    return () => {
      if (progressAnimRef.current) cancelAnimationFrame(progressAnimRef.current);
    };
  }, [activeIndex, startSpotlightTimer]);

  useEffect(() => {
    let ctx = null;
    const timer = setTimeout(() => {
      if (!sectionRef.current) return;
      ctx = gsap.context(() => {
        if (headerRef.current) {
          gsap.fromTo(headerRef.current,
            { opacity: 0, y: 35 },
            {
              opacity: 1, y: 0, duration: 1, ease: 'power3.out',
              scrollTrigger: { trigger: headerRef.current, start: 'top 85%' },
            }
          );
        }

        cardsRef.current.forEach((el, i) => {
          if (el) {
            gsap.fromTo(el,
              { opacity: 0, y: 40 },
              {
                opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
                scrollTrigger: { trigger: el, start: 'top 88%' },
                delay: i * 0.08,
              }
            );
          }
        });
      }, sectionRef);
    }, 50);

    return () => {
      clearTimeout(timer);
      if (ctx) {
        try {
          ctx.revert();
        } catch {
          // Safe unmount
        }
      }
    };
  }, []);

  const handleSpotlightSelect = (index) => {
    if (index !== activeIndex) {
      setActiveIndex(index);
    }
  };

  const toggleFavorite = (id, e) => {
    e.stopPropagation();
    setFavorites(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleNavigate = (slug) => {
    window.history.pushState({}, '', `/mahal/${slug}`);
    window.dispatchEvent(new Event('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeMahal = MAHALS[activeIndex];

  return (
    <section id="featured" ref={sectionRef} className="spotlight-section">
      <div className="container">
        {/* Editorial Section Introduction */}
        <div className="spotlight-header" ref={headerRef}>
          <div className="header-top-row">
            <div>
              <span className="spotlight-eyebrow">
                <i className="fas fa-crown" /> {t('featured.label')}
              </span>
              <h2 className="spotlight-title">
                {lang === 'ta' ? 'தேர்ந்தெடுக்கப்பட்ட மஹால்கள்' : 'Featured Mahals'}
              </h2>
            </div>

            {/* Editorial Counter Indicator */}
            <div className="spotlight-counter">
              <span className="current-num">0{activeIndex + 1}</span>
              <span className="counter-sep">—</span>
              <span className="total-num">0{MAHALS.length}</span>
            </div>
          </div>

          <div className="header-sub-row">
            <p className="spotlight-sub">
              {t('featured.sub')}
            </p>

            {/* Thin Champagne Gold Progress Bar */}
            <div className="spotlight-progress-track">
              <div
                className="spotlight-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Spotlighting Mahals Grid */}
        <div className="spotlight-grid">
          {MAHALS.map((mahal, index) => {
            const isSpotlight = index === activeIndex;
            return (
              <div
                key={mahal.id}
                ref={el => { cardsRef.current[index] = el; }}
                className={`spotlight-card ${isSpotlight ? 'spotlight-active' : 'spotlight-resting'}`}
                onClick={() => {
                  handleSpotlightSelect(index);
                  handleNavigate(mahal.slug);
                }}
                onMouseEnter={() => handleSpotlightSelect(index)}
              >
                {/* Image Container with Ken Burns & Gold Sheen Sweep */}
                <div className="card-img-container">
                  <div
                    className="card-img"
                    style={{ backgroundImage: `url(${mahal.image})` }}
                  />
                  <div className="card-img-overlay" />

                  {/* Gold Sheen Light Sweep Effect on Spotlight Change */}
                  {isSpotlight && <div className="gold-light-sweep" />}

                  {/* Top Bar Badges */}
                  <span className="spotlight-pill-badge">{mahal.category}</span>
                  <button
                    className={`spotlight-heart-btn ${isMahalSaved(mahal.id) ? 'active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSaveMahal(mahal.id);
                    }}
                    aria-label={isMahalSaved(mahal.id) ? 'Remove from saved' : 'Save venue'}
                    title={isMahalSaved(mahal.id) ? 'Saved' : 'Save'}
                  >
                    <i className={`${isMahalSaved(mahal.id) ? 'fas' : 'far'} fa-heart`} />
                  </button>

                  {/* Gold Vertical Accent Line for Spotlighted Venue */}
                  {isSpotlight && <div className="gold-spotlight-line" />}
                </div>

                {/* Card Body Information */}
                <div className="card-body">
                  <div className="card-top-row">
                    <span className="card-rating">
                      <i className="fas fa-star" /> {mahal.rating}
                    </span>
                    <span className="card-area">
                      <i className="fas fa-map-marker-alt" /> {mahal.area}
                    </span>
                  </div>

                  <h3 className="card-name">{mahal.name}</h3>

                  <div className="card-bottom-row">
                    <div className="card-meta">
                      <span className="card-capacity">{mahal.capacity}</span>
                      <span className="card-price">
                        {lang === 'ta' ? 'தொடங்கும் விலை' : 'From'} <strong>{mahal.price}</strong>
                      </span>
                    </div>

                    <div className="card-action-link">
                      <span>{lang === 'ta' ? 'ஆராய்க' : 'Explore'}</span>
                      <i className="fas fa-arrow-right" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
