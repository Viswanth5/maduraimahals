import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../context/LanguageContext';
import './Testimonials.css';

gsap.registerPlugin(ScrollTrigger);

const TESTIMONIALS = [
  {
    text: "Our wedding at Meenakshi Grand Hall was beyond anything we imagined. The pillars, the lighting, the food — every detail was perfect. MaduraiMahals made us feel like true royalty.",
    author: 'Divya & Karthik',
    role: 'Wedding · Dec 2025',
    rating: 5,
    avatar: 'D',
    color: '#0B3B2D',
  },
  {
    text: "We flew in from Singapore for our daughter's seemantham. The team handled everything — from the traditional kolam at the entrance to the nadaswaram music. Absolutely authentic.",
    author: 'Lakshmi & Sundaram',
    role: 'Seemantham · Oct 2025',
    rating: 5,
    avatar: 'L',
    color: '#D4AF37',
  },
  {
    text: "The virtual tour on the website helped us decide instantly. Booking was seamless, and the real venue exceeded every expectation. World-class service rooted in Madurai's warmth.",
    author: 'Priya & Arvind',
    role: 'Reception · Feb 2026',
    rating: 5,
    avatar: 'P',
    color: '#0F5340',
  },
  {
    text: "We hosted our company's annual gala at Koodal Banquet. The AV setup was top-notch, catering was exceptional, and the ambiance left every guest impressed. Highly recommended.",
    author: 'Rajesh Kumar',
    role: 'Corporate Event · Jan 2026',
    rating: 5,
    avatar: 'R',
    color: '#17704F',
  },
  {
    text: "The garden lawn was magical for our sangeet. The fairy lights, the fountain, everything felt like a dream. Our guests are still talking about it months later.",
    author: 'Meena & Vijay',
    role: 'Sangeet · Mar 2026',
    rating: 5,
    avatar: 'M',
    color: '#B8941F',
  },
  {
    text: "Direct tariff locking saved us over ₹40,000 in agent fees! Working directly with the mahal management gave us total peace of mind.",
    author: 'Anand & Swetha',
    role: 'Engagement · Apr 2026',
    rating: 5,
    avatar: 'A',
    color: '#0B3B2D',
  },
];

// Duplicated list for 100% seamless infinite marquee loop
const INFINITE_TESTIMONIALS = [...TESTIMONIALS, ...TESTIMONIALS];

export default function Testimonials() {
  const { t } = useLanguage();
  const sectionRef = useRef(null);
  const headerRef = useRef(null);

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
            { opacity: 0, y: 25 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              stagger: 0.1,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: headerRef.current,
                start: 'top 88%',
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
          // Safe unmount
        }
      }
    };
  }, []);

  return (
    <section id="testimonials" ref={sectionRef} className="testi-gsap-section">
      <div className="container">
        <div ref={headerRef} className="testi-intro-header">
          <span className="testi-label-pill">
            <i className="fas fa-quote-left" /> {t('testimonials.label')}
          </span>
          <h2 className="testi-headline">
            {t('testimonials.title')}
          </h2>
          <p className="testi-subline">
            {t('testimonials.sub')}
          </p>
        </div>
      </div>

      {/* Continuous Infinite Moving Marquee Track */}
      <div className="testi-track-viewport">
        <div className="testi-infinite-track">
          {INFINITE_TESTIMONIALS.map((item, idx) => (
            <article key={idx} className="testi-luxury-card">
              <div className="testi-card-top">
                <div className="testi-stars">
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <i key={i} className="fas fa-star" />
                  ))}
                </div>
                <i className="fas fa-quote-right card-quote-watermark" />
              </div>

              <p className="testi-quote-text">&ldquo;{item.text}&rdquo;</p>

              <div className="testi-author-row">
                <div className="testi-avatar-circle" style={{ background: item.color }}>
                  {item.avatar}
                </div>
                <div className="testi-author-meta">
                  <h4 className="testi-author-name">{item.author}</h4>
                  <span className="testi-author-role">{item.role}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
