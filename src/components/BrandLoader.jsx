import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import './BrandLoader.css';

export default function BrandLoader({ loading = false, onFinished }) {
  const { lang } = useLanguage();
  const [visible, setVisible] = useState(true);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    let fadeTimer;
    let finishTimer;

    // Minimum display duration (1000ms) for an elegant hospitality feel
    const minTimer = setTimeout(() => {
      if (!loading) {
        setFadingOut(true);
        fadeTimer = setTimeout(() => {
          setVisible(false);
          if (onFinished) onFinished();
        }, 600);
      }
    }, 1000);

    // Safety fallback timeout (2500ms max) to prevent indefinite loader state
    const safetyTimer = setTimeout(() => {
      setFadingOut(true);
      finishTimer = setTimeout(() => {
        setVisible(false);
        if (onFinished) onFinished();
      }, 600);
    }, 2500);

    return () => {
      clearTimeout(minTimer);
      clearTimeout(safetyTimer);
      if (fadeTimer) clearTimeout(fadeTimer);
      if (finishTimer) clearTimeout(finishTimer);
    };
  }, [loading, onFinished]);

  if (!visible) return null;

  return (
    <div
      className={`brand-loader-overlay${fadingOut ? ' fade-out' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading MaduraiMahals"
    >
      <div className="brand-loader-card">
        {/* Emblem Motif */}
        <div className="brand-loader-emblem">
          <i className="fas fa-gopuram" />
        </div>

        {/* Brand Mark */}
        <div className="brand-loader-logo">
          Madurai<span>Mahals</span>
        </div>

        {/* Brand Tagline */}
        <p className="brand-loader-tagline">
          {lang === 'ta' ? 'கொண்டாட்டங்களின் தொடக்கம்' : 'Celebrations Begin Here'}
        </p>

        {/* Thin Gold Loading Bar */}
        <div className="brand-loader-progress-track">
          <div className="brand-loader-progress-bar" />
        </div>
      </div>
    </div>
  );
}
