import React, { useState, useEffect } from 'react';
import { useVenue } from '../../context/VenueContext';
import SeatingDiningCapacitySection from './SeatingDiningCapacitySection';
import {
  normalizeSeatingDiningCapacity,
  toCapacityFormState,
  formatConfiguredGuestCapacity,
} from '../../utils/capacityUtils';

export default function OwnerMyMahal() {
  const { currentVenue, updateCurrentVenue } = useVenue();

  const buildInitialForm = (venue) => ({
    name: venue.name || '',
    category: venue.category || 'LUXURY MANDAPAM',
    area: venue.area || '',
    address: venue.locationDetails?.address || venue.address || '',
    phone: venue.phone || '',
    email: venue.email || '',
    whatsapp: venue.whatsapp || '',
    parkingCount: venue.parkingCount ?? '',
    aboutEn: venue.about?.en || '',
    aboutTa: venue.about?.ta || '',
    operatingHours: venue.policies?.eventTimings || 'Morning Slot: 05:00 AM – 03:00 PM | Evening Slot: 04:00 PM – 11:00 PM',
    landmarks: venue.locationDetails?.landmark || '',
    depositPolicy: venue.policies?.depositPercent || '25% Advance Booking Deposit',
    cancellationPolicy: venue.policies?.cancellationPolicy || 'Full refund if cancelled 45 days prior. 50% refund if cancelled 20 days prior.',
    musicPolicy: venue.policies?.musicPolicy || 'Classical music & loudspeakers permitted until 10:00 PM as per city guidelines.',
    ...toCapacityFormState(venue),
  });

  const [formData, setFormData] = useState(() => buildInitialForm(currentVenue));

  useEffect(() => {
    setFormData(buildInitialForm(currentVenue));
  }, [currentVenue.id]);

  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const handleChange = (field, val) => {
    setFormData(prev => ({ ...prev, [field]: val }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveError('');
    setIsSaved(false);

    if (!formData.name.trim() || !formData.area.trim() || !formData.address.trim()) {
      setSaveError('Please fill in Mahal Name, Primary Area, and Full Postal Address.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setIsSaving(true);
    try {
      const seatingDiningCapacity = normalizeSeatingDiningCapacity(formData);
      await updateCurrentVenue({
        name: formData.name.trim(),
        category: formData.category,
        area: formData.area.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        whatsapp: formData.whatsapp.trim(),
        parkingCount: formData.parkingCount !== '' ? Number(formData.parkingCount) : null,
        seatingDiningCapacity,
        capacityNum: seatingDiningCapacity.totalGuestCapacity,
        capacity: formatConfiguredGuestCapacity(seatingDiningCapacity),
        diningCapacity: seatingDiningCapacity.diningCapacityPerBatch,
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
          address: formData.address.trim(),
          area: formData.area.trim(),
          landmark: formData.landmarks
        }
      });

      setIsSaved(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => setIsSaved(false), 4000);
    } catch (err) {
      console.error('[OwnerMyMahal] Error saving venue profile:', err);
      setSaveError(err?.message || 'Unable to save venue profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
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

      {saveError && (
        <div style={{ background: '#FDE8E8', border: '1px solid #F8B4B4', color: '#9B1C1C', padding: '12px 18px', borderRadius: 8, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <i className="fas fa-exclamation-circle" />
          <span>{saveError}</span>
        </div>
      )}

      {isSaved && (
        <div style={{ background: '#E6F4EA', border: '1px solid #A8DAB5', color: '#0D652D', padding: '12px 18px', borderRadius: 8, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <i className="fas fa-check-circle" />
          <span>Venue details updated successfully! Customer pages will now display these updated details.</span>
        </div>
      )}

      <form onSubmit={handleSave} noValidate>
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

        {/* Seating & Dining Capacity Configuration */}
        <div className="panel-card">
          <div className="panel-card-header">
            <h3><i className="fas fa-users" /> Seating &amp; Dining Capacity</h3>
          </div>
          <div className="panel-card-body">
            <SeatingDiningCapacitySection capacityForm={formData} onChange={handleChange} />
          </div>
        </div>

        {/* Parking & Operating Hours */}
        <div className="panel-card">
          <div className="panel-card-header">
            <h3><i className="fas fa-concierge-bell" /> Parking, Hours &amp; Landmarks</h3>
          </div>
          <div className="panel-card-body">
            <div className="owner-form-grid">
              <div className="owner-form-field">
                <label>Covered Car Parking Slots</label>
                <input
                  type="number"
                  min="0"
                  value={formData.parkingCount}
                  onChange={(e) => handleChange('parkingCount', e.target.value)}
                  className="owner-form-input"
                  placeholder="Optional"
                />
              </div>

              <div className="owner-form-field">
                <label>Operating Hours &amp; Slots</label>
                <input
                  type="text"
                  value={formData.operatingHours}
                  onChange={(e) => handleChange('operatingHours', e.target.value)}
                  className="owner-form-input"
                />
              </div>
            </div>

            <div className="owner-form-field" style={{ marginTop: 12 }}>
              <label>Nearby Landmarks &amp; Connectivity</label>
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
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 14, marginBottom: 40 }}>
          {isSaved && (
            <span style={{ color: '#0D652D', fontSize: '0.88rem', fontWeight: 600 }}>
              <i className="fas fa-check-circle" style={{ marginRight: 6 }} />
              Saved!
            </span>
          )}
          <button
            type="submit"
            disabled={isSaving}
            className="btn-owner-primary"
            style={{ padding: '12px 28px', fontSize: '0.95rem', opacity: isSaving ? 0.7 : 1 }}
          >
            <i className={`fas ${isSaving ? 'fa-spinner fa-spin' : 'fa-save'}`} />{' '}
            {isSaving ? 'Saving Venue Profile...' : 'Save Venue Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
