import { useState, useEffect, useCallback, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../auth/AuthContext';
import './Header.css';

export default function Header() {
  const { lang, setLang, t } = useLanguage();
  const { user, profile, role, isAuthenticated, isOwner, signOut } = useAuth();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const dropdownRef = useRef(null);

  const navItems = [
    { label: t('nav.featured'), href: '#featured' },
    { label: t('nav.categories'), href: '#categories' },
    { label: t('nav.explore'), href: '/explore' },
    { label: t('nav.gallery'), href: '#venues' },
    { label: t('nav.testimonials'), href: '#testimonials' },
  ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = useCallback((href, e) => {
    if (e) e.preventDefault();
    setMobileOpen(false);
    setUserDropdownOpen(false);
    document.body.style.overflow = '';

    if (href.startsWith('/')) {
      if (window.location.pathname + window.location.search !== href) {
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

  const handleSignOut = async (e) => {
    if (e) e.preventDefault();
    setUserDropdownOpen(false);
    setMobileOpen(false);
    await signOut();
    window.history.pushState({}, '', '/');
    window.dispatchEvent(new Event('popstate'));
  };

  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';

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

          <div style={{ margin: '16px 0', borderTop: '1px solid rgba(212, 175, 55, 0.2)', paddingTop: '16px' }}>
            {isAuthenticated ? (
              <>
                {isOwner ? (
                  <button
                    className="mobile-nav-link"
                    style={{ color: '#D4AF37', fontWeight: 600, textAlign: 'left', fontSize: '1.15rem' }}
                    onClick={(e) => handleNavClick('/owner/dashboard', e)}
                  >
                    <i className="fas fa-chart-line" style={{ marginRight: 8 }} /> {t('auth.ownerDashboard')}
                  </button>
                ) : (
                  <button
                    className="mobile-nav-link"
                    style={{ color: '#D4AF37', fontWeight: 600, textAlign: 'left', fontSize: '1.15rem' }}
                    onClick={(e) => handleNavClick('/customer', e)}
                  >
                    <i className="fas fa-user-circle" style={{ marginRight: 8 }} /> {t('auth.customerDashboard')}
                  </button>
                )}

                <button
                  className="mobile-nav-link"
                  style={{ color: '#E53E3E', fontWeight: 500, textAlign: 'left', fontSize: '1rem', marginTop: 8 }}
                  onClick={handleSignOut}
                >
                  <i className="fas fa-sign-out-alt" style={{ marginRight: 8 }} /> {t('auth.signOut')} ({displayName})
                </button>
              </>
            ) : (
              <button
                className="mobile-nav-link"
                style={{ color: '#D4AF37', fontWeight: 600, textAlign: 'left', fontSize: '1.15rem' }}
                onClick={(e) => handleNavClick('/login', e)}
              >
                <i className="fas fa-sign-in-alt" style={{ marginRight: 8 }} /> {t('auth.signInBtn')}
              </button>
            )}
          </div>

          <button className="lang-switcher-btn mobile-lang" onClick={toggleLanguage}>
            <i className="fas fa-globe" />
            <span>{t('nav.switchLang')}</span>
          </button>

          <button className="btn-gold mobile-cta" onClick={(e) => handleNavClick('#featured', e)}>
            {t('nav.bookNow')}
          </button>
        </nav>
      </div>

      <header className={`glass-header${scrolled ? ' scrolled' : ''}${lang === 'ta' ? ' lang-ta' : ''}`} id="main-header">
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
              title="Switch Language / மொழியை மாற்ற"
            >
              <span className={lang === 'en' ? 'active' : ''}>EN</span>
              <span className="lang-sep">|</span>
              <span className={lang === 'ta' ? 'active' : ''}>தமிழ்</span>
            </button>

            {/* Authenticated User Dropdown OR Sign In CTA */}
            {isAuthenticated ? (
              <div className="header-user-dropdown" ref={dropdownRef}>
                <button
                  className="header-user-pill"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  title={displayName}
                >
                  <div className="header-user-avatar">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                  <span className="header-user-name">{displayName}</span>
                  <i className="fas fa-chevron-down" style={{ fontSize: '0.65rem', color: '#D4AF37' }} />
                </button>

                {userDropdownOpen && (
                  <div className="header-user-menu">
                    <div style={{ padding: '8px 12px 10px', borderBottom: '1px solid #F0ECE4' }}>
                      <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#1A202C' }}>{displayName}</div>
                      <div style={{ fontSize: '0.74rem', color: '#718096' }}>{user?.email}</div>
                      <div style={{
                        display: 'inline-block',
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        background: 'rgba(212, 175, 55, 0.15)',
                        color: '#AA8010',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        marginTop: '4px'
                      }}>
                        {role === 'mahal_owner' ? 'Mahal Owner' : role === 'admin' ? 'Admin' : 'Customer'}
                      </div>
                    </div>

                    {isOwner ? (
                      <>
                        <button
                          className="header-user-menu-item"
                          onClick={(e) => handleNavClick('/owner/dashboard', e)}
                        >
                          <i className="fas fa-chart-line" />
                          <span>{t('auth.ownerDashboard')}</span>
                        </button>
                        <button
                          className="header-user-menu-item"
                          onClick={(e) => handleNavClick('/owner/dashboard?tab=my-mahal', e)}
                        >
                          <i className="fas fa-hotel" />
                          <span>My Mahal Details</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="header-user-menu-item"
                          onClick={(e) => handleNavClick('/customer', e)}
                        >
                          <i className="fas fa-calendar-check" />
                          <span>{t('auth.myBookings')}</span>
                        </button>
                        <button
                          className="header-user-menu-item"
                          onClick={(e) => handleNavClick('/customer?tab=profile', e)}
                        >
                          <i className="fas fa-user-cog" />
                          <span>{t('auth.myProfile')}</span>
                        </button>
                      </>
                    )}

                    <button
                      className="header-user-menu-item signout-item"
                      onClick={handleSignOut}
                    >
                      <i className="fas fa-sign-out-alt" />
                      <span>{t('auth.signOut')}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <a
                href="/login"
                onClick={(e) => handleNavClick('/login', e)}
                className="btn-header-signin"
              >
                <i className="fas fa-user-circle" />
                <span>{t('auth.signInBtn')}</span>
              </a>
            )}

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
