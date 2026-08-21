import React from 'react';
import { useVenue } from '../../context/VenueContext';
import { useAuth } from '../../auth/AuthContext';

export default function OwnerOverview({ setActiveTab, onOpenBookingDetails, onOpenBlockDates, onOpenAddBooking, onOpenOnboarding }) {
  const { currentVenue, bookings } = useVenue();
  const { user, profile, ownerProfile } = useAuth();

  // Dynamic Owner Name & Greeting
  const ownerName = profile?.full_name || ownerProfile?.owner_name || user?.user_metadata?.owner_name || currentVenue.ownerName || 'Naveen Kumar';

  // Format today's date cleanly
  const today = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const formattedDate = today.toLocaleDateString('en-IN', options);

  // Time-based greeting
  const hour = today.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  // Metrics computation from real booking state
  const upcomingBookings = bookings.filter(b => b.status === 'Confirmed' || b.status === 'Fully Paid' || b.status === 'Partially Paid' || b.status === 'Under Review');
  const pendingRequests = bookings.filter(b => b.status === 'New Request' || b.status === 'Under Review');

  const totalMonthlyRevenue = bookings
    .filter(b => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + (b.paidAmount || (b.status === 'Confirmed' || b.status === 'Fully Paid' ? (b.ownerFinalQuote || b.customerEstimatedTotal || 0) : 0)), 0);

  const formattedRevenue = totalMonthlyRevenue > 0
    ? (totalMonthlyRevenue >= 100000 ? (totalMonthlyRevenue / 100000).toFixed(1) + 'L' : totalMonthlyRevenue.toLocaleString())
    : '0';

  // Room Inventory
  const totalRooms = currentVenue.roomsDetails?.totalRooms || 14;
  const occupiedRooms = bookings
    .filter(b => b.status === 'Confirmed' || b.status === 'Fully Paid' || b.status === 'Partially Paid')
    .reduce((sum, b) => sum + (b.roomsRequired || 0), 0);

  const availableRooms = Math.max(0, totalRooms - occupiedRooms);

  // Days Open in current month
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const bookedDays = bookings
    .filter(b => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + (b.eventDaysCount || 1), 0);
  const openDays = Math.max(0, daysInMonth - bookedDays);

  // Helper status class for pill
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

  return (
    <div className="owner-overview-view">
      {/* ── 3. WELCOME AREA ── */}
      <div className="owner-welcome-bar">
        <div>
          <h1 className="welcome-greeting-title">{greeting}, Mr. {ownerName}</h1>
          <p className="welcome-greeting-sub">
            Manage <strong>{currentVenue.name}</strong> ({currentVenue.area || 'Madurai'}), bookings, and availability.
          </p>
        </div>
        <div className="welcome-date-badge">
          <i className="far fa-calendar-alt" style={{ color: '#0F5340' }} />
          <span>{formattedDate}</span>
        </div>
      </div>

      {/* ── 31. ACTION CENTER ── */}
      <div className="action-center-banner">
        <div className="action-center-header">
          <i className="fas fa-exclamation-circle" />
          <span>Action Required</span>
        </div>
        <div className="action-items-row">
          <button className="action-chip-btn" onClick={() => setActiveTab('requests')}>
            <span className="action-chip-badge">{pendingRequests.length}</span>
            <span>Booking requests need review</span>
          </button>
          
          {currentVenue.onboardingComplete !== true && (
            <button className="action-chip-btn" onClick={() => onOpenOnboarding && onOpenOnboarding(currentVenue.onboardingStep || 1)}>
              <span className="action-chip-badge" style={{ background: '#D97706' }}>!</span>
              <span>Complete Venue Profile (Step {currentVenue.onboardingStep || 1})</span>
            </button>
          )}

          <button className="action-chip-btn" onClick={() => setActiveTab('rooms')}>
            <span className="action-chip-badge" style={{ background: '#0F5340' }}>{availableRooms}</span>
            <span>Rooms available for upcoming dates</span>
          </button>
        </div>
      </div>

      {/* ── 4. KEY BUSINESS SUMMARY (METRICS) ── */}
      <div className="metrics-grid-summary">
        {/* Metric 1 */}
        <div className="metric-card-box">
          <div className="metric-card-header">
            <span className="metric-card-label">Upcoming Bookings</span>
            <i className="fas fa-calendar-check metric-card-icon" />
          </div>
          <div className="metric-card-value">{upcomingBookings.length}</div>
          <div className="metric-card-context accent-emerald">
            <span>{upcomingBookings.length > 0 ? `Next: ${upcomingBookings[0].startDate}` : 'No bookings queued'}</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="metric-card-box">
          <div className="metric-card-header">
            <span className="metric-card-label">Pending Requests</span>
            <i className="fas fa-clock metric-card-icon" style={{ color: '#D97706' }} />
          </div>
          <div className="metric-card-value" style={{ color: pendingRequests.length > 0 ? '#B45309' : '#111827' }}>
            {pendingRequests.length}
          </div>
          <div className="metric-card-context">
            <span>Requires owner response</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="metric-card-box">
          <div className="metric-card-header">
            <span className="metric-card-label">This Month's Revenue</span>
            <i className="fas fa-rupee-sign metric-card-icon" />
          </div>
          <div className="metric-card-value">₹{formattedRevenue}</div>
          <div className="metric-card-context accent-emerald">
            <span>Collected & Confirmed</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="metric-card-box">
          <div className="metric-card-header">
            <span className="metric-card-label">Available Dates</span>
            <i className="fas fa-calendar-day metric-card-icon" />
          </div>
          <div className="metric-card-value">{openDays} <span style={{ fontSize: '0.9rem', color: '#718096', fontWeight: 500 }}>/ {daysInMonth}</span></div>
          <div className="metric-card-context">
            <span>{today.toLocaleString('en-IN', { month: 'long' })} Open</span>
          </div>
        </div>

        {/* Metric 5 */}
        <div className="metric-card-box">
          <div className="metric-card-header">
            <span className="metric-card-label">Occupied Rooms</span>
            <i className="fas fa-bed metric-card-icon" />
          </div>
          <div className="metric-card-value">{occupiedRooms} <span style={{ fontSize: '0.9rem', color: '#718096', fontWeight: 500 }}>/ {totalRooms}</span></div>
          <div className="metric-card-context">
            <span>{availableRooms} Rooms Available</span>
          </div>
        </div>

        {/* Metric 6 */}
        <div className="metric-card-box">
          <div className="metric-card-header">
            <span className="metric-card-label">Average Rating</span>
            <i className="fas fa-star metric-card-icon" style={{ color: '#D4AF37' }} />
          </div>
          <div className="metric-card-value">
            {currentVenue.rating && currentVenue.rating > 0 ? `${currentVenue.rating} ★` : 'No reviews yet'}
          </div>
          <div className="metric-card-context accent-gold">
            <span>{currentVenue.reviewCount ? `Based on ${currentVenue.reviewCount} Reviews` : 'Verified Venue'}</span>
          </div>
        </div>
      </div>

      {/* ── TWO-COLUMN SECTION: UPCOMING BOOKINGS + TODAY'S ACTIVITY ── */}
      <div className="dashboard-content-grid">
        {/* LEFT: UPCOMING BOOKINGS TABLE */}
        <div className="panel-card">
          <div className="panel-card-header">
            <h3>
              <i className="fas fa-calendar-check" />
              <span>Upcoming Bookings ({currentVenue.name})</span>
            </h3>
            <button className="panel-header-action" onClick={() => setActiveTab('bookings')}>
              View All ({bookings.length})
            </button>
          </div>
          <div className="owner-data-table-wrapper">
            {bookings.length === 0 ? (
              <div style={{ padding: '40px 20px', textAlign: 'center', color: '#718096' }}>
                <i className="fas fa-calendar-times" style={{ fontSize: '2.4rem', color: '#CBD5E1', marginBottom: 12 }} />
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>No upcoming bookings yet.</h4>
                <p style={{ fontSize: '0.85rem', marginBottom: 16 }}>New customer requests for {currentVenue.name} will appear here.</p>
                <button className="btn-owner-primary btn-sm" onClick={onOpenAddBooking}>
                  <i className="fas fa-plus-circle" /> Add Walk-in Booking
                </button>
              </div>
            ) : (
              <table className="owner-table">
                <thead>
                  <tr>
                    <th>Customer & Event</th>
                    <th>Dates & Duration</th>
                    <th>Guests & Rooms</th>
                    <th>Status</th>
                    <th>Total Quote</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.slice(0, 5).map(b => (
                    <tr key={b.id}>
                      <td>
                        <div className="table-customer-name">{b.customerName}</div>
                        <div className="table-customer-meta">{b.eventType || b.selectedEvents?.join(' + ')}</div>
                      </td>
                      <td>
                        <div><strong>{b.startDate}</strong></div>
                        <div className="table-customer-meta">{b.eventDaysCount || 1} Day(s)</div>
                      </td>
                      <td>
                        <div>{b.guests} Guests</div>
                        <div className="table-customer-meta">{b.roomsRequired || 0} Rooms</div>
                      </td>
                      <td>
                        <span className={`status-pill ${getStatusClass(b.status)}`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="table-amount-cell">
                        ₹{(b.ownerFinalQuote || b.customerEstimatedTotal || 0).toLocaleString()}
                      </td>
                      <td>
                        <button
                          className="btn-owner-secondary btn-sm"
                          onClick={() => onOpenBookingDetails(b)}
                          title="Review booking specs"
                        >
                          <i className="fas fa-eye" /> Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* RIGHT: TODAY'S ACTIVITY FEED */}
        <div className="panel-card">
          <div className="panel-card-header">
            <h3>
              <i className="fas fa-bolt" />
              <span>Today's Activity</span>
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#718096' }}>Live Activity Stream</span>
          </div>
          <div className="panel-card-body">
            {bookings.length === 0 ? (
              <div style={{ padding: '30px 16px', textAlign: 'center', color: '#718096', fontSize: '0.86rem' }}>
                <i className="fas fa-history" style={{ fontSize: '1.8rem', color: '#CBD5E1', marginBottom: 8 }} />
                <div>No recent activity.</div>
              </div>
            ) : (
              <div className="activity-feed-list">
                {bookings.slice(0, 4).map((b, i) => (
                  <div key={b.id || i} className="activity-item">
                    <div className={`activity-icon-bubble ${b.status === 'Confirmed' ? 'payment' : 'request'}`}>
                      <i className={b.status === 'Confirmed' ? 'fas fa-check-circle' : 'fas fa-inbox'} />
                    </div>
                    <div className="activity-content">
                      <div className="activity-title">
                        {b.status === 'Confirmed' ? 'Booking Confirmed' : 'New booking request received'}
                      </div>
                      <div className="activity-sub">
                        {b.customerName} • {b.eventType} ({b.startDate})
                      </div>
                    </div>
                    <div className="activity-time">{b.requestDate ? b.requestDate.split(' ')[1] || 'Today' : 'Today'}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── 32. DASHBOARD QUICK ACTIONS ── */}
      <div className="panel-card" style={{ marginBottom: 0 }}>
        <div className="panel-card-header">
          <h3>
            <i className="fas fa-magic" />
            <span>Quick Actions for {currentVenue.name}</span>
          </h3>
        </div>
        <div className="panel-card-body">
          <div className="quick-actions-bar">
            <button className="quick-action-btn" onClick={onOpenAddBooking}>
              <i className="fas fa-plus-circle" />
              <span>Add Walk-in Booking</span>
            </button>
            <button className="quick-action-btn" onClick={onOpenBlockDates}>
              <i className="fas fa-calendar-times" />
              <span>Block Dates</span>
            </button>
            <button className="quick-action-btn" onClick={() => setActiveTab('calendar')}>
              <i className="fas fa-calendar-alt" />
              <span>Update Availability</span>
            </button>
            <button className="quick-action-btn" onClick={() => setActiveTab('rooms')}>
              <i className="fas fa-bed" />
              <span>Manage Rooms</span>
            </button>
            <button className="quick-action-btn" onClick={() => setActiveTab('catering')}>
              <i className="fas fa-utensils" />
              <span>Add Catering Package</span>
            </button>
            <button className="quick-action-btn" onClick={() => setActiveTab('decoration')}>
              <i className="fas fa-spa" />
              <span>Add Decoration Package</span>
            </button>
            <button className="quick-action-btn" onClick={() => setActiveTab('pricing')}>
              <i className="fas fa-tags" />
              <span>Update Pricing</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
