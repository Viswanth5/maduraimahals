import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './CTABanner.css';

gsap.registerPlugin(ScrollTrigger);

import { useLanguage } from '../context/LanguageContext';

export default function CTABanner() {
  const { t } = useLanguage();
  const sectionRef = useRef(null);
  const h2Ref = useRef(null);
  const pRef = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      [h2Ref, pRef, btnRef].forEach((ref, i) => {
        if (ref.current) {
          gsap.fromTo(ref.current,
            { opacity: 0, y: 45 },
            {
              opacity: 1, y: 0, duration: 1, ease: 'power3.out',
              scrollTrigger: { trigger: ref.current, start: 'top 88%' },
              delay: i * 0.12,
            }
          );
        }
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <section className="cta-banner" ref={sectionRef}>
      <div className="cta-glow" />
      <div className="cta-content">
        <h2 ref={h2Ref}>
          {t('cta.title')}
        </h2>
        <p ref={pRef}>
          {t('cta.sub')}
        </p>
        <div ref={btnRef}>
          <a href="#featured">
            <button className="btn-gold cta-action-btn">
              <i className="fas fa-crown" />
              {t('cta.btn')}
            </button>
          </a>
        </div>
      </div>
    </section>
  );
}
