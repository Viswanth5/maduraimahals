import { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '../context/LanguageContext';
import './Header.css';

export default function Header() {
  const { lang, setLang, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: t('nav.featured'), href: '#featured' },
    { label: t('nav.categories'), href: '#categories' },
    { label: t('nav.explore'), href: '/explore' },
    { label: t('nav.gallery'), href: '#venues' },
    { label: t('nav.testimonials'), href: '#testimonials' },
  ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = useCallback((href, e) => {
    if (e) e.preventDefault();
    setMobileOpen(false);
    document.body.style.overflow = '';

    if (href.startsWith('/')) {
      if (window.location.pathname !== href) {
        window.history.pushState({}, '', href);
        window.dispatchEvent(new Event('popstate'));
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      if (window.location.pathname !== '/') {
        window.history.pushState({}, '', '/' + href);
        window.dispatchEvent(new Event('popstate'));
        setTimeout(() => {
          const el = document.querySelector(href);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      } else {
        const el = document.querySelector(href);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, []);

  const toggleMobile = useCallback(() => {
    setMobileOpen(prev => {
      document.body.style.overflow = !prev ? 'hidden' : '';
      return !prev;
    });
  }, []);

  const toggleLanguage = () => {
    setLang(lang === 'en' ? 'ta' : 'en');
  };

  const handleLogoClick = (e) => {
    e.preventDefault();
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
      window.dispatchEvent(new Event('popstate'));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Mobile Menu Overlay */}
      <div className={`mobile-overlay${mobileOpen ? ' active' : ''}`}>
        <div className="mobile-overlay-bg" onClick={toggleMobile} />
        <nav className="mobile-nav">
          <div className="mobile-nav-header">
            <div className="logo" onClick={handleLogoClick} style={{ cursor: 'pointer' }}>
              Madurai<span>Mahals</span>
            </div>
            <button className="mobile-close" onClick={toggleMobile} aria-label="Close menu">
              <i className="fas fa-times" />
            </button>
          </div>
          {navItems.map(item => (
            <a
              key={item.href}
              href={item.href}
              className="mobile-nav-link"
              onClick={(e) => handleNavClick(item.href, e)}
            >
              {item.label}
            </a>
          ))}
          
          <button className="lang-switcher-btn mobile-lang" onClick={toggleLanguage}>
            <i className="fas fa-globe" />
            <span>{t('nav.switchLang')}</span>
          </button>

          <button className="btn-gold mobile-cta" onClick={(e) => handleNavClick('#featured', e)}>
            {t('nav.bookNow')}
          </button>
        </nav>
      </div>

      {/* Floating Glass Header */}
      <header className={`glass-header${scrolled ? ' scrolled' : ''}`} id="main-header">
        <div className="header-inner">
          <a href="/" className="logo" onClick={handleLogoClick}>
            Madurai<span>Mahals</span>
          </a>

          <nav className="nav-links">
            {navItems.map(item => (
              <a
                key={item.href}
                href={item.href}
                className="nav-link"
                onClick={(e) => handleNavClick(item.href, e)}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            {/* Language Switcher Pill */}
            <button
              className="lang-toggle-pill"
              onClick={toggleLanguage}
              title="Switch Language"
            >
              <span className={lang === 'en' ? 'active' : ''}>EN</span>
              <span className="lang-sep">|</span>
              <span className={lang === 'ta' ? 'active' : ''}>தமிழ்</span>
            </button>

            <button className="btn-book-header" onClick={(e) => handleNavClick('#featured', e)}>
              {t('nav.bookNow')}
            </button>

            <button
              className={`hamburger${mobileOpen ? ' active' : ''}`}
              onClick={toggleMobile}
              aria-label="Toggle menu"
            >
              <span /><span /><span />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}

