import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import './Footer.css';

const VENUE_LINKS = [
  'Meenakshi Grand Hall',
  'Vaigai Garden Lawn',
  'Thirumalai Terrace',
  'Koodal Banquet Hall',
  'Nayak Heritage Palace',
];

const CATEGORY_LINKS = [
  'Wedding Mahals',
  'Reception Halls',
  'Engagement Venues',
  'Birthday Parties',
  'Conference Halls',
  'Outdoor Venues',
];

const COMPANY_LINKS = [
  'About Us',
  'Careers',
  'Blog',
  'Press',
  'Privacy Policy',
  'Terms of Service',
];

export default function Footer() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer id="footer">
      <div className="container">
        {/* Newsletter Banner */}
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

        {/* Main Grid */}
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="logo">Madurai<span>Mahals</span></div>
            <p>{t('footer.tagline')}</p>
            <div className="social-links">
              <a href="#" aria-label="Facebook"><i className="fab fa-facebook-f" /></a>
              <a href="#" aria-label="Instagram"><i className="fab fa-instagram" /></a>
              <a href="#" aria-label="YouTube"><i className="fab fa-youtube" /></a>
              <a href="#" aria-label="WhatsApp"><i className="fab fa-whatsapp" /></a>
            </div>
          </div>

          <div className="footer-col">
            <h4>{t('footer.quickLinks')}</h4>
            {VENUE_LINKS.map(link => (
              <a key={link} href="#featured">{link}</a>
            ))}
          </div>

          <div className="footer-col">
            <h4>{t('nav.categories')}</h4>
            {CATEGORY_LINKS.map(link => (
              <a key={link} href="#categories">{link}</a>
            ))}
          </div>

          <div className="footer-col">
            <h4>{t('footer.contactUs')}</h4>
            <a href="#">
              <i className="fas fa-map-marker-alt" />
              North Masi Street, Madurai
            </a>
            <a href="tel:+919876543210">
              <i className="fas fa-phone" />
              +91 98765 43210
            </a>
            <a href="mailto:info@maduraimahals.in">
              <i className="fas fa-envelope" />
              info@maduraimahals.in
            </a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <p>{t('footer.rights')}</p>
          <div className="footer-bottom-links">
            {COMPANY_LINKS.slice(4).map(link => (
              <a key={link} href="#">{link}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
