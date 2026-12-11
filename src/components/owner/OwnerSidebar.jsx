import React from 'react';
import { useVenue } from '../../context/VenueContext';

export default function OwnerSidebar({ activeTab, setActiveTab, mobileOpen, setMobileOpen }) {
  const { currentVenue, bookings, messages } = useVenue();

  // Compute live badges
  const pendingRequestsCount = bookings.filter(b => b.status === 'New Request' || b.status === 'Under Review').length;
  const unreadMessagesCount = messages ? Object.values(messages).reduce((acc, msgList) => acc + (Array.isArray(msgList) ? msgList.length : 0), 0) : 0;

  const navItems = [
    { id: 'overview', label: 'Dashboard', icon: 'fa-chart-pie' },
    { id: 'bookings', label: 'Bookings', icon: 'fa-calendar-check', badge: bookings.length },
    { id: 'requests', label: 'Requests', icon: 'fa-inbox', badge: pendingRequestsCount, alertBadge: pendingRequestsCount > 0 },
    { id: 'calendar', label: 'Calendar', icon: 'fa-calendar-alt' },
    { id: 'my-mahal', label: 'My Mahal', icon: 'fa-hotel' },
    { id: 'layout-designer', label: 'Layout Designer', icon: 'fa-drafting-compass' },
    { id: 'rooms', label: 'Rooms', icon: 'fa-bed' },
    { id: 'catering', label: 'Catering', icon: 'fa-utensils' },
    { id: 'decoration', label: 'Decoration', icon: 'fa-spa' },
    { id: 'entertainment', label: 'Entertainment', icon: 'fa-music' },
    { id: 'pricing', label: 'Pricing', icon: 'fa-tags' },
    { id: 'customers', label: 'Customers', icon: 'fa-users' },
    { id: 'messages', label: 'Messages', icon: 'fa-comments', badge: unreadMessagesCount },
    { id: 'reviews', label: 'Reviews', icon: 'fa-star' },
    { id: 'earnings', label: 'Earnings', icon: 'fa-wallet' },
    { id: 'verification', label: 'Verification', icon: 'fa-shield-alt' },
    { id: 'settings', label: 'Settings', icon: 'fa-cog' }
  ];

  const handleNav = (tabId) => {
    setActiveTab(tabId);
    if (setMobileOpen) setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePreviewVenue = () => {
    window.open(`/mahal/${currentVenue.slug || currentVenue.id}`, '_blank');
  };

  return (
    <aside className={`owner-sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
      {/* Brand & Portal Type */}
      <div className="sidebar-brand">
        <a href="/" className="sidebar-logo">
          Madurai<span>Mahals</span>
        </a>
        <span className="sidebar-badge-portal">Partner</span>
      </div>

      {/* Venue Indicator */}
      <div className="sidebar-venue-badge">
        <span className="venue-badge-label">Active Venue</span>
        <div className="venue-badge-name" title={currentVenue.name}>
          {currentVenue.name}
        </div>
      </div>

      {/* Navigation List */}
      <nav className="sidebar-nav-list">
        {navItems.map(item => (
          <button
            key={item.id}
            className={`sidebar-nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => handleNav(item.id)}
          >
            <div className="nav-item-left">
              <i className={`fas ${item.icon} nav-icon`} />
              <span>{item.label}</span>
            </div>
            {item.badge !== undefined && item.badge > 0 && (
              <span className={`nav-count-badge ${item.alertBadge ? 'alert' : ''}`}>
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Footer Preview Link */}
      <div className="sidebar-footer">
        <button className="sidebar-preview-btn" onClick={handlePreviewVenue} title="View public customer page">
          <i className="fas fa-external-link-alt" />
          <span>Customer Preview</span>
        </button>
      </div>
    </aside>
  );
}
