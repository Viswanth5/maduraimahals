import React, { useState } from 'react';
import { useVenue } from '../../context/VenueContext';

export default function PriceAdjustmentModal({ booking, onClose }) {
  const { adjustBookingQuote } = useVenue();

  const currentQuote = booking.ownerFinalQuote || booking.customerEstimatedTotal || 560000;
  const [newQuote, setNewQuote] = useState(currentQuote);
  const [reason, setReason] = useState(booking.priceAdjustmentReason || '');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (Number(newQuote) !== Number(booking.customerEstimatedTotal) && !reason.trim()) {
      setError('Please provide an itemized reason whenever the final amount differs from customer estimate.');
      return;
    }

    adjustBookingQuote(booking.id, Number(newQuote), reason.trim());
    alert(`Final quote of ₹${Number(newQuote).toLocaleString()} submitted to customer with explanation.`);
    onClose();
  };

  return (
    <div className="owner-modal-overlay">
      <div className="owner-modal-card animate-fade-in" style={{ maxWidth: 540 }}>
        <div className="owner-modal-header">
          <h3>Adjust Final Quote — {booking.customerName}</h3>
          <button className="owner-modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="owner-modal-body">
            <div style={{ background: '#FAF7F2', border: '1px solid #EAE6DE', padding: '14px 16px', borderRadius: 8, marginBottom: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: '0.82rem', color: '#718096' }}>Booking Ref:</span>
                <strong>{booking.id} ({booking.startDate})</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
                <span>Customer Estimated Total:</span>
                <strong style={{ color: '#111827' }}>
                  ₹{(booking.customerEstimatedTotal || 0).toLocaleString()}
                </strong>
              </div>
            </div>

            {error && (
              <div style={{ background: '#FEE2E2', color: '#991B1B', padding: '10px 14px', borderRadius: 6, fontSize: '0.82rem', marginBottom: 14 }}>
                <i className="fas fa-exclamation-triangle" /> {error}
              </div>
            )}

            <div className="owner-form-field" style={{ marginBottom: 16 }}>
              <label>Owner Final Quote (₹) *</label>
              <input
                type="number"
                required
                min="1000"
                value={newQuote}
                onChange={(e) => { setNewQuote(e.target.value); setError(''); }}
                className="owner-form-input"
                style={{ fontSize: '1.1rem', fontWeight: 700 }}
              />
              <span style={{ fontSize: '0.74rem', color: '#718096' }}>
                Difference: {Number(newQuote) - (booking.customerEstimatedTotal || 0) >= 0 ? '+' : ''}
                ₹{(Number(newQuote) - (booking.customerEstimatedTotal || 0)).toLocaleString()}
              </span>
            </div>

            <div className="owner-form-field">
              <label>Reason for Price Adjustment *</label>
              <textarea
                rows={4}
                required
                placeholder="e.g. Additional stage jasmine canopy coverage and 2 hours generator overtime support included as requested."
                value={reason}
                onChange={(e) => { setReason(e.target.value); setError(''); }}
                className="owner-form-textarea"
              />
              <span style={{ fontSize: '0.74rem', color: '#718096' }}>
                This explanation is displayed transparently to the customer before they confirm.
              </span>
            </div>
          </div>

          <div className="owner-modal-footer">
            <button type="button" className="btn-owner-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-owner-primary">
              <i className="fas fa-check" /> Update & Send Final Quote
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
