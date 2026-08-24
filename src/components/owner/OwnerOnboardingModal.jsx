import React, { useState, useEffect } from 'react';
import { useVenue } from '../../context/VenueContext';
import { useAuth } from '../../auth/AuthContext';
import './OwnerDashboard.css';

export default function OwnerOnboardingModal({ isOpen, onClose, initialStep = 1 }) {
  const { currentVenue, updateCurrentVenue } = useVenue();
  const { user, profile, ownerProfile } = useAuth();

  const [currentStep, setCurrentStep] = useState(initialStep);

  // Form State initialized from current venue / user metadata
  const [formData, setFormData] = useState({
    // Step 1: Basic
    name: currentVenue.name || user?.user_metadata?.business_name || 'MAVAMM',
    ownerName: user?.user_metadata?.owner_name || profile?.full_name || 'Naveen Kumar',
    phone: currentVenue.phone || user?.user_metadata?.phone || '+91 98401 23456',
    email: currentVenue.email || user?.email || 'owner@mavamm.com',
    description: currentVenue.about?.en || 'Premier luxury wedding venue with state-of-the-art facilities.',

    // Step 2: Location
    address: currentVenue.locationDetails?.address || '123 Ring Road, Near Lake View',
    area: currentVenue.area || user?.user_metadata?.area || 'Anna Nagar',
    city: currentVenue.city || user?.user_metadata?.city || 'Madurai',
    pincode: '625020',
    mapsUrl: 'https://maps.google.com/?q=Anna+Nagar+Madurai',

    // Step 3: Capacity
    capacityNum: currentVenue.capacityNum || 1000,
    diningCapacity: 300,
    minGuests: 100,
    maxGuests: 1500,

    // Step 4: Facilities
    acEnabled: true,
    parkingSlots: 150,
    hasDiningHall: true,
    hasRooms: true,
    powerBackupKw: '125 kW HT',
    hasStage: true,
    hasKitchen: true,
    pureVegOnly: false,

    // Step 5: Rooms
    totalRooms: currentVenue.roomsDetails?.totalRooms || 14,
    includedRooms: 4,
    extraRoomPrice: 2500,

    // Step 6: Catering
    inHouseCatering: true,
    outsideCateringAllowed: true,
    vegPerPlate: 450,
    nonVegPerPlate: 650,

    // Step 7: Decoration
    inHouseDecor: true,
    outsideDecorAllowed: true,
    minDecorPrice: 25000,

    // Step 8: Entertainment
    nadaswaramAvailable: true,
    djPermitted: true,

    // Step 9: Event Types
    eventTypes: ['Wedding', 'Reception', 'Engagement', 'Birthday', 'Family Function', 'Conference'],

    // Step 10: Pricing
    fullDayPrice: 150000,
    halfDayPrice: 85000,
    advancePercent: 25,

    // Step 11: Images
    mainImage: currentVenue.image || 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&q=85',

    // Step 12: Verification
    gstin: '33AAACM1234K1ZV',
    fssaiNo: '12423015000452',
    docsUploaded: true
  });

  useEffect(() => {
    if (isOpen) {
      setCurrentStep(initialStep || 1);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleToggleArray = (field, item) => {
    setFormData(prev => {
      const arr = prev[field] || [];
      const updated = arr.includes(item) ? arr.filter(x => x !== item) : [...arr, item];
      return { ...prev, [field]: updated };
    });
  };

  const saveCurrentProgress = (completed = false, targetStep = currentStep) => {
    updateCurrentVenue({
      name: formData.name,
      area: formData.area,
      city: formData.city,
      phone: formData.phone,
      email: formData.email,
      capacityNum: Number(formData.capacityNum),
      capacity: `${Number(formData.capacityNum).toLocaleString()} Guests`,
      image: formData.mainImage,
      about: {
        en: formData.description,
        ta: formData.description
      },
      locationDetails: {
        address: formData.address,
        area: formData.area,
        city: formData.city,
        pincode: formData.pincode,
        mapsUrl: formData.mapsUrl
      },
      roomsDetails: {
        totalRooms: Number(formData.totalRooms),
        includedRooms: Number(formData.includedRooms),
        extraRoomPrice: Number(formData.extraRoomPrice)
      },
      cateringDetails: {
        inHouse: formData.inHouseCatering,
        outsideAllowed: formData.outsideCateringAllowed,
        vegPerPlate: Number(formData.vegPerPlate),
        nonVegPerPlate: Number(formData.nonVegPerPlate)
      },
      decorDetails: {
        inHouse: formData.inHouseDecor,
        outsideAllowed: formData.outsideDecorAllowed,
        minDecorPrice: Number(formData.minDecorPrice)
      },
      policies: {
        ...(currentVenue.policies || {}),
        fullDayPrice: Number(formData.fullDayPrice),
        halfDayPrice: Number(formData.halfDayPrice),
        depositPercent: `${formData.advancePercent}% Advance Booking Deposit`
      },
      verificationDetails: {
        ...(currentVenue.verificationDetails || {}),
        status: formData.docsUploaded ? 'verified' : 'under_review',
        gstNumber: formData.gstin,
        fssaiNumber: formData.fssaiNo
      },
      onboardingComplete: completed,
      onboardingStep: completed ? 12 : targetStep,
      venueStatus: 'active'
    });
  };

  const handleNext = () => {
    if (currentStep < 12) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      saveCurrentProgress(false, nextStep);
    } else {
      saveCurrentProgress(true, 12);
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);
      saveCurrentProgress(false, prevStep);
    }
  };

  const handleSaveAndExit = () => {
    saveCurrentProgress(false);
    onClose();
  };

  const stepsList = [
    "1. Basic Details",
    "2. Location",
    "3. Capacity",
    "4. Facilities",
    "5. Rooms",
    "6. Catering",
    "7. Decoration",
    "8. Entertainment",
    "9. Event Types",
    "10. Pricing",
    "11. Images",
    "12. Verification"
  ];

  return (
    <div className="modal-backdrop-dark animate-fade-in" style={{ zIndex: 99999 }}>
      <div className="onboarding-modal-card">
        
        {/* Onboarding Header */}
        <div className="onboarding-modal-header">
          <div>
            <span className="onboarding-step-badge">Step {currentStep} of 12</span>
            <h2 className="onboarding-modal-title">Venue Profile Setup — {formData.name}</h2>
          </div>
          <button className="onboarding-close-btn" onClick={handleSaveAndExit}>
            <i className="fas fa-times" />
          </button>
        </div>

        {/* 12-Step Horizontal Tracker */}
        <div className="onboarding-step-tracker">
          {stepsList.map((stLabel, idx) => {
            const stepNum = idx + 1;
            const isDone = stepNum < currentStep;
            const isCurrent = stepNum === currentStep;
            return (
              <button
                key={stepNum}
                className={`tracker-dot-btn ${isCurrent ? 'active' : isDone ? 'completed' : ''}`}
                onClick={() => setCurrentStep(stepNum)}
                title={stLabel}
              >
                <span>{stepNum}</span>
              </button>
            );
          })}
        </div>

        {/* Step Form Body */}
        <div className="onboarding-modal-body">
          
          {/* STEP 1: Basic Details */}
          {currentStep === 1 && (
            <div className="onboarding-step-pane">
              <h3 className="step-pane-heading"><i className="fas fa-building" /> Step 1: Basic Venue Details</h3>
              <div className="owner-form-grid">
                <div className="owner-form-field">
                  <label>Venue / Mahal Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    className="owner-form-input"
                    placeholder="e.g. MAVAMM"
                  />
                </div>
                <div className="owner-form-field">
                  <label>Owner / Representative Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.ownerName}
                    onChange={(e) => handleChange('ownerName', e.target.value)}
                    className="owner-form-input"
                    placeholder="e.g. Naveen Kumar"
                  />
                </div>
                <div className="owner-form-field">
                  <label>Contact Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
                <div className="owner-form-field">
                  <label>Official Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
              </div>
              <div className="owner-form-field" style={{ marginTop: 12 }}>
                <label>Short Venue Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  className="owner-form-textarea"
                  placeholder="Describe your venue features, ambience, and history..."
                />
              </div>
            </div>
          )}

          {/* STEP 2: Location */}
          {currentStep === 2 && (
            <div className="onboarding-step-pane">
              <h3 className="step-pane-heading"><i className="fas fa-map-marker-alt" /> Step 2: Location & Address</h3>
              <div className="owner-form-grid">
                <div className="owner-form-field">
                  <label>Full Address *</label>
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
                <div className="owner-form-field">
                  <label>Area / Locality *</label>
                  <input
                    type="text"
                    required
                    value={formData.area}
                    onChange={(e) => handleChange('area', e.target.value)}
                    className="owner-form-input"
                    placeholder="e.g. Anna Nagar"
                  />
                </div>
                <div className="owner-form-field">
                  <label>City *</label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => handleChange('city', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
                <div className="owner-form-field">
                  <label>Pincode *</label>
                  <input
                    type="text"
                    value={formData.pincode}
                    onChange={(e) => handleChange('pincode', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
              </div>
              <div className="owner-form-field" style={{ marginTop: 12 }}>
                <label>Google Maps Location Link</label>
                <input
                  type="url"
                  value={formData.mapsUrl}
                  onChange={(e) => handleChange('mapsUrl', e.target.value)}
                  className="owner-form-input"
                />
              </div>
            </div>
          )}

          {/* STEP 3: Capacity */}
          {currentStep === 3 && (
            <div className="onboarding-step-pane">
              <h3 className="step-pane-heading"><i className="fas fa-users" /> Step 3: Venue Capacity</h3>
              <div className="owner-form-grid">
                <div className="owner-form-field">
                  <label>Main Hall Capacity (Guests) *</label>
                  <input
                    type="number"
                    required
                    value={formData.capacityNum}
                    onChange={(e) => handleChange('capacityNum', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
                <div className="owner-form-field">
                  <label>Dining Hall Seating Capacity</label>
                  <input
                    type="number"
                    value={formData.diningCapacity}
                    onChange={(e) => handleChange('diningCapacity', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
                <div className="owner-form-field">
                  <label>Minimum Guest Limit</label>
                  <input
                    type="number"
                    value={formData.minGuests}
                    onChange={(e) => handleChange('minGuests', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
                <div className="owner-form-field">
                  <label>Maximum Floating Capacity</label>
                  <input
                    type="number"
                    value={formData.maxGuests}
                    onChange={(e) => handleChange('maxGuests', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Facilities */}
          {currentStep === 4 && (
            <div className="onboarding-step-pane">
              <h3 className="step-pane-heading"><i className="fas fa-concierge-bell" /> Step 4: Venue Facilities & Amenities</h3>
              <div className="facilities-checkbox-grid">
                <label className="checkbox-chip-item">
                  <input
                    type="checkbox"
                    checked={formData.acEnabled}
                    onChange={(e) => handleChange('acEnabled', e.target.checked)}
                  />
                  <span>Central Air Conditioning</span>
                </label>
                <label className="checkbox-chip-item">
                  <input
                    type="checkbox"
                    checked={formData.hasDiningHall}
                    onChange={(e) => handleChange('hasDiningHall', e.target.checked)}
                  />
                  <span>Dining Hall</span>
                </label>
                <label className="checkbox-chip-item">
                  <input
                    type="checkbox"
                    checked={formData.hasRooms}
                    onChange={(e) => handleChange('hasRooms', e.target.checked)}
                  />
                  <span>Guest Rooms Available</span>
                </label>
                <label className="checkbox-chip-item">
                  <input
                    type="checkbox"
                    checked={formData.hasStage}
                    onChange={(e) => handleChange('hasStage', e.target.checked)}
                  />
                  <span>Grand Mandapam Stage</span>
                </label>
                <label className="checkbox-chip-item">
                  <input
                    type="checkbox"
                    checked={formData.hasKitchen}
                    onChange={(e) => handleChange('hasKitchen', e.target.checked)}
                  />
                  <span>Modern Commercial Kitchen</span>
                </label>
                <label className="checkbox-chip-item">
                  <input
                    type="checkbox"
                    checked={formData.pureVegOnly}
                    onChange={(e) => handleChange('pureVegOnly', e.target.checked)}
                  />
                  <span>Pure Vegetarian Venue</span>
                </label>
              </div>
              <div className="owner-form-grid" style={{ marginTop: 16 }}>
                <div className="owner-form-field">
                  <label>Car Parking Capacity (Cars)</label>
                  <input
                    type="number"
                    value={formData.parkingSlots}
                    onChange={(e) => handleChange('parkingSlots', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
                <div className="owner-form-field">
                  <label>Generator Power Backup</label>
                  <input
                    type="text"
                    value={formData.powerBackupKw}
                    onChange={(e) => handleChange('powerBackupKw', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Rooms */}
          {currentStep === 5 && (
            <div className="onboarding-step-pane">
              <h3 className="step-pane-heading"><i className="fas fa-bed" /> Step 5: Room Inventory & Pricing</h3>
              <div className="owner-form-grid">
                <div className="owner-form-field">
                  <label>Total Guest Rooms *</label>
                  <input
                    type="number"
                    required
                    value={formData.totalRooms}
                    onChange={(e) => handleChange('totalRooms', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
                <div className="owner-form-field">
                  <label>Rooms Included with Booking</label>
                  <input
                    type="number"
                    value={formData.includedRooms}
                    onChange={(e) => handleChange('includedRooms', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
                <div className="owner-form-field">
                  <label>Additional Room Price (₹/Night)</label>
                  <input
                    type="number"
                    value={formData.extraRoomPrice}
                    onChange={(e) => handleChange('extraRoomPrice', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: Catering */}
          {currentStep === 6 && (
            <div className="onboarding-step-pane">
              <h3 className="step-pane-heading"><i className="fas fa-utensils" /> Step 6: Catering Options</h3>
              <div className="facilities-checkbox-grid">
                <label className="checkbox-chip-item">
                  <input
                    type="checkbox"
                    checked={formData.inHouseCatering}
                    onChange={(e) => handleChange('inHouseCatering', e.target.checked)}
                  />
                  <span>In-House Catering Available</span>
                </label>
                <label className="checkbox-chip-item">
                  <input
                    type="checkbox"
                    checked={formData.outsideCateringAllowed}
                    onChange={(e) => handleChange('outsideCateringAllowed', e.target.checked)}
                  />
                  <span>Outside Catering Allowed</span>
                </label>
              </div>
              <div className="owner-form-grid" style={{ marginTop: 16 }}>
                <div className="owner-form-field">
                  <label>Veg Per Plate Price (₹)</label>
                  <input
                    type="number"
                    value={formData.vegPerPlate}
                    onChange={(e) => handleChange('vegPerPlate', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
                <div className="owner-form-field">
                  <label>Non-Veg Per Plate Price (₹)</label>
                  <input
                    type="number"
                    value={formData.nonVegPerPlate}
                    onChange={(e) => handleChange('nonVegPerPlate', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 7: Decoration */}
          {currentStep === 7 && (
            <div className="onboarding-step-pane">
              <h3 className="step-pane-heading"><i className="fas fa-spa" /> Step 7: Decoration Options</h3>
              <div className="facilities-checkbox-grid">
                <label className="checkbox-chip-item">
                  <input
                    type="checkbox"
                    checked={formData.inHouseDecor}
                    onChange={(e) => handleChange('inHouseDecor', e.target.checked)}
                  />
                  <span>In-House Decor Team</span>
                </label>
                <label className="checkbox-chip-item">
                  <input
                    type="checkbox"
                    checked={formData.outsideDecorAllowed}
                    onChange={(e) => handleChange('outsideDecorAllowed', e.target.checked)}
                  />
                  <span>Outside Decorator Allowed</span>
                </label>
              </div>
              <div className="owner-form-field" style={{ marginTop: 16 }}>
                <label>Minimum Stage Decoration Package (₹)</label>
                <input
                  type="number"
                  value={formData.minDecorPrice}
                  onChange={(e) => handleChange('minDecorPrice', e.target.value)}
                  className="owner-form-input"
                />
              </div>
            </div>
          )}

          {/* STEP 8: Entertainment */}
          {currentStep === 8 && (
            <div className="onboarding-step-pane">
              <h3 className="step-pane-heading"><i className="fas fa-music" /> Step 8: Entertainment & Music</h3>
              <div className="facilities-checkbox-grid">
                <label className="checkbox-chip-item">
                  <input
                    type="checkbox"
                    checked={formData.nadaswaramAvailable}
                    onChange={(e) => handleChange('nadaswaramAvailable', e.target.checked)}
                  />
                  <span>Traditional Nadaswaram Troupe</span>
                </label>
                <label className="checkbox-chip-item">
                  <input
                    type="checkbox"
                    checked={formData.djPermitted}
                    onChange={(e) => handleChange('djPermitted', e.target.checked)}
                  />
                  <span>DJ & Sound System Permitted</span>
                </label>
              </div>
            </div>
          )}

          {/* STEP 9: Event Types */}
          {currentStep === 9 && (
            <div className="onboarding-step-pane">
              <h3 className="step-pane-heading"><i className="fas fa-glass-cheers" /> Step 9: Supported Event Types</h3>
              <div className="facilities-checkbox-grid">
                {['Wedding', 'Reception', 'Engagement', 'Birthday', 'Family Function', 'Conference', 'Business Meeting', 'Corporate Event', 'Seminar'].map(evt => (
                  <label key={evt} className="checkbox-chip-item">
                    <input
                      type="checkbox"
                      checked={formData.eventTypes.includes(evt)}
                      onChange={() => handleToggleArray('eventTypes', evt)}
                    />
                    <span>{evt}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* STEP 10: Pricing */}
          {currentStep === 10 && (
            <div className="onboarding-step-pane">
              <h3 className="step-pane-heading"><i className="fas fa-tags" /> Step 10: Hall Rental & Deposit Pricing</h3>
              <div className="owner-form-grid">
                <div className="owner-form-field">
                  <label>Full Day Hall Rental (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.fullDayPrice}
                    onChange={(e) => handleChange('fullDayPrice', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
                <div className="owner-form-field">
                  <label>Half Day Hall Rental (₹)</label>
                  <input
                    type="number"
                    value={formData.halfDayPrice}
                    onChange={(e) => handleChange('halfDayPrice', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
                <div className="owner-form-field">
                  <label>Advance Booking Deposit (%)</label>
                  <input
                    type="number"
                    value={formData.advancePercent}
                    onChange={(e) => handleChange('advancePercent', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 11: Images */}
          {currentStep === 11 && (
            <div className="onboarding-step-pane">
              <h3 className="step-pane-heading"><i className="fas fa-image" /> Step 11: Venue Photos</h3>
              <div className="owner-form-field">
                <label>Primary Exterior / Cover Photo URL</label>
                <input
                  type="url"
                  value={formData.mainImage}
                  onChange={(e) => handleChange('mainImage', e.target.value)}
                  className="owner-form-input"
                />
              </div>
              <div style={{ marginTop: 12 }}>
                <img src={formData.mainImage} alt="Preview" style={{ width: '100%', maxHeight: 200, objectFit: 'cover', borderRadius: 12 }} />
              </div>
            </div>
          )}

          {/* STEP 12: Verification */}
          {currentStep === 12 && (
            <div className="onboarding-step-pane">
              <h3 className="step-pane-heading"><i className="fas fa-shield-alt" /> Step 12: Business Verification</h3>
              <div className="owner-form-grid">
                <div className="owner-form-field">
                  <label>GSTIN Number</label>
                  <input
                    type="text"
                    value={formData.gstin}
                    onChange={(e) => handleChange('gstin', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
                <div className="owner-form-field">
                  <label>FSSAI License Number</label>
                  <input
                    type="text"
                    value={formData.fssaiNo}
                    onChange={(e) => handleChange('fssaiNo', e.target.value)}
                    className="owner-form-input"
                  />
                </div>
              </div>
              <div className="facilities-checkbox-grid" style={{ marginTop: 16 }}>
                <label className="checkbox-chip-item">
                  <input
                    type="checkbox"
                    checked={formData.docsUploaded}
                    onChange={(e) => handleChange('docsUploaded', e.target.checked)}
                  />
                  <span>Mandatory Venue Documents Verified</span>
                </label>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer Controls */}
        <div className="onboarding-modal-footer">
          <button
            className="btn-owner-secondary"
            onClick={handlePrev}
            disabled={currentStep === 1}
          >
            <i className="fas fa-arrow-left" /> Previous
          </button>
          
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn-owner-secondary" onClick={handleSaveAndExit}>
              <i className="fas fa-save" /> Save Progress
            </button>
            
            <button className="btn-owner-primary" onClick={handleNext}>
              {currentStep === 12 ? (
                <>
                  <i className="fas fa-check-circle" /> Complete & Open Dashboard
                </>
              ) : (
                <>
                  Next Step <i className="fas fa-arrow-right" />
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
