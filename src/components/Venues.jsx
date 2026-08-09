import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './Venues.css';

gsap.registerPlugin(ScrollTrigger);

const GALLERY_IMAGES = [
  { src: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=500&q=80', label: 'Grand Hall', span: 'tall' },
  { src: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=500&q=80', label: 'Mandapam' },
  { src: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=500&q=80', label: 'Garden' },
  { src: 'https://images.unsplash.com/photo-1478146059778-26028b07395a?w=500&q=80', label: 'Terrace', span: 'wide' },
  { src: 'https://images.unsplash.com/photo-1510076857177-7470076d4098?w=500&q=80', label: 'Dining' },
  { src: 'https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=500&q=80', label: 'Décor' },
  { src: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=500&q=80', label: 'Stage', span: 'tall' },
  { src: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=500&q=80', label: 'Entrance' },
];

import { useLanguage } from '../context/LanguageContext';

export default function Venues() {
  const { t } = useLanguage();
  const headerRef = useRef(null);
  const gridRef = useRef(null);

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

      if (gridRef.current) {
        const items = gridRef.current.querySelectorAll('.gallery-item');
        items.forEach((el, i) => {
          gsap.fromTo(el,
            { opacity: 0, y: 40, scale: 0.95 },
            {
              opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'power3.out',
              scrollTrigger: { trigger: el, start: 'top 90%' },
              delay: i * 0.06,
            }
          );
        });
      }
    });
    return () => ctx.revert();
  }, []);

  return (
    <section id="venues" className="section-pad gallery-section">
      <div className="container">
        <div ref={headerRef} style={{ textAlign: 'center', marginBottom: 'var(--space-7)' }}>
          <p className="section-label center">{t('venues.label')}</p>
          <h2 className="section-title">
            {t('venues.title')}
          </h2>
          <p className="section-sub" style={{ margin: '0 auto' }}>
            {t('venues.sub')}
          </p>
        </div>

        <div className="gallery-masonry" ref={gridRef}>
          {GALLERY_IMAGES.map((img, i) => (
            <div
              className={`gallery-item ${img.span || ''}`}
              key={i}
            >
              <img src={img.src} alt={img.label} loading="lazy" />
              <div className="gallery-hover">
                <span className="gallery-label">{img.label}</span>
                <i className="fas fa-expand" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
