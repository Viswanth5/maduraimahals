import React, { useState } from 'react';
import { useVenue } from '../../context/VenueContext';

export default function OwnerSettings() {
  const { currentVenue, updateVenueStatus, updateCurrentVenue } = useVenue();

  const isVenueActive = currentVenue.venueStatus !== 'unavailable';

  const [bankDetails, setBankDetails] = useState({
    accountHolder: 'Meenakshi Grand Palace Pvt Ltd',
    bankName: 'HDFC Bank',
    accountNumber: '50200084729104',
    ifscCode: 'HDFC0001248',
    branch: 'KK Nagar Branch, Madurai'
  });

  const [notifications, setNotifications] = useState({
    smsAlerts: true,
    whatsappAlerts: true,
    emailReceipts: true,
    dailySummary: true
  });

  const [isSaved, setIsSaved] = useState(false);

  const handleSaveBank = (e) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="owner-settings-view">
      {/* Header */}
      <div className="owner-welcome-bar" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="welcome-greeting-title">Venue Settings & Payouts</h1>
          <p className="welcome-greeting-sub">
            Operational venue status, bank settlement accounts, alert preferences, and account management.
          </p>
        </div>
      </div>

      {isSaved && (
        <div style={{ background: '#E6F4EA', border: '1px solid #A8DAB5', color: '#0D652D', padding: '12px 18px', borderRadius: 8, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <i className="fas fa-check-circle" />
          <span>Settings and payout accounts updated successfully!</span>
        </div>
      )}

      {/* Operational Venue Status */}
      <div className="panel-card" style={{ marginBottom: 24 }}>
        <div className="panel-card-header">
          <h3><i className="fas fa-toggle-on" /> Venue Operational Status</h3>
        </div>
        <div className="panel-card-body">
          <div className="owner-toggle-switch">
            <div>
              <strong>Active for Customer Inquiries & Bookings</strong>
              <div style={{ fontSize: '0.78rem', color: '#5A6A78' }}>
                When disabled, your venue will show as 'Temporarily Unavailable' and no new inquiries will be accepted.
              </div>
            </div>
            <input
              type="checkbox"
              checked={isVenueActive}
              onChange={(e) => updateVenueStatus(e.target.checked ? 'active' : 'unavailable')}
              className="toggle-switch-input"
            />
          </div>
        </div>
      </div>

      {/* Direct Payout Bank Account */}
      <form onSubmit={handleSaveBank}>
        <div className="panel-card" style={{ marginBottom: 24 }}>
          <div className="panel-card-header">
            <h3><i className="fas fa-university" /> Payout & Settlement Bank Account</h3>
          </div>
          <div className="panel-card-body">
            <p style={{ fontSize: '0.84rem', color: '#718096', marginBottom: 16 }}>
              Advance deposits collected online through MaduraiMahals are settled directly to this verified business account within 24 hours.
            </p>

            <div className="owner-form-grid">
              <div className="owner-form-field">
                <label>Account Beneficiary Name *</label>
                <input
                  type="text"
                  required
                  value={bankDetails.accountHolder}
                  onChange={(e) => setBankDetails({ ...bankDetails, accountHolder: e.target.value })}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Bank Name *</label>
                <input
                  type="text"
                  required
                  value={bankDetails.bankName}
                  onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Account Number *</label>
                <input
                  type="text"
                  required
                  value={bankDetails.accountNumber}
                  onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>IFSC Code *</label>
                <input
                  type="text"
                  required
                  value={bankDetails.ifscCode}
                  onChange={(e) => setBankDetails({ ...bankDetails, ifscCode: e.target.value })}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Branch Name</label>
                <input
                  type="text"
                  value={bankDetails.branch}
                  onChange={(e) => setBankDetails({ ...bankDetails, branch: e.target.value })}
                  className="owner-form-input"
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
              <button type="submit" className="btn-owner-primary btn-sm">
                <i className="fas fa-save" /> Save Bank Details
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Notification Preferences */}
      <div className="panel-card">
        <div className="panel-card-header">
          <h3><i className="fas fa-bell" /> Alert & Notification Channels</h3>
        </div>
        <div className="panel-card-body">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="owner-toggle-switch">
              <div>
                <strong>WhatsApp Instant Booking Alerts</strong>
                <div style={{ fontSize: '0.75rem', color: '#718096' }}>Receive immediate alerts when customer requests a date</div>
              </div>
              <input
                type="checkbox"
                checked={notifications.whatsappAlerts}
                onChange={(e) => setNotifications({ ...notifications, whatsappAlerts: e.target.checked })}
                className="toggle-switch-input"
              />
            </div>

            <div className="owner-toggle-switch">
              <div>
                <strong>SMS Transaction Alerts</strong>
                <div style={{ fontSize: '0.75rem', color: '#718096' }}>Get SMS confirmations on advance receipt & quote approval</div>
              </div>
              <input
                type="checkbox"
                checked={notifications.smsAlerts}
                onChange={(e) => setNotifications({ ...notifications, smsAlerts: e.target.checked })}
                className="toggle-switch-input"
              />
            </div>

            <div className="owner-toggle-switch">
              <div>
                <strong>Daily Activity Email Digest</strong>
                <div style={{ fontSize: '0.75rem', color: '#718096' }}>Morning email summary of upcoming events and room occupancy</div>
              </div>
              <input
                type="checkbox"
                checked={notifications.dailySummary}
                onChange={(e) => setNotifications({ ...notifications, dailySummary: e.target.checked })}
                className="toggle-switch-input"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
