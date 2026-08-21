import React, { useState } from 'react';
import { useVenue } from '../../context/VenueContext';

export default function BookingDetailsModal({ booking, onClose, onOpenAdjustQuote }) {
  const { updateBookingStatus } = useVenue();

  const [selectedStatus, setSelectedStatus] = useState(booking.status || 'New Request');
  const [isSaved, setIsSaved] = useState(false);

  const handleUpdateStatus = () => {
    updateBookingStatus(booking.id, selectedStatus);
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 1200);
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'New Request': return 'new-request';
      case 'Under Review': return 'under-review';
      case 'Confirmed': return 'confirmed';
      case 'Payment Pending': return 'payment-pending';
      case 'Partially Paid': return 'partially-paid';
      case 'Fully Paid': return 'fully-paid';
      case 'Cancelled': return 'cancelled';
      case 'Completed': return 'completed';
      default: return 'new-request';
    }
  };

  const bd = booking.financialBreakdown || {
    hallRental: 150000 * (booking.eventDaysCount || 1),
    extraRoomsCost: (booking.selectedExtraRooms || 0) * 2500 * (booking.roomNightsCount || 1),
    cateringCost: (booking.cateringPerPerson || 450) * (booking.guests || 500),
    decorCost: booking.decorPrice || 32000,
    musicCost: booking.musicPrice || 15000,
    subtotal: booking.customerEstimatedTotal || 560000,
    tax: 0,
    total: booking.ownerFinalQuote || booking.customerEstimatedTotal || 560000
  };

  return (
    <div className="owner-modal-overlay">
      <div className="owner-modal-card wide animate-fade-in">
        {/* Header */}
        <div className="owner-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0F5340', background: '#E6F4EA', padding: '4px 10px', borderRadius: 4 }}>
              {booking.id}
            </span>
            <h3 style={{ margin: 0 }}>
              {booking.customerName} — {booking.eventType || booking.selectedEvents?.join(' + ')}
            </h3>
          </div>
          <button className="owner-modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Body */}
        <div className="owner-modal-body" style={{ maxHeight: '72vh' }}>
          {isSaved && (
            <div style={{ background: '#E6F4EA', border: '1px solid #A8DAB5', color: '#0D652D', padding: '10px 14px', borderRadius: 6, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <i className="fas fa-check-circle" />
              <span>Booking status updated to <strong>{selectedStatus}</strong>!</span>
            </div>
          )}

          {/* Top Info Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 16,
              background: '#FAF7F2',
              padding: 16,
              borderRadius: 8,
              border: '1px solid #EAE6DE',
              marginBottom: 20
            }}
          >
            <div>
              <div style={{ fontSize: '0.72rem', color: '#718096', textTransform: 'uppercase', fontWeight: 600 }}>Customer Contact</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#111827' }}>{booking.customerName}</div>
              <div style={{ fontSize: '0.8rem', color: '#4A5568' }}>{booking.customerPhone}</div>
              <div style={{ fontSize: '0.75rem', color: '#718096' }}>{booking.customerEmail || '—'}</div>
            </div>

            <div>
              <div style={{ fontSize: '0.72rem', color: '#718096', textTransform: 'uppercase', fontWeight: 600 }}>Event Dates & Duration</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#111827' }}>
                {booking.startDate} {booking.endDate && booking.endDate !== booking.startDate ? `to ${booking.endDate}` : ''}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#0F5340', fontWeight: 600 }}>
                {booking.eventDaysCount || 1} Event Day(s) • {booking.guests} Expected Guests
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.72rem', color: '#718096', textTransform: 'uppercase', fontWeight: 600 }}>Room Requirement</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#111827' }}>
                {booking.roomsRequired || 4} Total Rooms
              </div>
              <div style={{ fontSize: '0.78rem', color: '#5A6A78' }}>
                {booking.selectedExtraRooms > 0 ? `4 included + ${booking.selectedExtraRooms} paid extra` : '4 complimentary included'}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.72rem', color: '#718096', textTransform: 'uppercase', fontWeight: 600 }}>Current Status</div>
              <div style={{ marginTop: 4 }}>
                <span className={`status-pill ${getStatusClass(booking.status)}`}>
                  {booking.status}
                </span>
              </div>
              <div style={{ fontSize: '0.72rem', color: '#718096', marginTop: 4 }}>
                Source: {booking.source || 'Online Marketplace'}
              </div>
            </div>
          </div>

          {/* Daily Schedule Timeline */}
          {booking.dailySchedules && booking.dailySchedules.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#111827', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <i className="far fa-clock" style={{ color: '#0F5340' }} />
                <span>Daily Function Timeline</span>
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {booking.dailySchedules.map((sch, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '10px 14px',
                      background: '#FFFFFF',
                      border: '1px solid #EAE6DE',
                      borderRadius: 6,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#D4AF37', marginRight: 8 }}>
                        DAY {sch.dayNum || (i + 1)}:
                      </span>
                      <strong style={{ fontSize: '0.88rem', color: '#111827' }}>{sch.eventName}</strong>
                      <span style={{ fontSize: '0.78rem', color: '#718096', marginLeft: 8 }}>({sch.date})</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#0F5340', background: '#F0FDF4', padding: '3px 8px', borderRadius: 4 }}>
                      {sch.startTime} – {sch.endTime}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Selected Services Configuration */}
          <div style={{ marginBottom: 20 }}>
            <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#111827', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
              <i className="fas fa-concierge-bell" style={{ color: '#0F5340' }} />
              <span>Selected Venue Services Breakdown</span>
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
              {/* Catering */}
              <div style={{ padding: '12px 14px', background: '#FFFFFF', border: '1px solid #EAE6DE', borderRadius: 6 }}>
                <div style={{ fontSize: '0.72rem', color: '#718096', fontWeight: 600, textTransform: 'uppercase' }}>Catering Choice</div>
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#111827', marginTop: 2 }}>
                  {booking.cateringChoice === 'in_house' ? (booking.cateringPackageName || 'In-house Feasting Package') : booking.cateringChoice === 'outside' ? 'Outside Caterer' : 'No Catering'}
                </div>
                {booking.cateringPerPerson > 0 && (
                  <div style={{ fontSize: '0.76rem', color: '#5A6A78', marginTop: 2 }}>
                    ₹{booking.cateringPerPerson}/person × {booking.guests} guests
                  </div>
                )}
              </div>

              {/* Decor */}
              <div style={{ padding: '12px 14px', background: '#FFFFFF', border: '1px solid #EAE6DE', borderRadius: 6 }}>
                <div style={{ fontSize: '0.72rem', color: '#718096', fontWeight: 600, textTransform: 'uppercase' }}>Decoration Choice</div>
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#111827', marginTop: 2 }}>
                  {booking.decorChoice === 'in_house' ? (booking.decorPackageName || 'Traditional Stage Decor') : booking.decorChoice === 'outside' ? 'Outside Decorator Team' : 'No Decor'}
                </div>
                {booking.decorPrice > 0 && (
                  <div style={{ fontSize: '0.76rem', color: '#5A6A78', marginTop: 2 }}>
                    Package price: ₹{booking.decorPrice?.toLocaleString()}
                  </div>
                )}
              </div>

              {/* Music */}
              <div style={{ padding: '12px 14px', background: '#FFFFFF', border: '1px solid #EAE6DE', borderRadius: 6 }}>
                <div style={{ fontSize: '0.72rem', color: '#718096', fontWeight: 600, textTransform: 'uppercase' }}>Entertainment Choice</div>
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#111827', marginTop: 2 }}>
                  {booking.musicChoice === 'in_house' ? (booking.musicPackageName || 'Traditional Nadaswaram & Orchestra') : booking.musicChoice === 'outside' ? 'Outside Music Troupe' : 'None'}
                </div>
                {booking.musicPrice > 0 && (
                  <div style={{ fontSize: '0.76rem', color: '#5A6A78', marginTop: 2 }}>
                    Troupe fee: ₹{booking.musicPrice?.toLocaleString()}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Customer Special Notes */}
          {booking.specialNotes && (
            <div style={{ background: '#FFFDF9', padding: '12px 16px', borderRadius: 6, border: '1px solid #FDE68A', marginBottom: 20 }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#92400E', marginBottom: 2 }}>
                <i className="fas fa-comment-alt" /> Special Notes from Customer:
              </div>
              <p style={{ fontSize: '0.86rem', color: '#78350F', margin: 0 }}>"{booking.specialNotes}"</p>
            </div>
          )}

          {/* Financial Breakdown Table */}
          <div style={{ marginBottom: 20 }}>
            <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#111827', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
              <i className="fas fa-file-invoice-dollar" style={{ color: '#0F5340' }} />
              <span>Itemized Financial Breakdown & Quotes</span>
            </h4>

            <div style={{ background: '#FAF7F2', border: '1px solid #EAE6DE', borderRadius: 8, padding: '16px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '0.86rem', borderBottom: '1px solid #EAE6DE' }}>
                <span>Hall Rental ({booking.eventDaysCount || 1} Days)</span>
                <strong>₹{(bd.hallRental || 0).toLocaleString()}</strong>
              </div>

              {(bd.extraRoomsCost > 0 || booking.selectedExtraRooms > 0) && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '0.86rem', borderBottom: '1px solid #EAE6DE' }}>
                  <span>Extra Rooms ({booking.selectedExtraRooms} rooms × {booking.roomNightsCount || 1} nights)</span>
                  <strong>₹{(bd.extraRoomsCost || 0).toLocaleString()}</strong>
                </div>
              )}

              {bd.cateringCost > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '0.86rem', borderBottom: '1px solid #EAE6DE' }}>
                  <span>Catering Service ({booking.cateringPackageName || 'Feast'})</span>
                  <strong>₹{(bd.cateringCost || 0).toLocaleString()}</strong>
                </div>
              )}

              {bd.decorCost > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '0.86rem', borderBottom: '1px solid #EAE6DE' }}>
                  <span>Decoration Set ({booking.decorPackageName || 'Mandapam'})</span>
                  <strong>₹{(bd.decorCost || 0).toLocaleString()}</strong>
                </div>
              )}

              {bd.musicCost > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '0.86rem', borderBottom: '1px solid #EAE6DE' }}>
                  <span>Music & Orchestra</span>
                  <strong>₹{(bd.musicCost || 0).toLocaleString()}</strong>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0 4px', fontSize: '0.92rem', fontWeight: 700, color: '#111827' }}>
                <span>Customer Estimated Total</span>
                <span>₹{(booking.customerEstimatedTotal || bd.total).toLocaleString()}</span>
              </div>

              {booking.isQuoteAdjusted && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: '0.92rem', fontWeight: 700, color: '#B45309' }}>
                  <span>Owner Final Adjusted Quote</span>
                  <span>₹{(booking.ownerFinalQuote || 0).toLocaleString()}</span>
                </div>
              )}

              {booking.priceAdjustmentReason && (
                <div style={{ fontSize: '0.75rem', color: '#92400E', fontStyle: 'italic', marginTop: 2 }}>
                  * Adjustment Reason: "{booking.priceAdjustmentReason}"
                </div>
              )}
            </div>
          </div>

          {/* Quick Status Updater */}
          <div style={{ background: '#FFFFFF', border: '1px solid #EAE6DE', padding: '14px 18px', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
            <div>
              <strong style={{ fontSize: '0.88rem', color: '#111827' }}>Update Booking Status</strong>
              <div style={{ fontSize: '0.75rem', color: '#718096' }}>Change status according to customer payments and contract state</div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="owner-form-select"
                style={{ width: 170 }}
              >
                <option value="New Request">New Request</option>
                <option value="Under Review">Under Review</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Payment Pending">Payment Pending</option>
                <option value="Partially Paid">Partially Paid</option>
                <option value="Fully Paid">Fully Paid</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Completed">Completed</option>
              </select>

              <button className="btn-owner-primary btn-sm" onClick={handleUpdateStatus}>
                Update Status
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="owner-modal-footer">
          <button className="btn-owner-secondary" onClick={() => { onClose(); onOpenAdjustQuote(booking); }}>
            <i className="fas fa-edit" style={{ color: '#D4AF37' }} /> Adjust Final Quote
          </button>
          <button className="btn-owner-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
