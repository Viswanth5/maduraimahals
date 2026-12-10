import { useState, useEffect, useCallback, useMemo } from 'react';
import { useLanguage } from '../context/LanguageContext';
import './OnboardingCarousel.css';

const STORAGE_KEY = 'mm_onboarding_completed';

export default function OnboardingCarousel({ isOpen, onClose, onExplore }) {
  const { lang } = useLanguage();
  const [currentStep, setCurrentStep] = useState(0);
  const [isClosing, setIsClosing] = useState(false);

  const slides = useMemo(() => [
    {
      id: 1,
      tag: lang === 'ta' ? 'அறிமுகம்' : 'DISCOVER YOUR MAHAL',
      headline: lang === 'ta'
        ? 'உங்கள் கொண்டாட்டத்திற்கான சரியான இடத்தை கண்டறியுங்கள்.'
        : 'Find the Perfect Place for Your Celebration.',
      supportingText: lang === 'ta'
        ? 'திருமணம், வரவேற்பு மற்றும் சிறப்பு நிகழ்வுகளுக்கான அழகிய மண்டபங்களை ஆராயுங்கள்.'
        : 'Explore thoughtfully selected venues for weddings, receptions, and special occasions.',
      image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1000&q=80',
      alt: 'Traditional South Indian Mahal Interior',
    },
    {
      id: 2,
      tag: lang === 'ta' ? 'அனைத்து விவரங்களும்' : 'EVERYTHING IN ONE PLACE',
      headline: lang === 'ta'
        ? 'ஒவ்வொரு விவரமும் நேர்த்தியாக இணைக்கப்பட்டுள்ளது.'
        : 'Every Detail, Thoughtfully Connected.',
      supportingText: lang === 'ta'
        ? 'மண்டப வசதிகள், அறைகள், உணவு, அலங்காரம் மற்றும் சேவைகளை ஒரே இடத்தில் பாருங்கள்.'
        : 'Explore venue facilities, rooms, catering, decoration, and entertainment options in one place.',
      image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1000&q=80',
      alt: 'Luxury Banquet Hall Setup',
    },
    {
      id: 3,
      tag: lang === 'ta' ? 'தொடங்குங்கள்' : 'MAKE IT YOURS',
      headline: lang === 'ta'
        ? 'உங்கள் கொண்டாட்டம் இங்கே தொடங்குகிறது.'
        : 'Your Celebration Begins Here.',
      supportingText: lang === 'ta'
        ? 'உங்கள் குடும்பத்திற்கும், சுப நிகழ்விற்கும், வரவு செலவிற்கும் ஏற்ற சிறந்த மண்டபத்தை தேர்வு செய்யுங்கள்.'
        : 'Discover a venue that feels right for your family, your occasion, and your budget.',
      image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1000&q=80',
      alt: 'Grand Celebrations Venue',
    },
  ], [lang]);

  const handleFinish = useCallback((shouldNavigate = false) => {
    try {
      localStorage.setItem(STORAGE_KEY, 'true');
    } catch {
      // Handle fallback if localStorage is blocked
    }
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      setCurrentStep(0);
      if (onClose) onClose();
      if (shouldNavigate && onExplore) {
        onExplore();
      }
    }, 350);
  }, [onClose, onExplore]);

  const handleNext = useCallback(() => {
    if (currentStep < slides.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      handleFinish(true);
    }
  }, [currentStep, slides.length, handleFinish]);

  const handleSkip = useCallback(() => {
    handleFinish(false);
  }, [handleFinish]);

  // Keyboard accessibility
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleSkip();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        if (currentStep > 0) setCurrentStep((prev) => prev - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentStep, handleSkip, handleNext]);

  if (!isOpen) return null;

  const currentSlide = slides[currentStep];
  const isLastStep = currentStep === slides.length - 1;

  return (
    <div
      className={`onboarding-modal-overlay${isClosing ? ' is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-headline"
    >
      <div className="onboarding-backdrop" onClick={handleSkip} />

      <div className="onboarding-modal-card">
        {/* Close Button Top Right */}
        <button
          className="onboarding-close-btn"
          onClick={handleSkip}
          aria-label={lang === 'ta' ? 'மூடு' : 'Close onboarding'}
        >
          <i className="fas fa-times" />
        </button>

        {/* Split Grid */}
        <div className="onboarding-split-layout">
          {/* Left Media Col */}
          <div className="onboarding-media-col">
            {slides.map((slide, idx) => (
              <div
                key={slide.id}
                className={`onboarding-img-layer${idx === currentStep ? ' active' : ''}`}
              >
                <img src={slide.image} alt={slide.alt} loading="lazy" />
                <div className="onboarding-img-gradient" />
              </div>
            ))}

            <div className="onboarding-brand-badge">
              <i className="fas fa-gopuram" />
              <span>MaduraiMahals</span>
            </div>
          </div>

          {/* Right Content Col */}
          <div className="onboarding-content-col">
            <div className="onboarding-content-inner">
              <div className="onboarding-eyebrow">
                <span className="onboarding-badge-dot" />
                <span>{currentSlide.tag}</span>
              </div>

              <h2 id="onboarding-headline" className="onboarding-headline">
                {currentSlide.headline}
              </h2>

              <p className="onboarding-support-text">
                {currentSlide.supportingText}
              </p>
            </div>

            {/* Bottom Actions Row */}
            <div className="onboarding-footer-row">
              {/* Pagination Dots */}
              <div
                className="onboarding-pagination"
                role="tablist"
                aria-label="Onboarding Progress"
              >
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    className={`onboarding-dot${idx === currentStep ? ' active' : ''}`}
                    onClick={() => setCurrentStep(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    role="tab"
                    aria-selected={idx === currentStep}
                  />
                ))}
              </div>

              {/* Action Buttons */}
              <div className="onboarding-btn-group">
                <button
                  className="onboarding-btn-secondary"
                  onClick={handleSkip}
                >
                  {lang === 'ta' ? 'தவிர்க்க' : 'Skip'}
                </button>

                {isLastStep ? (
                  <button
                    className="onboarding-btn-primary"
                    onClick={() => handleFinish(true)}
                  >
                    <span>{lang === 'ta' ? 'மஹால்களை பார்க்க' : 'Explore Mahals'}</span>
                    <i className="fas fa-arrow-right" />
                  </button>
                ) : (
                  <button
                    className="onboarding-btn-primary"
                    onClick={handleNext}
                  >
                    <span>{lang === 'ta' ? 'அடுத்து' : 'Next'}</span>
                    <i className="fas fa-chevron-right" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
