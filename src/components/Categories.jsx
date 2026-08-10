import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../context/LanguageContext';
import './Categories.css';

gsap.registerPlugin(ScrollTrigger);

const CATEGORIES = [
  {
    id: 'wedding',
    icon: 'fas fa-ring',
    titleEn: 'Wedding Mahals',
    titleTa: 'திருமண மஹால்கள்',
    countEn: '120+ Verified Venues',
    countTa: '120+ சரிபார்க்கப்பட்ட மஹால்கள்',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=80',
    tagEn: 'Grand Palaces',
    tagTa: 'அரண்மனை அரங்குகள்',
  },
  {
    id: 'reception',
    icon: 'fas fa-champagne-glasses',
    titleEn: 'Reception Halls',
    titleTa: 'வரவேற்பு அரங்குகள்',
    countEn: '85+ Premium Venues',
    countTa: '85+ பிரீமியம் அரங்குகள்',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&q=80',
    tagEn: 'Luxury Banquets',
    tagTa: 'ஆடம்பர மண்டபங்கள்',
  },
  {
    id: 'engagement',
    icon: 'fas fa-gem',
    titleEn: 'Engagement Mandapams',
    titleTa: 'நிச்சயதார்த்த மண்டபங்கள்',
    countEn: '60+ Boutique Venues',
    countTa: '60+ சிறப்பு மண்டபங்கள்',
    image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&q=80',
    tagEn: 'Intimate Spaces',
    tagTa: 'அழகிய அரங்குகள்',
  },
  {
    id: 'birthday',
    icon: 'fas fa-cake-candles',
    titleEn: 'Birthday & Party Halls',
    titleTa: 'பிறந்தநாள் & பார்ட்டி ஹால்கள்',
    countEn: '90+ Celebration Venues',
    countTa: '90+ கொண்டாட்ட அரங்குகள்',
    image: 'https://images.unsplash.com/photo-1478146059778-26028b07395a?w=600&q=80',
    tagEn: 'Mini Halls & Lawns',
    tagTa: 'மினி ஹால்கள்',
  },
  {
    id: 'conference',
    icon: 'fas fa-building',
    titleEn: 'Corporate Conferences',
    titleTa: 'கார்ப்பரேட் மாநாடுகள்',
    countEn: '40+ Executive Venues',
    countTa: '40+ கார்ப்பரேட் அரங்குகள்',
    image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=600&q=80',
    tagEn: 'AV Enabled Arenas',
    tagTa: 'நவீன வசதிகள்',
  },
  {
    id: 'outdoor',
    icon: 'fas fa-tree',
    titleEn: 'Outdoor Garden Lawns',
    titleTa: 'வெளிப்புற புல்வெளி அரங்குகள்',
    countEn: '35+ Scenic Lawns',
    countTa: '35+ திறந்தவெளி அரங்குகள்',
    image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&q=80',
    tagEn: 'Open Air Arenas',
    tagTa: 'இயற்கை சூழல்',
  },
];

export default function Categories() {
  const { lang, t } = useLanguage();
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const lineRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // 1. Header staggered GSAP entrance reveal
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current.children,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: headerRef.current,
              start: 'top 90%',
            },
          }
        );
      }

      // 2. Animated Gold Line Divider Expand
      if (lineRef.current) {
        gsap.fromTo(
          lineRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: lineRef.current,
              start: 'top 90%',
            },
          }
        );
      }

      // 3. Early Trigger Horizontal GSAP Motion
      // Starts as soon as scrolling slightly above the section (top 95%)
      // Scroll Down -> Moves completely Right to Left (0 -> -totalDistance)
      // Scroll Up   -> Moves completely Left to Right (-totalDistance -> 0)
      if (trackRef.current && sectionRef.current) {
        const track = trackRef.current;
        const containerWidth = track.parentElement?.clientWidth || window.innerWidth;
        const totalDistance = Math.max(track.scrollWidth - containerWidth + 120, 350);

        gsap.fromTo(
          track,
          { x: 0 },
          {
            x: -totalDistance,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 95%',
              end: 'bottom 10%',
              scrub: 1,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleCardClick = () => {
    window.location.href = '/explore';
  };

  return (
    <section id="categories" ref={sectionRef} className="categories-dark-section">
      {/* South Indian Temple Arch Watermark Backdrop */}
      <div className="categories-arch-watermark" />

      {/* Radial Gold Ambient Glow */}
      <div className="categories-gold-glow" />

      <div className="container">
        {/* Editorial Header */}
        <div ref={headerRef} className="categories-intro-header">
          <span className="categories-eyebrow">
            <i className="fas fa-crown" /> {t('categories.label')}
          </span>

          <h2 className="categories-headline">
            {t('categories.title')}
          </h2>

          <p className="categories-subtitle">
            {t('categories.sub')}
          </p>

          <div ref={lineRef} className="categories-gold-divider" />
        </div>
      </div>

      {/* Single-Line Compact Category Cards Horizontal Rail Track */}
      <div className="categories-track-viewport">
        <div className="categories-single-line-track" ref={trackRef}>
          {CATEGORIES.map((cat) => (
            <div
              className="category-luxury-card"
              key={cat.id}
              tabIndex={0}
              role="button"
              onClick={handleCardClick}
              onKeyDown={(e) => { if (e.key === 'Enter') handleCardClick(); }}
            >
              <div className="category-image-wrap">
                <img src={cat.image} alt={lang === 'ta' ? cat.titleTa : cat.titleEn} loading="lazy" />
                <div className="category-dark-overlay" />
              </div>

              {/* Tag Badge Top Left */}
              <span className="category-tag-badge">
                {lang === 'ta' ? cat.tagTa : cat.tagEn}
              </span>

              {/* Glass Arrow Button Top Right */}
              <div className="category-action-arrow">
                <i className="fas fa-arrow-right" />
              </div>

              <div className="category-luxury-content">
                <div className="category-icon-badge">
                  <i className={cat.icon} />
                </div>
                <h3 className="category-luxury-title">
                  {lang === 'ta' ? cat.titleTa : cat.titleEn}
                </h3>
                <span className="category-luxury-count">
                  {lang === 'ta' ? cat.countTa : cat.countEn}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
