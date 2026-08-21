import React from 'react';
import { useVenue } from '../../context/VenueContext';

export default function OwnerOnboardingBanner({ onOpenOnboarding }) {
  const { currentVenue } = useVenue();

  const isComplete = currentVenue.onboardingComplete === true;
  const currentStep = currentVenue.onboardingStep || 1;

  if (isComplete) return null;

  return (
    <div className="onboarding-progress-banner">
      <div className="banner-info-left">
        <div className="banner-badge-icon">
          <i className="fas fa-tasks" />
        </div>
        <div>
          <h4 className="banner-title">
            Complete Your Venue Profile ({currentVenue.name || 'My Mahal'})
          </h4>
          <p className="banner-sub">
            Step {currentStep} of 12 completed. Add your rooms, catering, decoration, pricing, and images to activate your venue on MaduraiMahals.
          </p>
        </div>
      </div>
      
      <button className="banner-resume-btn" onClick={() => onOpenOnboarding(currentStep)}>
        <i className="fas fa-edit" />
        <span>Resume Setup (Step {currentStep})</span>
      </button>
    </div>
  );
}
