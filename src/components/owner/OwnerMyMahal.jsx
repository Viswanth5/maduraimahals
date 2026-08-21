import React, { useState } from 'react';
import { useVenue } from '../../context/VenueContext';

export default function OwnerMyMahal() {
  const { currentVenue, updateCurrentVenue } = useVenue();

  const [formData, setFormData] = useState({
    name: currentVenue.name || '',
    category: currentVenue.category || 'LUXURY MANDAPAM',
    area: currentVenue.area || '',
    address: currentVenue.locationDetails?.address || '14/2, Melur Main Road, Near Ring Road, Anna Nagar',
    phone: currentVenue.phone || '+91 98401 23456',
    email: currentVenue.email || 'manager@meenakshigrand.in',
    whatsapp: currentVenue.whatsapp || '+91 98401 23456',
    capacityNum: currentVenue.capacityNum || 1200,
    diningCapacity: 600,
    parkingCount: 150,
    aboutEn: currentVenue.about?.en || '',
    aboutTa: currentVenue.about?.ta || '',
    operatingHours: 'Morning Slot: 05:00 AM – 03:00 PM | Evening Slot: 04:00 PM – 11:00 PM',
    landmarks: 'Near Apollo Hospital & Mattuthavani Bus Stand (1.5 km)',
    depositPolicy: currentVenue.policies?.depositPercent || '25% Advance Booking Deposit',
    cancellationPolicy: currentVenue.policies?.cancellationPolicy || 'Full refund if cancelled 45 days prior. 50% refund if cancelled 20 days prior.',
    musicPolicy: currentVenue.policies?.musicPolicy || 'Classical music & loudspeakers permitted until 10:00 PM as per city guidelines.'
  });

  const [isSaved, setIsSaved] = useState(false);

  const handleChange = (field, val) => {
    setFormData(prev => ({ ...prev, [field]: val }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateCurrentVenue({
      name: formData.name,
      category: formData.category,
      area: formData.area,
      capacityNum: Number(formData.capacityNum),
      capacity: `${Number(formData.capacityNum).toLocaleString()} Guests`,
      about: {
        en: formData.aboutEn,
        ta: formData.aboutTa
      },
      policies: {
        ...(currentVenue.policies || {}),
        depositPercent: formData.depositPolicy,
        cancellationPolicy: formData.cancellationPolicy,
        musicPolicy: formData.musicPolicy,
        eventTimings: formData.operatingHours
      },
      locationDetails: {
        ...(currentVenue.locationDetails || {}),
        address: formData.address,
        area: formData.area,
        landmark: formData.landmarks
      }
    });

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="owner-mymahal-view">
      {/* Header */}
      <div className="owner-welcome-bar" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="welcome-greeting-title">My Mahal — Venue Profile</h1>
          <p className="welcome-greeting-sub">
            Manage venue specifications, descriptions, facilities, contact details, and customer policies.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="btn-owner-secondary"
            onClick={() => window.open(`/mahal/${currentVenue.slug || currentVenue.id}`, '_blank')}
          >
            <i className="fas fa-external-link-alt" /> Preview Customer Listing
          </button>
        </div>
      </div>

      {isSaved && (
        <div style={{ background: '#E6F4EA', border: '1px solid #A8DAB5', color: '#0D652D', padding: '12px 18px', borderRadius: 8, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <i className="fas fa-check-circle" />
          <span>Venue details updated successfully! Customer pages will now display these updated details.</span>
        </div>
      )}

      <form onSubmit={handleSave}>
        {/* Basic Venue Details */}
        <div className="panel-card">
          <div className="panel-card-header">
            <h3><i className="fas fa-hotel" /> Basic Venue Information</h3>
          </div>
          <div className="panel-card-body">
            <div className="owner-form-grid">
              <div className="owner-form-field">
                <label>Mahal Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Venue Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  className="owner-form-select"
                >
                  <option value="LUXURY MANDAPAM">Luxury Mandapam</option>
                  <option value="ROYAL PALACE">Royal Palace</option>
                  <option value="TRADITIONAL MAHAL">Traditional Mahal</option>
                  <option value="CONVENTION CENTRE">Convention Centre</option>
                  <option value="MINI HALL">Mini AC Hall</option>
                </select>
              </div>

              <div className="owner-form-field">
                <label>Primary Area / Locality *</label>
                <input
                  type="text"
                  required
                  value={formData.area}
                  onChange={(e) => handleChange('area', e.target.value)}
                  className="owner-form-input"
                  placeholder="e.g. Anna Nagar, Madurai"
                />
              </div>

              <div className="owner-form-field">
                <label>Full Postal Address *</label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  className="owner-form-input"
                />
              </div>
            </div>

            <div className="owner-form-grid">
              <div className="owner-form-field">
                <label>Manager Phone *</label>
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

              <div className="owner-form-field">
                <label>WhatsApp Number for Inquiries</label>
                <input
                  type="tel"
                  value={formData.whatsapp}
                  onChange={(e) => handleChange('whatsapp', e.target.value)}
                  className="owner-form-input"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Capacities & Facilities */}
        <div className="panel-card">
          <div className="panel-card-header">
            <h3><i className="fas fa-users" /> Capacity & Facilities</h3>
          </div>
          <div className="panel-card-body">
            <div className="owner-form-grid">
              <div className="owner-form-field">
                <label>Main Hall Seating Capacity *</label>
                <input
                  type="number"
                  required
                  value={formData.capacityNum}
                  onChange={(e) => handleChange('capacityNum', e.target.value)}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Dining Hall Capacity (Per Batch)</label>
                <input
                  type="number"
                  value={formData.diningCapacity}
                  onChange={(e) => handleChange('diningCapacity', e.target.value)}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Covered Car Parking Slots</label>
                <input
                  type="number"
                  value={formData.parkingCount}
                  onChange={(e) => handleChange('parkingCount', e.target.value)}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Operating Hours & Slots</label>
                <input
                  type="text"
                  value={formData.operatingHours}
                  onChange={(e) => handleChange('operatingHours', e.target.value)}
                  className="owner-form-input"
                />
              </div>
            </div>

            <div className="owner-form-field" style={{ marginTop: 12 }}>
              <label>Nearby Landmarks & Connectivity</label>
              <input
                type="text"
                value={formData.landmarks}
                onChange={(e) => handleChange('landmarks', e.target.value)}
                className="owner-form-input"
                placeholder="e.g. 2.5 km from Madurai Junction, Near Ring Road"
              />
            </div>
          </div>
        </div>

        {/* Descriptions (Bilingual) */}
        <div className="panel-card">
          <div className="panel-card-header">
            <h3><i className="fas fa-align-left" /> Venue Descriptions (English & Tamil)</h3>
          </div>
          <div className="panel-card-body">
            <div className="owner-form-field" style={{ marginBottom: 16 }}>
              <label>About Venue (English)</label>
              <textarea
                rows={4}
                value={formData.aboutEn}
                onChange={(e) => handleChange('aboutEn', e.target.value)}
                className="owner-form-textarea"
              />
            </div>

            <div className="owner-form-field">
              <label>About Venue (தமிழ் - Tamil)</label>
              <textarea
                rows={4}
                value={formData.aboutTa}
                onChange={(e) => handleChange('aboutTa', e.target.value)}
                className="owner-form-textarea"
              />
            </div>
          </div>
        </div>

        {/* Policies */}
        <div className="panel-card">
          <div className="panel-card-header">
            <h3><i className="fas fa-file-contract" /> Venue Policies</h3>
          </div>
          <div className="panel-card-body">
            <div className="owner-form-grid">
              <div className="owner-form-field">
                <label>Advance Deposit Requirement</label>
                <input
                  type="text"
                  value={formData.depositPolicy}
                  onChange={(e) => handleChange('depositPolicy', e.target.value)}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Music & Sound Policy</label>
                <input
                  type="text"
                  value={formData.musicPolicy}
                  onChange={(e) => handleChange('musicPolicy', e.target.value)}
                  className="owner-form-input"
                />
              </div>
            </div>

            <div className="owner-form-field" style={{ marginTop: 12 }}>
              <label>Cancellation & Refund Policy</label>
              <input
                type="text"
                value={formData.cancellationPolicy}
                onChange={(e) => handleChange('cancellationPolicy', e.target.value)}
                className="owner-form-input"
              />
            </div>
          </div>
        </div>

        {/* Save Bar */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginBottom: 40 }}>
          <button type="submit" className="btn-owner-primary" style={{ padding: '12px 28px', fontSize: '0.95rem' }}>
            <i className="fas fa-save" /> Save Venue Profile
          </button>
        </div>
      </form>
    </div>
  );
}
