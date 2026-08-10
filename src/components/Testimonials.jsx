import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import { useLanguage } from '../context/LanguageContext';
import 'swiper/css';
import 'swiper/css/pagination';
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
];

export default function Testimonials() {
  const { t } = useLanguage();
  const headerRef = useRef(null);
  const swiperRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Header staggered reveal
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

      // Swiper container smooth entrance
      if (swiperRef.current) {
        gsap.fromTo(
          swiperRef.current,
          { opacity: 0, y: 45, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: swiperRef.current,
              start: 'top 88%',
            },
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);


  return (
    <section id="testimonials" className="section-pad testi-section">
      <div className="container">
        <div ref={headerRef} style={{ textAlign: 'center' }}>
          <p className="section-label center">{t('testimonials.label')}</p>
          <h2 className="section-title">
            {t('testimonials.title')}
          </h2>
          <p className="section-sub" style={{ margin: '0 auto' }}>
            {t('testimonials.sub')}
          </p>
        </div>

        <div className="testi-carousel-wrap" ref={swiperRef}>
          <Swiper
            modules={[Autoplay, Pagination]}
            slidesPerView={1}
            spaceBetween={24}
            loop
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            speed={700}
            breakpoints={{
              640: { slidesPerView: 1 },
              768: { slidesPerView: 2 },
              1100: { slidesPerView: 3 },
            }}
            className="testi-swiper"
          >
            {TESTIMONIALS.map((t) => (
              <SwiperSlide key={t.author}>
                <div className="testi-card">
                  <div className="testi-stars">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <i key={i} className="fas fa-star" />
                    ))}
                  </div>
                  <p className="testi-text">&ldquo;{t.text}&rdquo;</p>
                  <div className="testi-author">
                    <div className="testi-avatar" style={{ background: t.color }}>
                      {t.avatar}
                    </div>
                    <div>
                      <div className="testi-name">{t.author}</div>
                      <div className="testi-role">{t.role}</div>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  );
}
