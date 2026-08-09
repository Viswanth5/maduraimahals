import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../context/LanguageContext';
import './WhyChooseUs.css';

gsap.registerPlugin(ScrollTrigger);

const FEATURES = [
  {
    icon: 'fas fa-shield-check',
    title: 'Verified Mahals',
    desc: 'Every venue is personally inspected and verified for quality, hygiene, and service standards.',
  },
  {
    icon: 'fas fa-tag',
    title: 'Lowest Price Guarantee',
    desc: 'Get the best prices with transparent pricing. Found it cheaper? We\'ll match it.',
  },
  {
    icon: 'fas fa-headset',
    title: '24×7 Support',
    desc: 'Dedicated event managers available round the clock to assist with every detail.',
  },
  {
    icon: 'fas fa-bolt',
    title: 'Instant Booking',
    desc: 'Book your venue in seconds with real-time availability and instant confirmation.',
  },
];

export default function WhyChooseUs() {
  const { t } = useLanguage();
  const headerRef = useRef(null);
  const statsRef = useRef([]);
  const featuresRef = useRef([]);
  const countersAnimated = useRef(false);

  const stats = [
    { value: 500, suffix: '+', label: t('whyUs.stats.verified') },
    { value: 10000, suffix: '+', label: t('whyUs.stats.events') },
    { value: 24, suffix: '/7', label: t('whyUs.stats.support') },
    { value: 4.9, suffix: '★', label: t('whyUs.stats.rating'), isDecimal: true },
  ];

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

      statsRef.current.forEach((el, i) => {
        if (!el) return;

        gsap.fromTo(el,
          { opacity: 0, y: 40 },
          {
            opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              onEnter: () => {
                if (countersAnimated.current) return;
                countersAnimated.current = true;

                statsRef.current.forEach((statEl, j) => {
                  if (!statEl) return;
                  const item = stats[j];
                  const numEl = statEl.querySelector('.stat-value');
                  if (!numEl) return;

                  gsap.to({ val: 0 }, {
                    val: item.value,
                    duration: 2,
                    ease: 'power2.out',
                    delay: j * 0.15,
                    onUpdate: function () {
                      const v = this.targets()[0].val;
                      if (item.isDecimal) {
                        numEl.textContent = v.toFixed(1) + item.suffix;
                      } else if (item.value >= 1000) {
                        numEl.textContent = Math.round(v).toLocaleString('en-IN') + item.suffix;
                      } else {
                        numEl.textContent = Math.round(v) + item.suffix;
                      }
                    },
                  });
                });
              },
            },
            delay: i * 0.1,
          }
        );
      });

      featuresRef.current.forEach((el, i) => {
        if (el) {
          gsap.fromTo(el,
            { opacity: 0, y: 50 },
            {
              opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
              scrollTrigger: { trigger: el, start: 'top 88%' },
              delay: i * 0.1,
            }
          );
        }
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <section id="why-us" className="section-pad why-section">
      <div className="container">
        <div ref={headerRef} style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <p className="section-label center">{t('whyUs.label')}</p>
          <h2 className="section-title">
            {t('whyUs.title')}
          </h2>
          <p className="section-sub" style={{ margin: '0 auto' }}>
            {t('whyUs.sub')}
          </p>
        </div>

        {/* Animated Statistics */}
        <div className="stats-row">
          {stats.map((stat, i) => (
            <div
              className="stat-item"
              key={stat.label}
              ref={el => { statsRef.current[i] = el; }}
            >
              <div className="stat-value">0</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Feature Cards */}
        <div className="features-grid">
          {FEATURES.map((feature, i) => (
            <div
              className="feature-card"
              key={feature.title}
              ref={el => { featuresRef.current[i] = el; }}
            >
              <div className="feature-icon-wrap">
                <i className={feature.icon} />
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-desc">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
