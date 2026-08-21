import React, { useState, useMemo } from 'react';
import { useVenue } from '../../context/VenueContext';

export default function OwnerCustomers({ onOpenBookingDetails, setActiveTab }) {
  const { bookings } = useVenue();
  const [searchTerm, setSearchTerm] = useState('');

  // Extract unique customers from bookings
  const customers = useMemo(() => {
    const map = {};
    bookings.forEach(b => {
      const key = b.customerPhone || b.customerName;
      if (!map[key]) {
        map[key] = {
          name: b.customerName,
          phone: b.customerPhone,
          email: b.customerEmail || '—',
          city: b.customerCity || 'Madurai',
          bookings: [],
          totalSpend: 0,
          lastEventDate: b.startDate
        };
      }
      map[key].bookings.push(b);
      map[key].totalSpend += (b.ownerFinalQuote || b.customerEstimatedTotal || 0);
    });
    return Object.values(map);
  }, [bookings]);

  const filteredCustomers = useMemo(() => {
    const s = searchTerm.toLowerCase();
    return customers.filter(c =>
      c.name.toLowerCase().includes(s) ||
      c.phone.includes(s) ||
      c.city.toLowerCase().includes(s) ||
      c.email.toLowerCase().includes(s)
    );
  }, [customers, searchTerm]);

  return (
    <div className="owner-customers-view">
      {/* Header */}
      <div className="owner-welcome-bar" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="welcome-greeting-title">Customer Directory</h1>
          <p className="welcome-greeting-sub">
            Maintain customer profiles, event history, contact information, and lifetime booking value.
          </p>
        </div>
      </div>

      {/* Search Filter */}
      <div className="panel-card" style={{ padding: '14px 18px', marginBottom: 20 }}>
        <div style={{ position: 'relative', maxWidth: 400 }}>
          <i className="fas fa-search" style={{ position: 'absolute', left: 12, top: 12, color: '#9CA3AF' }} />
          <input
            type="text"
            placeholder="Search customers by name, phone, city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="owner-form-input"
            style={{ width: '100%', paddingLeft: 34 }}
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="panel-card">
        <div className="owner-data-table-wrapper">
          <table className="owner-table">
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Contact Phone & Email</th>
                <th>Location</th>
                <th>Total Bookings</th>
                <th>Lifetime Value</th>
                <th>Latest Event</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((c, idx) => (
                <tr key={idx}>
                  <td>
                    <div className="table-customer-name">{c.name}</div>
                    <div style={{ fontSize: '0.72rem', color: '#0F5340', fontWeight: 600 }}>Verified Customer</div>
                  </td>
                  <td>
                    <div><strong>{c.phone}</strong></div>
                    <div className="table-customer-meta">{c.email}</div>
                  </td>
                  <td>{c.city}</td>
                  <td>
                    <strong>{c.bookings.length}</strong> Event(s)
                  </td>
                  <td className="table-amount-cell">
                    ₹{c.totalSpend.toLocaleString()}
                  </td>
                  <td>
                    <div><strong>{c.lastEventDate}</strong></div>
                    <div className="table-customer-meta">{c.bookings[0]?.eventType}</div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        className="btn-owner-secondary btn-sm"
                        onClick={() => onOpenBookingDetails(c.bookings[0])}
                        title="View latest booking"
                      >
                        <i className="fas fa-eye" /> View
                      </button>
                      <button
                        className="btn-owner-secondary btn-sm"
                        onClick={() => setActiveTab('messages')}
                        title="Open message thread"
                      >
                        <i className="fas fa-comment-dots" /> Message
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
