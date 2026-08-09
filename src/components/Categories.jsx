import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../context/LanguageContext';
import './Categories.css';

gsap.registerPlugin(ScrollTrigger);

const CATEGORIES = [
  {
    icon: 'fas fa-ring',
    title: 'Wedding Mahals',
    count: '120+ Venues',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=500&q=80',
    color: '#0B3B2D',
  },
  {
    icon: 'fas fa-champagne-glasses',
    title: 'Reception',
    count: '85+ Venues',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=500&q=80',
    color: '#D4AF37',
  },
  {
    icon: 'fas fa-gem',
    title: 'Engagement',
    count: '60+ Venues',
    image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=500&q=80',
    color: '#0F5340',
  },
  {
    icon: 'fas fa-cake-candles',
    title: 'Birthday',
    count: '90+ Venues',
    image: 'https://images.unsplash.com/photo-1478146059778-26028b07395a?w=500&q=80',
    color: '#E5C96B',
  },
  {
    icon: 'fas fa-building',
    title: 'Conference',
    count: '40+ Venues',
    image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=500&q=80',
    color: '#17704F',
  },
  {
    icon: 'fas fa-tree',
    title: 'Outdoor Venue',
    count: '35+ Venues',
    image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=500&q=80',
    color: '#B8941F',
  },
];

export default function Categories() {
  const { t } = useLanguage();
  const headerRef = useRef(null);
  const cardsRef = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(headerRef.current,
          { opacity: 0, y: 50 },
          {
            opacity: 1, y: 0, duration: 1, ease: 'power3.out',
            scrollTrigger: { trigger: headerRef.current, start: 'top 85%' },
          }
        );
      }

      cardsRef.current.forEach((el, i) => {
        if (el) {
          gsap.fromTo(el,
            { opacity: 0, y: 50, scale: 0.95 },
            {
              opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out',
              scrollTrigger: { trigger: el, start: 'top 88%' },
              delay: i * 0.08,
            }
          );
        }
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <section id="categories" className="section-pad categories-section">
      <div className="container">
        <div ref={headerRef} style={{ textAlign: 'center', marginBottom: 'var(--space-7)' }}>
          <p className="section-label center">{t('categories.label')}</p>
          <h2 className="section-title" style={{ marginBottom: '16px' }}>
            {t('categories.title')}
          </h2>
          <p className="section-sub" style={{ margin: '0 auto' }}>
            {t('categories.sub')}
          </p>
        </div>

        <div className="categories-grid">
          {CATEGORIES.map((cat, i) => (
            <div
              className="category-card"
              key={cat.title}
              ref={el => { cardsRef.current[i] = el; }}
            >
              <div className="category-image">
                <img src={cat.image} alt={cat.title} loading="lazy" />
                <div className="category-overlay" />
              </div>
              <div className="category-content">
                <div className="category-icon" style={{ background: cat.color }}>
                  <i className={cat.icon} />
                </div>
                <h3 className="category-title">{cat.title}</h3>
                <span className="category-count">{cat.count}</span>
              </div>
              <div className="category-arrow">
                <i className="fas fa-arrow-right" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
