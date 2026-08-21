import React, { useState, useMemo } from 'react';
import { useVenue } from '../../context/VenueContext';

export default function OwnerBookings({ onOpenBookingDetails, onOpenAddBooking, onOpenAdjustQuote }) {
  const { bookings, updateBookingStatus } = useVenue();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');
  const [selectedMonthFilter, setSelectedMonthFilter] = useState('ALL');

  // Status Filter Tabs
  const statusTabs = [
    { key: 'ALL', label: 'All Bookings', count: bookings.length },
    { key: 'New Request', label: 'New Requests', count: bookings.filter(b => b.status === 'New Request').length },
    { key: 'Under Review', label: 'Under Review', count: bookings.filter(b => b.status === 'Under Review').length },
    { key: 'Confirmed', label: 'Confirmed', count: bookings.filter(b => b.status === 'Confirmed').length },
    { key: 'Fully Paid', label: 'Fully Paid', count: bookings.filter(b => b.status === 'Fully Paid').length },
    { key: 'Cancelled', label: 'Cancelled', count: bookings.filter(b => b.status === 'Cancelled').length },
    { key: 'Completed', label: 'Completed', count: bookings.filter(b => b.status === 'Completed').length }
  ];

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

  // Filtered Bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      // Search match
      const search = searchTerm.toLowerCase();
      const matchSearch =
        !search ||
        (b.id && b.id.toLowerCase().includes(search)) ||
        (b.customerName && b.customerName.toLowerCase().includes(search)) ||
        (b.customerPhone && b.customerPhone.includes(search)) ||
        (b.eventType && b.eventType.toLowerCase().includes(search));

      // Status match
      const matchStatus = selectedStatusFilter === 'ALL' || b.status === selectedStatusFilter;

      // Month match
      const matchMonth =
        selectedMonthFilter === 'ALL' ||
        (b.startDate && b.startDate.startsWith(selectedMonthFilter));

      return matchSearch && matchStatus && matchMonth;
    });
  }, [bookings, searchTerm, selectedStatusFilter, selectedMonthFilter]);

  const handleQuickStatusChange = (bookingId, newStatus) => {
    updateBookingStatus(bookingId, newStatus);
  };

  return (
    <div className="owner-bookings-view">
      {/* Header Bar with Add Booking CTA */}
      <div className="owner-welcome-bar" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="welcome-greeting-title">Bookings Management</h1>
          <p className="welcome-greeting-sub">
            Track, filter, review, and manage all customer reservations and quotes.
          </p>
        </div>
        <div>
          <button className="btn-owner-primary" onClick={onOpenAddBooking}>
            <i className="fas fa-plus" />
            <span>Add Walk-in Booking</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs Bar */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 10, marginBottom: 16 }}>
        {statusTabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setSelectedStatusFilter(tab.key)}
            style={{
              padding: '7px 14px',
              borderRadius: 20,
              fontSize: '0.8rem',
              fontWeight: 600,
              border: selectedStatusFilter === tab.key ? '1px solid #0F5340' : '1px solid #DCD6CD',
              background: selectedStatusFilter === tab.key ? '#0F5340' : '#FFFFFF',
              color: selectedStatusFilter === tab.key ? '#FFFFFF' : '#4A5568',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: 6
            }}
          >
            <span>{tab.label}</span>
            <span
              style={{
                fontSize: '0.7rem',
                background: selectedStatusFilter === tab.key ? 'rgba(255,255,255,0.2)' : '#F0ECE4',
                color: selectedStatusFilter === tab.key ? '#FFFFFF' : '#1F2937',
                padding: '1px 6px',
                borderRadius: 10
              }}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search & Month Filter Controls */}
      <div
        className="panel-card"
        style={{
          padding: '14px 18px',
          marginBottom: 20,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 14,
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <div style={{ display: 'flex', gap: 12, flex: 1, minWidth: 280 }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <i
              className="fas fa-search"
              style={{ position: 'absolute', left: 12, top: 12, color: '#9CA3AF', fontSize: '0.85rem' }}
            />
            <input
              type="text"
              placeholder="Search by customer name, phone, booking ID (e.g. MM-782910)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="owner-form-input"
              style={{ width: '100%', paddingLeft: 34 }}
            />
          </div>
          <select
            value={selectedMonthFilter}
            onChange={(e) => setSelectedMonthFilter(e.target.value)}
            className="owner-form-select"
            style={{ width: 170 }}
          >
            <option value="ALL">All Months</option>
            <option value="2026-08">August 2026</option>
            <option value="2026-09">September 2026</option>
            <option value="2026-10">October 2026</option>
            <option value="2026-11">November 2026</option>
            <option value="2026-12">December 2026</option>
          </select>
        </div>

        <div style={{ fontSize: '0.84rem', color: '#718096' }}>
          Showing <strong>{filteredBookings.length}</strong> of {bookings.length} reservations
        </div>
      </div>

      {/* Bookings Table Panel */}
      <div className="panel-card">
        <div className="owner-data-table-wrapper">
          <table className="owner-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer Name</th>
                <th>Event Type</th>
                <th>Event Dates</th>
                <th>Guests & Rooms</th>
                <th>Quote Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px 20px', color: '#718096' }}>
                    <i className="fas fa-inbox" style={{ fontSize: '2rem', color: '#CBD5E1', display: 'block', marginBottom: 10 }} />
                    No bookings found matching your search and filter criteria.
                  </td>
                </tr>
              ) : (
                filteredBookings.map(b => (
                  <tr key={b.id}>
                    <td>
                      <strong style={{ color: '#0F5340', fontSize: '0.82rem' }}>{b.id}</strong>
                      <div style={{ fontSize: '0.7rem', color: '#9CA3AF' }}>{b.source || 'Online'}</div>
                    </td>
                    <td>
                      <div className="table-customer-name">{b.customerName}</div>
                      <div className="table-customer-meta">
                        <i className="fas fa-phone-alt" style={{ fontSize: '0.65rem', marginRight: 4 }} />
                        {b.customerPhone}
                      </div>
                    </td>
                    <td>
                      <div><strong>{b.eventType || b.selectedEvents?.join(' + ')}</strong></div>
                      <div style={{ fontSize: '0.72rem', color: '#718096' }}>
                        {b.cateringChoice === 'in_house' ? 'In-house Catering' : b.cateringChoice === 'outside' ? 'Outside Catering' : 'No Catering'}
                      </div>
                    </td>
                    <td>
                      <div><strong>{b.startDate}</strong></div>
                      <div className="table-customer-meta">
                        {b.endDate && b.endDate !== b.startDate ? `to ${b.endDate} (${b.eventDaysCount} Days)` : '1 Day Event'}
                      </div>
                    </td>
                    <td>
                      <div>{b.guests} Guests</div>
                      <div className="table-customer-meta">
                        {b.roomsRequired || 4} Rooms ({b.roomNightsCount || 1} Night)
                      </div>
                    </td>
                    <td className="table-amount-cell">
                      <div>₹{(b.ownerFinalQuote || b.customerEstimatedTotal || 0).toLocaleString()}</div>
                      {b.isQuoteAdjusted && (
                        <span style={{ fontSize: '0.68rem', color: '#B45309', fontWeight: 600 }}>
                          Adjusted Quote
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={`status-pill ${getStatusClass(b.status)}`}>
                        {b.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          className="btn-owner-secondary btn-sm"
                          onClick={() => onOpenBookingDetails(b)}
                          title="View Full Booking Configuration"
                        >
                          <i className="fas fa-eye" />
                        </button>
                        {b.status === 'New Request' && (
                          <button
                            className="btn-owner-primary btn-sm"
                            onClick={() => handleQuickStatusChange(b.id, 'Confirmed')}
                            title="Accept and Confirm"
                          >
                            <i className="fas fa-check" />
                          </button>
                        )}
                        <button
                          className="btn-owner-secondary btn-sm"
                          onClick={() => onOpenAdjustQuote(b)}
                          title="Modify Final Quote"
                        >
                          <i className="fas fa-edit" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
