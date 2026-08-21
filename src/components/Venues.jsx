import { useEffect, useRef, useState, useMemo } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../context/LanguageContext';
import './Venues.css';

gsap.registerPlugin(ScrollTrigger);

export default function Venues() {
  const { lang, t } = useLanguage();
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const cardsGridRef = useRef(null);

  const localities = useMemo(() => [
    {
      id: 'kk-nagar',
      nameEn: 'KK Nagar',
      nameTa: 'கே.கே. நகர்',
      taglineEn: 'Luxury Palaces & Convention Halls',
      taglineTa: 'ஆடம்பர அரண்மனை & மாநாட்டு மஹால்கள்',
      count: '48+',
      image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=600&q=80',
      landmarkEn: 'Lake View Road Zone',
      landmarkTa: 'லேக் வியூ ரோடு பகுதி',
      popularTypeEn: 'Central AC • Grand Parking',
      popularTypeTa: 'சென்ட்ரல் ஏசி • பெரிய பார்க்கிங்',
    },
    {
      id: 'anna-nagar',
      nameEn: 'Anna Nagar',
      nameTa: 'அண்ணா நகர்',
      taglineEn: 'Grand Mandapams & Banquet Venues',
      taglineTa: 'பிரமாண்ட மண்டபங்கள் & பாங்குயேட் ஹால்கள்',
      count: '36+',
      image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&q=80',
      landmarkEn: '80 Feet Road Hub',
      landmarkTa: '80 பீட் ரோடு பகுதி',
      popularTypeEn: 'Banquet & Receptions',
      popularTypeTa: 'வரவேற்பு மண்டபங்கள்',
    },
    {
      id: 'mattuthavani',
      nameEn: 'Mattuthavani',
      nameTa: 'மாட்டுத்தாவணி',
      taglineEn: 'High-Capacity Halls & Scenic Lawns',
      taglineTa: 'அதிக கொள்ளளவு மஹால்கள் & புல்வெளிகள்',
      count: '52+',
      image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&q=80',
      landmarkEn: 'Ring Road Express Belt',
      landmarkTa: 'ரிங் ரோடு விரைவு பகுதி',
      popularTypeEn: '1500+ Capacity • Outdoor Lawns',
      popularTypeTa: '1500+ கொள்ளளவு • புல்வெளி',
    },
    {
      id: 'tvs-nagar',
      nameEn: 'TVS Nagar',
      nameTa: 'டி.வி.எஸ். நகர்',
      taglineEn: 'Heritage Traditional Wedding Mandapams',
      taglineTa: 'பாரம்பரிய முகூர்த்த திருமண மண்டபங்கள்',
      count: '28+',
      image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=80',
      landmarkEn: 'Sub-Registrar Zone',
      landmarkTa: 'சார்பதிவாளர் அலுவலக பகுதி',
      popularTypeEn: 'Banana Leaf Dining • Traditional',
      popularTypeTa: 'வாழை இலை விருந்து • பாரம்பரியம்',
    },
    {
      id: 'ss-colony',
      nameEn: 'SS Colony',
      nameTa: 'எஸ்.எஸ். காலனி',
      taglineEn: 'Boutique Celebration & Party Halls',
      taglineTa: 'சிறப்பு கொண்டாட்ட & மினி ஹால்கள்',
      count: '34+',
      image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&q=80',
      landmarkEn: 'Bypass Road Core',
      landmarkTa: 'பைபாஸ் ரோடு மையம்',
      popularTypeEn: 'Intimate Weddings & Mini Halls',
      popularTypeTa: 'சிறிய விசேஷங்கள்',
    },
    {
      id: 'tallakulam',
      nameEn: 'Tallakulam',
      nameTa: 'தல்லாகுளம்',
      taglineEn: 'Cultural Muhurtham & Royal Arenas',
      taglineTa: 'ராயல் கலாச்சார முகூர்த்த அரங்குகள்',
      count: '38+',
      image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=600&q=80',
      landmarkEn: 'Tamukkam Ground Zone',
      landmarkTa: 'தமுக்கம் மைதானம் பகுதி',
      popularTypeEn: 'Royal Mandapams • AC Rooms',
      popularTypeTa: 'ராயல் மண்டபங்கள் • ஏசி அறைகள்',
    },
    {
      id: 'simmakkal',
      nameEn: 'Simmakkal',
      nameTa: 'சிம்மக்கல்',
      taglineEn: 'Historic Central City Mandapams',
      taglineTa: 'வரலாற்று சிறப்புமிக்க மைய நகர மஹால்கள்',
      count: '24+',
      image: 'https://images.unsplash.com/photo-1510076857177-7470076d4098?w=600&q=80',
      landmarkEn: 'Temple Proximity Belt',
      landmarkTa: 'கோவில் அருகாமை பகுதி',
      popularTypeEn: 'Central Location • Classic Style',
      popularTypeTa: 'மையப்பகுதி • கிளாசிக் அமைப்பு',
    },
    {
      id: 'thiruparankundram',
      nameEn: 'Thiruparankundram',
      nameTa: 'திருப்பரங்குன்றம்',
      taglineEn: 'Auspicious Sacred Wedding Mandapams',
      taglineTa: 'புனித முகூர்த்த புனித மண்டபங்கள்',
      count: '30+',
      image: 'https://images.unsplash.com/photo-1478146059778-26028b07395a?w=600&q=80',
      landmarkEn: 'Shrine Hill Gate',
      landmarkTa: 'மலையடிவார பகுதி',
      popularTypeEn: 'Auspicious Muhurtham • Sacred',
      popularTypeTa: 'சுப முகூர்த்த மண்டபங்கள்',
    },
  ], []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let ctx = null;

    const timer = setTimeout(() => {
      if (!sectionRef.current) return;

      ctx = gsap.context(() => {
        if (headerRef.current) {
          gsap.fromTo(
            headerRef.current.children,
            { opacity: 0, y: 35 },
            {
              opacity: 1,
              y: 0,
              duration: 0.9,
              stagger: 0.12,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: headerRef.current,
                start: 'top 85%',
              },
            }
          );
        }

        if (cardsGridRef.current) {
          const cards = cardsGridRef.current.querySelectorAll('.locality-luxury-card');
          gsap.fromTo(
            cards,
            {
              opacity: 0,
              y: 55,
              scale: 0.92,
              rotateX: 10,
            },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              rotateX: 0,
              duration: 0.8,
              stagger: 0.08,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: cardsGridRef.current,
                start: 'top 80%',
              },
            }
          );
        }
      }, sectionRef);
    }, 50);

    return () => {
      clearTimeout(timer);
      if (ctx) {
        try {
          ctx.revert();
        } catch {
          // Ignore revert errors on unmount
        }
      }
    };
  }, []);

  const handleLocalityClick = (areaName) => {
    window.location.href = `/explore?search=${encodeURIComponent(areaName)}`;
  };

  return (
    <section id="venues" ref={sectionRef} className="localities-dark-section">
      {/* Ambient Dark Gold Glow Effects */}
      <div className="localities-dark-glow-1" />
      <div className="localities-dark-glow-2" />

      {/* Subtle South Indian Temple Motif Pattern Backdrop */}
      <div className="localities-pattern-overlay" />

      <div className="container">
        {/* Header Section */}
        <div ref={headerRef} className="localities-header">
          <div className="localities-eyebrow-badge">
            <span className="badge-pulse-dot" />
            <span>{t('venues.label')}</span>
          </div>

          <h2 className="localities-headline">
            {t('venues.title')}
          </h2>

          <p className="localities-subline">
            {t('venues.sub')}
          </p>

          <div className="localities-gold-divider" />
        </div>

        {/* 3D Motion Depth Localities Grid */}
        <div ref={cardsGridRef} className="localities-cards-grid">
          {localities.map((item) => (
            <article
              key={item.id}
              className="locality-luxury-card"
              onClick={() => handleLocalityClick(item.nameEn)}
              tabIndex={0}
              role="button"
              onKeyDown={(e) => { if (e.key === 'Enter') handleLocalityClick(item.nameEn); }}
            >
              {/* Background Image Container */}
              <div className="locality-image-wrapper">
                <img
                  src={item.image}
                  alt={lang === 'ta' ? item.nameTa : item.nameEn}
                  loading="lazy"
                />
                <div className="locality-gradient-mask" />
              </div>

              {/* Top Bar Badges */}
              <div className="locality-top-bar">
                <span className="locality-count-badge">
                  <i className="fas fa-building" /> {item.count} {lang === 'ta' ? 'மஹால்கள்' : 'Mahals'}
                </span>
                <span className="locality-arrow-btn">
                  <i className="fas fa-arrow-up-right" />
                </span>
              </div>

              {/* Content Body */}
              <div className="locality-card-content">
                <span className="locality-landmark-tag">
                  <i className="fas fa-map-pin" /> {lang === 'ta' ? item.landmarkTa : item.landmarkEn}
                </span>

                <h3 className="locality-card-name">
                  {lang === 'ta' ? item.nameTa : item.nameEn}
                </h3>

                <p className="locality-card-tagline">
                  {lang === 'ta' ? item.taglineTa : item.taglineEn}
                </p>

                <div className="locality-card-footer">
                  <span className="locality-feature-spec">
                    <i className="fas fa-sparkles" /> {lang === 'ta' ? item.popularTypeTa : item.popularTypeEn}
                  </span>
                  <span className="locality-explore-link">
                    {lang === 'ta' ? 'பார்க்க' : 'Explore Area'} <i className="fas fa-chevron-right" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

