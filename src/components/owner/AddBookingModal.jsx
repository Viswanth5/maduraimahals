import React, { useState } from 'react';
import { useVenue } from '../../context/VenueContext';

export default function AddBookingModal({ onClose }) {
  const { currentVenue, addBooking } = useVenue();

  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    eventType: 'Wedding',
    startDate: '2026-10-18',
    endDate: '2026-10-19',
    guests: 600,
    roomsRequired: 4,
    quoteAmount: 350000,
    paidAmount: 87500,
    status: 'Confirmed',
    notes: 'Walk-in booking registered directly at venue office.'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.customerName || !formData.customerPhone || !formData.startDate) return;

    const diff = Math.max(1, Math.round((new Date(formData.endDate) - new Date(formData.startDate)) / (1000 * 60 * 60 * 24)) + 1);

    addBooking({
      mahalId: currentVenue.id,
      mahalSlug: currentVenue.slug,
      customerName: formData.customerName,
      customerPhone: formData.customerPhone,
      customerEmail: formData.customerEmail,
      eventType: formData.eventType,
      selectedEvents: [formData.eventType],
      startDate: formData.startDate,
      endDate: formData.endDate,
      eventDaysCount: diff,
      guests: Number(formData.guests),
      roomsRequired: Number(formData.roomsRequired),
      selectedExtraRooms: Math.max(0, Number(formData.roomsRequired) - 4),
      cateringChoice: 'in_house',
      decorChoice: 'in_house',
      musicChoice: 'in_house',
      customerEstimatedTotal: Number(formData.quoteAmount),
      ownerFinalQuote: Number(formData.quoteAmount),
      isQuoteAdjusted: false,
      status: formData.status,
      paidAmount: Number(formData.paidAmount),
      pendingAmount: Number(formData.quoteAmount) - Number(formData.paidAmount),
      specialNotes: formData.notes,
      source: 'Direct Walk-in'
    });

    alert(`Direct walk-in reservation created for ${formData.customerName}!`);
    onClose();
  };

  return (
    <div className="owner-modal-overlay">
      <div className="owner-modal-card animate-fade-in" style={{ maxWidth: 620 }}>
        <div className="owner-modal-header">
          <h3>Create Offline / Walk-in Booking</h3>
          <button className="owner-modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="owner-modal-body" style={{ maxHeight: '72vh' }}>
            <div className="owner-form-grid" style={{ marginBottom: 14 }}>
              <div className="owner-form-field">
                <label>Customer Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. S. Ramanathan"
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98400 11223"
                  value={formData.customerPhone}
                  onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="ramanathan@gmail.com"
                  value={formData.customerEmail}
                  onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Event Type *</label>
                <select
                  value={formData.eventType}
                  onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
                  className="owner-form-select"
                >
                  <option value="Wedding">Wedding</option>
                  <option value="Reception">Reception</option>
                  <option value="Wedding & Reception">Wedding & Reception</option>
                  <option value="Engagement">Engagement</option>
                  <option value="Birthday">Birthday / Sashtiapthapoorthi</option>
                  <option value="Corporate Event">Corporate / Conference</option>
                </select>
              </div>
            </div>

            <div className="owner-form-grid" style={{ marginBottom: 14 }}>
              <div className="owner-form-field">
                <label>Start Date *</label>
                <input
                  type="date"
                  required
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>End Date *</label>
                <input
                  type="date"
                  required
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Expected Guests</label>
                <input
                  type="number"
                  min="50"
                  value={formData.guests}
                  onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Rooms Required</label>
                <input
                  type="number"
                  min="0"
                  value={formData.roomsRequired}
                  onChange={(e) => setFormData({ ...formData, roomsRequired: e.target.value })}
                  className="owner-form-input"
                />
              </div>
            </div>

            <div className="owner-form-grid" style={{ marginBottom: 14 }}>
              <div className="owner-form-field">
                <label>Total Agreed Amount (₹) *</label>
                <input
                  type="number"
                  required
                  min="1000"
                  value={formData.quoteAmount}
                  onChange={(e) => setFormData({ ...formData, quoteAmount: e.target.value })}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Advance Amount Received (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.paidAmount}
                  onChange={(e) => setFormData({ ...formData, paidAmount: e.target.value })}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Booking Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="owner-form-select"
                >
                  <option value="Confirmed">Confirmed</option>
                  <option value="Partially Paid">Partially Paid</option>
                  <option value="Fully Paid">Fully Paid</option>
                  <option value="Under Review">Under Review</option>
                </select>
              </div>
            </div>

            <div className="owner-form-field">
              <label>Special Instructions / Notes</label>
              <textarea
                rows={2}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="owner-form-textarea"
              />
            </div>
          </div>

          <div className="owner-modal-footer">
            <button type="button" className="btn-owner-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-owner-primary">
              <i className="fas fa-save" /> Save Walk-in Booking
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
