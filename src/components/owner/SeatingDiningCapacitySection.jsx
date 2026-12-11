import React from 'react';

/**
 * Reusable Seating & Dining Capacity configuration form section
 * used in both OwnerMyMahal and OwnerOnboardingModal.
 * All fields are optional so owners only configure facilities their venue provides.
 */
export default function SeatingDiningCapacitySection({ capacityForm, onChange }) {
  const handleNumChange = (field, raw) => {
    // Allow empty string or positive digits only
    if (raw === '') {
      onChange(field, '');
      return;
    }
    const cleaned = raw.replace(/[^0-9]/g, '');
    onChange(field, cleaned);
  };

  return (
    <div className="seating-dining-config-wrap">
      <p style={{ fontSize: '0.84rem', color: '#5A6A78', marginBottom: 18, lineHeight: 1.55 }}>
        Enter the actual seating and dining capacities of your mahal. All fields are optional — leave any field blank if that facility or arrangement does not apply to your venue. Only the details you configure will be shown to customers.
      </p>

      {/* Group 1: Guest Seating Capacity */}
      <div style={{ marginBottom: 22 }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: '0.82rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          color: '#0F5340',
          marginBottom: 12,
          paddingBottom: 6,
          borderBottom: '1px solid #EAE6DE'
        }}>
          <i className="fas fa-chair" style={{ color: '#B8941F' }} />
          <span>Guest Seating Capacity</span>
        </div>

        <div className="owner-form-grid">
          <div className="owner-form-field">
            <label>Total Guest Seating Capacity</label>
            <input
              type="number"
              min="1"
              value={capacityForm.totalGuestCapacity}
              onChange={(e) => handleNumChange('totalGuestCapacity', e.target.value)}
              className="owner-form-input"
              placeholder="e.g. 850 (leave blank if N/A)"
            />
          </div>

          <div className="owner-form-field">
            <label>Wedding Event Seating Capacity</label>
            <input
              type="number"
              min="1"
              value={capacityForm.weddingSeatingCapacity}
              onChange={(e) => handleNumChange('weddingSeatingCapacity', e.target.value)}
              className="owner-form-input"
              placeholder="e.g. 700"
            />
          </div>

          <div className="owner-form-field">
            <label>Reception Event Seating Capacity</label>
            <input
              type="number"
              min="1"
              value={capacityForm.receptionSeatingCapacity}
              onChange={(e) => handleNumChange('receptionSeatingCapacity', e.target.value)}
              className="owner-form-input"
              placeholder="e.g. 900"
            />
          </div>

          <div className="owner-form-field">
            <label>Other Event Seating Capacity</label>
            <input
              type="number"
              min="1"
              value={capacityForm.otherEventSeatingCapacity}
              onChange={(e) => handleNumChange('otherEventSeatingCapacity', e.target.value)}
              className="owner-form-input"
              placeholder="e.g. Engagement / Conference"
            />
          </div>
        </div>
      </div>

      {/* Group 2: Dining Capacity & Arrangements */}
      <div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: '0.82rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          color: '#0F5340',
          marginBottom: 12,
          paddingBottom: 6,
          borderBottom: '1px solid #EAE6DE'
        }}>
          <i className="fas fa-utensils" style={{ color: '#B8941F' }} />
          <span>Dining Capacity &amp; Arrangements</span>
        </div>

        <div className="owner-form-grid">
          <div className="owner-form-field">
            <label>Total Dining Capacity (Per Batch)</label>
            <input
              type="number"
              min="1"
              value={capacityForm.diningCapacityPerBatch}
              onChange={(e) => handleNumChange('diningCapacityPerBatch', e.target.value)}
              className="owner-form-input"
              placeholder="e.g. 350"
            />
          </div>

          <div className="owner-form-field">
            <label>Number of Dining Tables</label>
            <input
              type="number"
              min="1"
              value={capacityForm.diningTablesCount}
              onChange={(e) => handleNumChange('diningTablesCount', e.target.value)}
              className="owner-form-input"
              placeholder="e.g. 30"
            />
          </div>

          <div className="owner-form-field">
            <label>Seats Per Dining Table</label>
            <input
              type="number"
              min="1"
              value={capacityForm.seatsPerTable}
              onChange={(e) => handleNumChange('seatsPerTable', e.target.value)}
              className="owner-form-input"
              placeholder="e.g. 8"
            />
          </div>

          <div className="owner-form-field">
            <label>Number of Dining Batches</label>
            <input
              type="number"
              min="1"
              value={capacityForm.diningBatchesCount}
              onChange={(e) => handleNumChange('diningBatchesCount', e.target.value)}
              className="owner-form-input"
              placeholder="e.g. 3"
            />
          </div>
        </div>

        <div className="owner-form-field" style={{ marginTop: 12 }}>
          <label>Additional Dining Arrangements / Separate Dining Areas</label>
          <textarea
            rows={2}
            value={capacityForm.additionalDiningArrangements}
            onChange={(e) => onChange('additionalDiningArrangements', e.target.value)}
            className="owner-form-textarea"
            placeholder="e.g. Separate VIP AC dining room (80 seats), outdoor buffet lawn, or ground-floor senior-citizen dining wing"
          />
        </div>
      </div>
    </div>
  );
}
