import React, { useState } from 'react';
import { useVenue } from '../../context/VenueContext';

export default function BlockDatesModal({ initialDate, onClose }) {
  const { addCalendarBlock } = useVenue();

  const [startDate, setStartDate] = useState(initialDate || '2026-08-25');
  const [endDate, setEndDate] = useState(initialDate || '2026-08-26');
  const [reason, setReason] = useState('Annual Maintenance & Hall Painting');
  const [blockType, setBlockType] = useState('maintenance');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!startDate) return;
    addCalendarBlock(startDate, endDate || startDate, reason, blockType);
    alert(`Dates blocked from ${startDate} to ${endDate || startDate}`);
    onClose();
  };

  return (
    <div className="owner-modal-overlay">
      <div className="owner-modal-card animate-fade-in" style={{ maxWidth: 500 }}>
        <div className="owner-modal-header">
          <h3>Block Availability on Calendar</h3>
          <button className="owner-modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="owner-modal-body">
            <div className="owner-form-grid" style={{ marginBottom: 14 }}>
              <div className="owner-form-field">
                <label>Start Date *</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="owner-form-input"
                />
              </div>
            </div>

            <div className="owner-form-field" style={{ marginBottom: 14 }}>
              <label>Reason / Category</label>
              <select
                value={blockType}
                onChange={(e) => setBlockType(e.target.value)}
                className="owner-form-select"
              >
                <option value="maintenance">Facility Maintenance / AC Overhaul</option>
                <option value="private">Owner Reserved / Family Event</option>
                <option value="renovation">Painting / Stage Renovation</option>
                <option value="other">Other Manual Block</option>
              </select>
            </div>

            <div className="owner-form-field">
              <label>Internal Note / Reason *</label>
              <input
                type="text"
                required
                placeholder="e.g. Generator testing and deep floor polishing"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="owner-form-input"
              />
            </div>
          </div>

          <div className="owner-modal-footer">
            <button type="button" className="btn-owner-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-owner-primary">
              <i className="fas fa-ban" /> Block Selected Dates
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
