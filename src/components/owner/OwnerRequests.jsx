import React, { useState } from 'react';
import { useVenue } from '../../context/VenueContext';

export default function OwnerRequests({ onOpenBookingDetails, onOpenAdjustQuote, setActiveTab }) {
  const { bookings, updateBookingStatus, sendMessage } = useVenue();

  const [messagePromptBooking, setMessagePromptBooking] = useState(null);
  const [quickMessageText, setQuickMessageText] = useState('');

  // Filter requests that are in 'New Request' or 'Under Review' status
  const pendingRequests = bookings.filter(b => b.status === 'New Request' || b.status === 'Under Review');

  const handleAccept = (booking) => {
    updateBookingStatus(booking.id, 'Confirmed');
    sendMessage(booking.id, 'Your booking request has been reviewed and accepted by the Mahal management. Please proceed with the advance deposit payment to secure your dates.', 'owner');
  };

  const handleReject = (booking) => {
    if (window.confirm(`Are you sure you want to reject the booking request from ${booking.customerName}?`)) {
      updateBookingStatus(booking.id, 'Cancelled');
      sendMessage(booking.id, 'We regret to inform you that we are unable to accept this booking request due to schedule conflict or maintenance. Thank you for your interest.', 'owner');
    }
  };

  const handleSendQuickMessage = (e) => {
    e.preventDefault();
    if (!messagePromptBooking || !quickMessageText.trim()) return;
    sendMessage(messagePromptBooking.id, quickMessageText.trim(), 'owner');
    setQuickMessageText('');
    setMessagePromptBooking(null);
    alert('Message sent to customer!');
  };

  return (
    <div className="owner-requests-view">
      {/* Header */}
      <div className="owner-welcome-bar" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="welcome-greeting-title">Incoming Booking Requests</h1>
          <p className="welcome-greeting-sub">
            Review customer requirements, adjust quotes with itemized reasons, and accept or reject requests.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <span className="status-pill under-review" style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
            <i className="fas fa-inbox" /> {pendingRequests.length} Requests Awaiting Action
          </span>
        </div>
      </div>

      {pendingRequests.length === 0 ? (
        <div className="panel-card" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#E8F5E9', color: '#1B5E20', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: '1.8rem' }}>
            <i className="fas fa-check-circle" />
          </div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#111827', marginBottom: 6 }}>All Caught Up!</h3>
          <p style={{ color: '#718096', fontSize: '0.88rem', maxWidth: 460, margin: '0 auto 20px' }}>
            There are no pending booking requests right now. Any new requests from customers on MaduraiMahals.com will appear here instantly.
          </p>
          <button className="btn-owner-secondary" onClick={() => setActiveTab('bookings')}>
            <i className="fas fa-calendar-check" /> View All Bookings
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {pendingRequests.map(b => (
            <div key={b.id} className="panel-card" style={{ borderLeft: '4px solid #D4AF37', margin: 0 }}>
              <div className="panel-card-header" style={{ background: '#FFFDF9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0F5340', background: '#E6F4EA', padding: '3px 8px', borderRadius: 4 }}>
                    {b.id}
                  </span>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', margin: 0 }}>{b.customerName}</h3>
                    <span style={{ fontSize: '0.76rem', color: '#718096' }}>
                      Requested on {b.requestDate || 'Recently'} • Source: {b.source || 'Online Platform'}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="status-pill new-request">{b.status}</span>
                </div>
              </div>

              <div className="panel-card-body">
                {/* Configuration Specs Grid */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: 14,
                    background: '#FAF7F2',
                    padding: 16,
                    borderRadius: 8,
                    marginBottom: 16,
                    border: '1px solid #EAE6DE'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: '#718096', fontWeight: 600 }}>Event Type</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#111827' }}>
                      {b.eventType || b.selectedEvents?.join(' + ')}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: '#718096', fontWeight: 600 }}>Event Dates</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#111827' }}>
                      {b.startDate} {b.endDate && b.endDate !== b.startDate ? `to ${b.endDate}` : ''}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#5A6A78' }}>{b.eventDaysCount || 1} Event Day(s)</div>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: '#718096', fontWeight: 600 }}>Guest Count</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#111827' }}>{b.guests} Guests</div>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: '#718096', fontWeight: 600 }}>Rooms Required</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#111827' }}>
                      {b.roomsRequired || 4} Rooms
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#5A6A78' }}>
                      {b.selectedExtraRooms > 0 ? `4 included + ${b.selectedExtraRooms} extra` : 'Included standard rooms'}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: '#718096', fontWeight: 600 }}>Catering Option</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#111827' }}>
                      {b.cateringChoice === 'in_house' ? (b.cateringPackageName || 'In-House Package') : b.cateringChoice === 'outside' ? 'Outside Catering' : 'None'}
                    </div>
                    {b.cateringPerPerson > 0 && (
                      <div style={{ fontSize: '0.72rem', color: '#5A6A78' }}>₹{b.cateringPerPerson}/plate</div>
                    )}
                  </div>

                  <div>
                    <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: '#718096', fontWeight: 600 }}>Decoration</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#111827' }}>
                      {b.decorChoice === 'in_house' ? (b.decorPackageName || 'In-House Package') : b.decorChoice === 'outside' ? 'Outside Decorator' : 'None'}
                    </div>
                  </div>
                </div>

                {/* Special Notes if any */}
                {b.specialNotes && (
                  <div style={{ background: '#FFF9E6', padding: '10px 14px', borderRadius: 6, border: '1px solid #FFE082', marginBottom: 16, fontSize: '0.82rem', color: '#78350F' }}>
                    <strong><i className="fas fa-sticky-note" /> Customer Special Requirements:</strong> "{b.specialNotes}"
                  </div>
                )}

                {/* Quote Comparison Box */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', background: '#FFFFFF', border: '1px solid #EAE6DE', borderRadius: 8, marginBottom: 18 }}>
                  <div>
                    <div style={{ fontSize: '0.74rem', color: '#718096', textTransform: 'uppercase', fontWeight: 600 }}>Customer Estimated Total</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#111827' }}>
                      ₹{(b.customerEstimatedTotal || 0).toLocaleString()}
                    </div>
                  </div>

                  {b.isQuoteAdjusted && (
                    <div style={{ textAlign: 'center', background: '#FFFBEB', padding: '6px 14px', borderRadius: 6, border: '1px solid #FDE68A' }}>
                      <div style={{ fontSize: '0.72rem', color: '#92400E', fontWeight: 700 }}>Your Adjusted Final Quote</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#B45309' }}>
                        ₹{(b.ownerFinalQuote || 0).toLocaleString()}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: '#78350F' }}>Reason: "{b.priceAdjustmentReason}"</div>
                    </div>
                  )}

                  <div>
                    <div style={{ fontSize: '0.74rem', color: '#718096', textTransform: 'uppercase', fontWeight: 600 }}>Required Advance (25%)</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0F5340' }}>
                      ₹{(b.advanceRequired || Math.round((b.ownerFinalQuote || b.customerEstimatedTotal) * 0.25)).toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Action Buttons Row */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'flex-end', borderTop: '1px solid #F2EFEB', paddingTop: 14 }}>
                  <button className="btn-owner-secondary" onClick={() => onOpenBookingDetails(b)}>
                    <i className="fas fa-sliders-h" /> Inspect Full Configuration
                  </button>

                  <button className="btn-owner-secondary" onClick={() => onOpenAdjustQuote(b)}>
                    <i className="fas fa-edit" style={{ color: '#D4AF37' }} />
                    <span>{b.isQuoteAdjusted ? 'Modify Final Quote' : 'Adjust Quote / Price'}</span>
                  </button>

                  <button
                    className="btn-owner-secondary"
                    onClick={() => setMessagePromptBooking(b)}
                  >
                    <i className="fas fa-comment-dots" /> Message Customer
                  </button>

                  <button className="btn-owner-danger" onClick={() => handleReject(b)}>
                    <i className="fas fa-times" /> Reject
                  </button>

                  <button className="btn-owner-primary" onClick={() => handleAccept(b)}>
                    <i className="fas fa-check" /> Accept Request
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Message Modal */}
      {messagePromptBooking && (
        <div className="owner-modal-overlay">
          <div className="owner-modal-card" style={{ maxWidth: 480 }}>
            <div className="owner-modal-header">
              <h3>Message {messagePromptBooking.customerName}</h3>
              <button className="owner-modal-close" onClick={() => setMessagePromptBooking(null)}>✕</button>
            </div>
            <form onSubmit={handleSendQuickMessage}>
              <div className="owner-modal-body">
                <p style={{ fontSize: '0.84rem', color: '#5A6A78', marginBottom: 12 }}>
                  Booking Ref: <strong>{messagePromptBooking.id}</strong> ({messagePromptBooking.startDate})
                </p>
                <div className="owner-form-field">
                  <label>Message Content *</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Type message regarding dates, catering choices, or room arrangements..."
                    value={quickMessageText}
                    onChange={(e) => setQuickMessageText(e.target.value)}
                    className="owner-form-textarea"
                  />
                </div>
              </div>
              <div className="owner-modal-footer">
                <button type="button" className="btn-owner-secondary" onClick={() => setMessagePromptBooking(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-owner-primary">
                  <i className="fas fa-paper-plane" /> Send Message
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
