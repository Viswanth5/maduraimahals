import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import './Footer.css';

const VENUE_LINKS = [
  { name: 'Meenakshi Grand Hall', href: '#featured' },
  { name: 'Vaigai Garden Lawn', href: '#featured' },
  { name: 'Thirumalai Terrace', href: '#featured' },
  { name: 'Koodal Banquet Hall', href: '#featured' },
  { name: 'Nayak Heritage Palace', href: '#featured' },
];

const CATEGORY_LINKS = [
  { name: 'Wedding Mahals', href: '#categories' },
  { name: 'Reception Halls', href: '#categories' },
  { name: 'Engagement Venues', href: '#categories' },
  { name: 'Birthday Parties', href: '#categories' },
  { name: 'Conference Halls', href: '#categories' },
  { name: 'Outdoor Venues', href: '#categories' },
];

const COMPANY_LINKS = [
  'Privacy Policy',
  'Terms of Service',
];

export default function Footer({ hideNewsletter = false }) {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [visible, setVisible] = useState(false);
  const footerRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (footerRef.current) {
      observer.observe(footerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  const handleNavClick = (href, e) => {
    e.preventDefault();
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
    <footer
      id="footer"
      ref={footerRef}
      className={`premium-footer ${visible ? 'footer-visible' : ''} ${hideNewsletter ? 'no-newsletter' : ''}`}
    >
      <div className="container">
        {/* Newsletter Banner */}
        {!hideNewsletter && (
          <div className="footer-newsletter">
            <div className="newsletter-text">
              <h3>{t('footer.contactUs')}</h3>
              <p>{t('footer.tagline')}</p>
            </div>
            <form className="newsletter-form" onSubmit={handleSubscribe}>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                aria-label="Email address"
              />
              <button type="submit" className="btn-primary">
                {subscribed ? 'Subscribed!' : 'Subscribe'}
              </button>
            </form>
          </div>
        )}

        {/* Main Footer Grid */}
        <div className="footer-grid">
          <div className="footer-brand">
            <a href="/" className="footer-logo" onClick={handleLogoClick}>
              Madurai<span>Mahals</span>
            </a>
            <p>{t('footer.tagline')}</p>
            <div className="footer-socials">
              <a href="#" aria-label="Facebook"><i className="fab fa-facebook-f" /></a>
              <a href="#" aria-label="Instagram"><i className="fab fa-instagram" /></a>
              <a href="#" aria-label="YouTube"><i className="fab fa-youtube" /></a>
              <a href="#" aria-label="WhatsApp"><i className="fab fa-whatsapp" /></a>
            </div>
          </div>

          <div className="footer-col">
            <h4>{t('footer.quickLinks')}</h4>
            {VENUE_LINKS.map(link => (
              <a key={link.name} href={link.href} onClick={(e) => handleNavClick(link.href, e)}>
                <i className="fas fa-chevron-right" />
                <span>{link.name}</span>
              </a>
            ))}
          </div>

          <div className="footer-col">
            <h4>{t('nav.categories')}</h4>
            {CATEGORY_LINKS.map(link => (
              <a key={link.name} href={link.href} onClick={(e) => handleNavClick(link.href, e)}>
                <i className="fas fa-chevron-right" />
                <span>{link.name}</span>
              </a>
            ))}
          </div>

          <div className="footer-col">
            <h4>{t('footer.contactUs')}</h4>
            <a href="#">
              <i className="fas fa-map-marker-alt" />
              <span>North Masi Street, Madurai</span>
            </a>
            <a href="tel:+919876543210">
              <i className="fas fa-phone" />
              <span>+91 98765 43210</span>
            </a>
            <a href="mailto:info@maduraimahals.in">
              <i className="fas fa-envelope" />
              <span>info@maduraimahals.in</span>
            </a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <p>{t('footer.rights')}</p>
          <div className="footer-bottom-links">
            {COMPANY_LINKS.map(link => (
              <a key={link} href="#">{link}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
