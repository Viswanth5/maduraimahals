import { useEffect, useRef, useMemo } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../context/LanguageContext';
import './WhyChooseUs.css';

gsap.registerPlugin(ScrollTrigger);

export default function WhyChooseUs() {
  const { lang, t } = useLanguage();
  const sectionRef = useRef(null);
  const cardsRef = useRef([]);
  const statsRef = useRef(null);
  const counterRefs = useRef([]);

  const pillars = useMemo(() => [
    {
      num: '01',
      title: lang === 'ta' ? 'நேரடி ஆய்வு' : 'Audit Guarantee',
      desc: lang === 'ta'
        ? 'ஏசி, ஒலி அமைப்பு மற்றும் உணவுக்கூடம் நேரில் ஆய்வு செய்யப்பட்டது.'
        : 'On-site inspection of AC capacity, sound acoustics, and dining hygiene.',
      icon: 'fas fa-shield-alt',
    },
    {
      num: '02',
      title: lang === 'ta' ? 'வெளிப்படையான கட்டணம்' : 'Direct Tariff Lock',
      desc: lang === 'ta'
        ? 'தரகர் கமிஷன் இன்றி நேரடியாக மஹால் நிர்ணயித்த கட்டணங்கள்.'
        : 'Direct venue pricing with zero middleman commission or hidden charges.',
      icon: 'fas fa-award',
    },
    {
      num: '03',
      title: lang === 'ta' ? 'உடனடி உறுதி' : 'Instant Date Lock',
      desc: lang === 'ta'
        ? 'மஹால் மேலாளர்களுடன் நேரடியாக சுப முகூர்த்த தேதிகளைப் பதிவு செய்யுங்கள்.'
        : 'Direct connectivity with hall managers to secure auspicious dates instantly.',
      icon: 'fas fa-calendar-check',
    },
    {
      num: '04',
      title: lang === 'ta' ? 'மதுரைபாரம்பரியம்' : 'Heritage Advisory',
      desc: lang === 'ta'
        ? 'பாரம்பரிய மதுரை திருமண முறைகள் மற்றும் விருந்து அமைப்பு ஆலோசனைகள்.'
        : 'Expert guidance on traditional Madurai wedding protocols and dining.',
      icon: 'fas fa-compass',
    },
  ], [lang]);

  const stats = useMemo(() => [
    { target: 500, suffix: '+', label: t('whyUs.stats.verified'), icon: 'fas fa-building-circle-check' },
    { target: 10000, suffix: '+', label: t('whyUs.stats.events'), icon: 'fas fa-glass-cheers' },
    { target: 24, suffix: '/7', label: t('whyUs.stats.support'), icon: 'fas fa-headset' },
    { target: 4.9, suffix: '★', label: t('whyUs.stats.rating'), isFloat: true, icon: 'fas fa-star' }
  ], [t]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let ctx = null;

    const timer = setTimeout(() => {
      if (!sectionRef.current) return;

      ctx = gsap.context(() => {
        gsap.fromTo(
          '.simple-why-header > *',
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.simple-why-header',
              start: 'top 88%'
            }
          }
        );

        cardsRef.current.forEach((card, idx) => {
          if (!card) return;
          gsap.fromTo(
            card,
            { opacity: 0, y: 30, scale: 0.96 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.7,
              delay: idx * 0.08,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 88%',
                toggleActions: 'play none none reverse'
              }
            }
          );
        });

        if (statsRef.current && counterRefs.current.length > 0) {
          ScrollTrigger.create({
            trigger: statsRef.current,
            start: 'top 90%',
            once: true,
            onEnter: () => {
              counterRefs.current.forEach((el, index) => {
                if (!el) return;
                const stat = stats[index];
                const obj = { val: 0 };

                gsap.to(obj, {
                  val: stat.target,
                  duration: 1.8,
                  ease: 'power2.out',
                  onUpdate: () => {
                    if (stat.isFloat) {
                      el.innerText = obj.val.toFixed(1) + (stat.suffix || '');
                    } else {
                      el.innerText = Math.floor(obj.val).toLocaleString() + (stat.suffix || '');
                    }
                  }
                });
              });
            }
          });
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
  }, [pillars, stats]);

  return (
    <section id="why-us" ref={sectionRef} className="simple-why-us-section">
      <div className="simple-why-us-container">
        
        <header className="simple-why-header">
          <span className="simple-why-tag">{t('whyUs.label')}</span>
          <h2 className="simple-why-headline">{t('whyUs.title')}</h2>
          <p className="simple-why-subline">{t('whyUs.sub')}</p>
        </header>

        <div className="simple-why-cards-grid">
          {pillars.map((item, idx) => (
            <div
              key={item.num}
              ref={(el) => (cardsRef.current[idx] = el)}
              className="simple-why-card"
            >
              <div className="simple-card-top">
                <span className="simple-card-num">{item.num}</span>
                <div className="simple-card-icon">
                  <i className={item.icon} />
                </div>
              </div>
              <h3 className="simple-card-title">{item.title}</h3>
              <p className="simple-card-desc">{item.desc}</p>
            </div>
          ))}
        </div>

        <div ref={statsRef} className="simple-why-stats-bar">
          {stats.map((st, i) => (
            <div key={st.label} className="simple-stat-item">
              <i className={st.icon} />
              <div className="simple-stat-info">
                <span
                  ref={(el) => (counterRefs.current[i] = el)}
                  className="simple-stat-number"
                >
                  0
                </span>
                <span className="simple-stat-label">{st.label}</span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
