import React from 'react';
import { useVenue } from '../../context/VenueContext';

export default function OwnerEarnings({ onOpenBookingDetails }) {
  const { bookings } = useVenue();

  // Financial aggregates
  const totalGrossRevenue = 5420000; // ₹54.2 Lakhs (FY 2026-27)
  const thisMonthRevenue = 1840000;
  const upcomingProjectedRevenue = 2150000;

  const totalPaidAmount = bookings
    .filter(b => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + (b.paidAmount || 0), 0);

  const totalPendingAmount = bookings
    .filter(b => b.status !== 'Cancelled' && b.status !== 'Completed')
    .reduce((sum, b) => sum + (b.pendingAmount || 0), 0);

  // Revenue Streams Distribution (Percentages & Amounts)
  const streams = [
    { label: 'Hall Rental', amount: 3360000, percent: 62, icon: 'fa-hotel', color: '#0F5340' },
    { label: 'Catering Feasts', amount: 1140000, percent: 21, icon: 'fa-utensils', color: '#B8941F' },
    { label: 'Extra Rooms & Suites', amount: 430000, percent: 8, icon: 'fa-bed', color: '#3B82F6' },
    { label: 'Stage & Floral Decor', amount: 325000, percent: 6, icon: 'fa-spa', color: '#8B5CF6' },
    { label: 'Nadaswaram & Music', amount: 165000, percent: 3, icon: 'fa-music', color: '#EC4899' }
  ];

  return (
    <div className="owner-earnings-view">
      {/* Header */}
      <div className="owner-welcome-bar" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="welcome-greeting-title">Earnings & Revenue Analytics</h1>
          <p className="welcome-greeting-sub">
            Realized revenue, upcoming receipts, and financial breakdown by venue service streams.
          </p>
        </div>
      </div>

      {/* Top Financial Cards */}
      <div className="metrics-grid-summary" style={{ marginBottom: 24 }}>
        <div className="metric-card-box">
          <div className="metric-card-header">
            <span className="metric-card-label">This Month's Revenue</span>
            <i className="fas fa-rupee-sign metric-card-icon" />
          </div>
          <div className="metric-card-value">₹18.4L</div>
          <div className="metric-card-context accent-emerald">
            <span>August 2026 Realized</span>
          </div>
        </div>

        <div className="metric-card-box">
          <div className="metric-card-header">
            <span className="metric-card-label">Year to Date (FY 2026)</span>
            <i className="fas fa-chart-line metric-card-icon" />
          </div>
          <div className="metric-card-value">₹54.2L</div>
          <div className="metric-card-context">
            <span>Apr 2026 – Aug 2026</span>
          </div>
        </div>

        <div className="metric-card-box">
          <div className="metric-card-header">
            <span className="metric-card-label">Upcoming Projected</span>
            <i className="fas fa-clock metric-card-icon" style={{ color: '#D97706' }} />
          </div>
          <div className="metric-card-value">₹21.5L</div>
          <div className="metric-card-context accent-gold">
            <span>Sep – Nov 2026 Confirmed</span>
          </div>
        </div>

        <div className="metric-card-box">
          <div className="metric-card-header">
            <span className="metric-card-label">Pending Balance</span>
            <i className="fas fa-hand-holding-usd metric-card-icon" style={{ color: '#DC2626' }} />
          </div>
          <div className="metric-card-value">₹{(totalPendingAmount / 100000).toFixed(1)}L</div>
          <div className="metric-card-context">
            <span>Due before event dates</span>
          </div>
        </div>
      </div>

      {/* Revenue Breakdown by Service Stream */}
      <div className="panel-card" style={{ marginBottom: 24 }}>
        <div className="panel-card-header">
          <h3><i className="fas fa-pie-chart" /> Revenue Breakdown by Service Category</h3>
          <span style={{ fontSize: '0.8rem', color: '#718096' }}>FY 2026-27</span>
        </div>
        <div className="panel-card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            {streams.map(st => (
              <div
                key={st.label}
                style={{
                  padding: '16px',
                  background: '#FAF7F2',
                  border: '1px solid #EAE6DE',
                  borderRadius: 8
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#4A5568' }}>{st.label}</span>
                  <i className={`fas ${st.icon}`} style={{ color: st.color, fontSize: '0.9rem' }} />
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#111827', marginBottom: 4 }}>
                  ₹{(st.amount / 100000).toFixed(1)}L
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ flex: 1, height: 6, background: '#E5E0D8', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ width: `${st.percent}%`, height: '100%', background: st.color }} />
                  </div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4A5568' }}>{st.percent}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Per-Booking Ledger Table */}
      <div className="panel-card">
        <div className="panel-card-header">
          <h3><i className="fas fa-list-alt" /> Per-Booking Financial Ledger & Service Breakdown</h3>
        </div>
        <div className="owner-data-table-wrapper">
          <table className="owner-table">
            <thead>
              <tr>
                <th>Booking ID & Customer</th>
                <th>Hall Revenue</th>
                <th>Catering Revenue</th>
                <th>Rooms</th>
                <th>Decor & Music</th>
                <th>Total Value</th>
                <th>Paid / Pending</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => {
                const bk = b.financialBreakdown || {
                  hallRental: 150000,
                  cateringCost: 80000,
                  extraRoomsCost: 5000,
                  decorCost: 32000,
                  musicCost: 15000,
                  total: b.ownerFinalQuote || b.customerEstimatedTotal || 282000
                };

                return (
                  <tr key={b.id}>
                    <td>
                      <strong>{b.customerName}</strong>
                      <div style={{ fontSize: '0.72rem', color: '#718096' }}>{b.id} • {b.startDate}</div>
                    </td>
                    <td>₹{(bk.hallRental || 0).toLocaleString()}</td>
                    <td>₹{(bk.cateringCost || 0).toLocaleString()}</td>
                    <td>₹{(bk.extraRoomsCost || 0).toLocaleString()}</td>
                    <td>₹{((bk.decorCost || 0) + (bk.musicCost || 0)).toLocaleString()}</td>
                    <td className="table-amount-cell">
                      ₹{(b.ownerFinalQuote || b.customerEstimatedTotal || 0).toLocaleString()}
                    </td>
                    <td>
                      <div style={{ fontSize: '0.8rem', color: '#0F5340', fontWeight: 600 }}>
                        Paid: ₹{(b.paidAmount || 0).toLocaleString()}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#B45309' }}>
                        Due: ₹{(b.pendingAmount || 0).toLocaleString()}
                      </div>
                    </td>
                    <td>
                      <button
                        className="btn-owner-secondary btn-sm"
                        onClick={() => onOpenBookingDetails(b)}
                      >
                        <i className="fas fa-receipt" /> Split
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
