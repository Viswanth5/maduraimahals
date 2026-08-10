import { useEffect, useRef, useMemo } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../context/LanguageContext';
import './WhyChooseUs.css';

gsap.registerPlugin(ScrollTrigger);

export default function WhyChooseUs() {
  const { lang, t } = useLanguage();
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const statsRef = useRef(null);
  const gridRef = useRef(null);

  const stats = useMemo(() => [
    { value: '500+', label: t('whyUs.stats.verified'), icon: 'fas fa-building' },
    { value: '10,000+', label: t('whyUs.stats.events'), icon: 'fas fa-glass-cheers' },
    { value: '24/7', label: t('whyUs.stats.support'), icon: 'fas fa-headset' },
    { value: '4.9★', label: t('whyUs.stats.rating'), icon: 'fas fa-star' },
  ], [t]);

  const features = useMemo(() => [
    {
      id: 'verified',
      icon: 'fas fa-shield-alt',
      number: '01',
      title: lang === 'ta' ? 'சரிபார்க்கப்பட்ட மஹால்கள்' : '100% On-Site Verification',
      subtitle: lang === 'ta' ? 'நேரடி தர சான்றிதழ்' : 'Hand-Inspected Standards',
      desc: lang === 'ta'
        ? 'ஒவ்வொரு மஹாலும் தரம், சுகாதாரம் மற்றும் சேவை தரநிலைகளுக்காக நேரில் ஆய்வு செய்யப்பட்டு சரிபார்க்கப்படுகிறது.'
        : 'Our local Madurai auditors personally inspect hall acoustics, AC capacity, dining sanitation, and generator backup before approval.',
      checkpoints: lang === 'ta'
        ? ['நேரடி தர ஆய்வு', 'சுகாதார சான்றிதழ்', 'சேவை தரநிலைகள்']
        : ['Full Sound & AC Audit', 'Sanitation Approval', 'Backup Power Check'],
      tag: 'Audit Guarantee'
    },
    {
      id: 'price',
      icon: 'fas fa-award',
      number: '02',
      title: lang === 'ta' ? 'வெளிப்படையான கட்டணம்' : 'Zero Hidden Charges',
      subtitle: lang === 'ta' ? 'மறைமுக கட்டணமில்லை' : 'Direct Tariff Lock',
      desc: lang === 'ta'
        ? 'மறைமுக கட்டணங்கள் இன்றி நேரடி மஹால் கட்டணங்கள் மற்றும் சிறந்த சேவை வசதிகள்.'
        : 'Direct venue pricing with zero middleman commissions, hidden utility markups, or unexpected wedding day charges.',
      checkpoints: lang === 'ta'
        ? ['வெளிப்படையான விலை', 'மறைமுக கட்டணமில்லை', 'சிறந்த சேவை']
        : ['100% Direct Tariff', 'Zero Middleman Fees', 'Written Price Lock'],
      tag: 'Best Rate Contract'
    },
    {
      id: 'booking',
      icon: 'fas fa-handshake',
      number: '03',
      title: lang === 'ta' ? 'நேரடி மஹால் முன்பதிவு' : 'Direct Venue Connection',
      subtitle: lang === 'ta' ? 'உடனடி தொடர்பு' : 'Official Date Confirmation',
      desc: lang === 'ta'
        ? 'தரகர்கள் இன்றி நேரடியாக மஹால் மேலாளர்களுடன் தொடர்பு கொண்டு முன்பதிவு செய்யுங்கள்.'
        : 'Connect directly with verified hall owners and managers to secure auspicious Subha Muhurtham dates with official receipts.',
      checkpoints: lang === 'ta'
        ? ['நேரடி முன்பதிவு', 'உடனடி உறுதிப்படுத்தல்', 'பாதுகாப்பான முறை']
        : ['Direct Manager Chat', 'Instant Slip Generation', 'Verified Deposit'],
      tag: 'Instant Lock'
    },
    {
      id: 'heritage',
      icon: 'fas fa-place-of-worship',
      number: '04',
      title: lang === 'ta' ? 'உள்ளூர் பாரம்பரிய அறிவு' : 'Madurai Heritage Expertise',
      subtitle: lang === 'ta' ? 'பாரம்பரிய வழிகாட்டுதல்' : 'Cultural Muhurtham Guide',
      desc: lang === 'ta'
        ? 'மதுரையின் திருமண பாரம்பரியங்கள், உணவு உபசரிப்பு மற்றும் சுப முகூர்த்த நாட்களின் ஆழமான அறிவு.'
        : 'Deep understanding of traditional Madurai wedding protocols, banana leaf dining layouts, and auspicious Muhurtham scheduling.',
      checkpoints: lang === 'ta'
        ? ['பாரம்பரிய அறிவு', 'முகூர்த்த நாட்கள்', 'உள்ளூர் வழிகாட்டுதல்']
        : ['Subha Muhurtham Calendar', 'Catering Layout Help', 'Traditional Protocol'],
      tag: 'Cultural Advisory'
    },
  ], [lang]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current.children,
          { opacity: 0, y: 25 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: headerRef.current,
              start: 'top 85%',
            },
          }
        );
      }

      if (statsRef.current) {
        gsap.fromTo(
          statsRef.current.children,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: statsRef.current,
              start: 'top 85%',
            },
          }
        );
      }

      if (gridRef.current) {
        gsap.fromTo(
          gridRef.current.children,
          { opacity: 0, y: 35 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: gridRef.current,
              start: 'top 85%',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="why-us" ref={sectionRef} className="why-us-luxury-showcase">
      <div className="why-us-bg-motif" />

      <div className="container">
        {/* Section Header */}
        <div ref={headerRef} className="why-us-editorial-header">
          <div className="why-us-crest-badge">
            <i className="fas fa-crown" />
            <span>{t('whyUs.label')}</span>
          </div>

          <h2 className="why-us-editorial-title">
            {t('whyUs.title')}
          </h2>

          <p className="why-us-editorial-sub">
            {t('whyUs.sub')}
          </p>
        </div>

        {/* Horizontal Premium Trust Bar */}
        <div ref={statsRef} className="why-us-stats-bar">
          {stats.map((st) => (
            <div key={st.label} className="why-us-stat-card">
              <div className="stat-icon-wrap">
                <i className={st.icon} />
              </div>
              <div className="stat-content">
                <span className="stat-number">{st.value}</span>
                <span className="stat-text">{st.label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Clean 4-Column Luxury Grid */}
        <div ref={gridRef} className="why-us-luxury-grid">
          {features.map((feat) => (
            <div key={feat.id} className="why-us-feature-card">
              <div className="feature-card-top">
                <span className="feature-num">{feat.number}</span>
                <span className="feature-icon-circle">
                  <i className={feat.icon} />
                </span>
              </div>

              <div className="feature-card-content">
                <span className="feature-tag">{feat.tag}</span>
                <h3 className="feature-title">{feat.title}</h3>
                <span className="feature-subtitle">{feat.subtitle}</span>
                <p className="feature-desc">{feat.desc}</p>
              </div>

              <div className="feature-checkpoints">
                {feat.checkpoints.map((cp) => (
                  <span key={cp} className="feature-cp-pill">
                    <i className="fas fa-check" />
                    <span>{cp}</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
