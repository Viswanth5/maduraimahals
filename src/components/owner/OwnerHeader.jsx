import React, { useState, useRef, useEffect } from 'react';
import { useVenue } from '../../context/VenueContext';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../auth/AuthContext';

export default function OwnerHeader({ mobileOpen, setMobileOpen, setActiveTab }) {
  const { user, profile, ownerProfile, signOut } = useAuth();
  const {
    venues,
    activeVenueId,
    setActiveVenueId,
    currentVenue,
    updateVenueStatus,
    notifications,
    markNotificationAsRead,
    markAllNotificationsRead
  } = useVenue();

  const { lang, setLang } = useLanguage();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const unreadNotifs = notifications.filter(n => !n.read);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleVenueChange = (e) => {
    setActiveVenueId(e.target.value);
  };

  const toggleVenueStatus = () => {
    const nextStatus = currentVenue.venueStatus === 'active' ? 'unavailable' : 'active';
    updateVenueStatus(nextStatus);
  };

  const handleNotificationClick = (notif) => {
    markNotificationAsRead(notif.id);
    if (notif.actionLink) {
      setActiveTab(notif.actionLink);
    }
    setNotifOpen(false);
  };

  const isVenueActive = currentVenue.venueStatus !== 'unavailable';

  return (
    <header className="owner-top-header">
      {/* Left: Hamburger & Venue Dropdown & Status */}
      <div className="header-left-group">
        <button
          className="mobile-menu-toggle"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          <i className="fas fa-bars" />
        </button>

        <div className="venue-selector-box">
          <select
            className="venue-selector-dropdown"
            value={activeVenueId}
            onChange={handleVenueChange}
          >
            {venues.map(v => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.area})
              </option>
            ))}
          </select>
        </div>

        {/* Live Venue Status Toggle */}
        <button
          className={`venue-status-pill ${isVenueActive ? 'active' : 'unavailable'}`}
          onClick={toggleVenueStatus}
          title="Click to toggle venue availability"
        >
          <span className="status-dot" />
          <span>{isVenueActive ? 'Venue Active' : 'Venue Temporarily Unavailable'}</span>
        </button>
      </div>

      {/* Right: Notifications, Language, Profile */}
      <div className="header-right-group">
        {/* Language selector */}
        <button
          className="header-lang-btn"
          onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}
          title="Switch Language"
        >
          <i className="fas fa-globe" />
          <span>{lang === 'en' ? 'தமிழ்' : 'English'}</span>
        </button>

        {/* Notification Bell */}
        <div className="notif-bell-container" ref={notifRef}>
          <button
            className="notif-bell-btn"
            onClick={() => setNotifOpen(!notifOpen)}
            aria-label="Notifications"
          >
            <i className="far fa-bell" />
            {unreadNotifs.length > 0 && (
              <span className="notif-badge-bubble">{unreadNotifs.length}</span>
            )}
          </button>

          {notifOpen && (
            <div className="notif-dropdown-card animate-fade-in">
              <div className="notif-dropdown-header">
                <h4>Notifications ({unreadNotifs.length} new)</h4>
                {unreadNotifs.length > 0 && (
                  <button onClick={markAllNotificationsRead}>Mark all read</button>
                )}
              </div>

              <div className="notif-list">
                {notifications.length === 0 ? (
                  <div style={{ padding: '20px', textAlign: 'center', color: '#718096', fontSize: '0.82rem' }}>
                    No notifications
                  </div>
                ) : (
                  notifications.map(n => (
                    <div
                      key={n.id}
                      className={`notif-item ${!n.read ? 'unread' : ''}`}
                      onClick={() => handleNotificationClick(n)}
                    >
                      <div className="notif-item-title">{n.title}</div>
                      <div className="notif-item-desc">{n.description}</div>
                      <div className="notif-item-time">{n.timestamp}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Owner Profile Dropdown */}
        <div className="owner-profile-dropdown" ref={profileRef}>
          <button className="owner-profile-btn" onClick={() => setProfileOpen(!profileOpen)}>
            <div className="owner-avatar">
              {(profile?.full_name || ownerProfile?.owner_name || user?.user_metadata?.owner_name || currentVenue.ownerName || 'O').charAt(0).toUpperCase()}
            </div>
            <div className="owner-info">
              <div className="owner-name">
                {profile?.full_name || ownerProfile?.owner_name || user?.user_metadata?.owner_name || currentVenue.ownerName || 'Naveen Kumar'}
              </div>
              <div className="owner-role">
                {currentVenue.name || ownerProfile?.business_name || 'Mahal Owner'}
              </div>
            </div>
            <i className="fas fa-chevron-down" style={{ fontSize: '0.7rem', color: '#718096', marginLeft: 4 }} />
          </button>

          {profileOpen && (
            <div className="notif-dropdown-card" style={{ width: 220, right: 0 }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid #EAE6DE' }}>
                <strong style={{ fontSize: '0.84rem', color: '#111827' }}>
                  {profile?.full_name || ownerProfile?.owner_name || 'Venue Owner'}
                </strong>
                <div style={{ fontSize: '0.75rem', color: '#718096' }}>
                  {user?.email || 'owner@maduraimahals.com'}
                </div>
                <div style={{
                  display: 'inline-block',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  color: ownerProfile?.verification_status === 'verified' ? '#22543D' : '#975A16',
                  background: ownerProfile?.verification_status === 'verified' ? '#C6F6D5' : '#FEFCBF',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  marginTop: '4px'
                }}>
                  {ownerProfile?.verification_status === 'verified' ? 'Verified Owner' : 'Pending Verification'}
                </div>
              </div>
              <div style={{ padding: '6px' }}>
                <button
                  className="sidebar-nav-item"
                  style={{ color: '#2D3748', padding: '8px 12px' }}
                  onClick={() => {
                    setActiveTab('settings');
                    setProfileOpen(false);
                  }}
                >
                  <i className="fas fa-cog nav-icon" style={{ color: '#4A5568' }} />
                  <span>Account Settings</span>
                </button>
                <button
                  className="sidebar-nav-item"
                  style={{ color: '#2D3748', padding: '8px 12px' }}
                  onClick={() => {
                    window.history.pushState({}, '', '/');
                    window.dispatchEvent(new Event('popstate'));
                  }}
                >
                  <i className="fas fa-arrow-left nav-icon" style={{ color: '#4A5568' }} />
                  <span>Explore Mahals</span>
                </button>
                <button
                  className="sidebar-nav-item"
                  style={{ color: '#C53030', padding: '8px 12px', borderTop: '1px solid #F0ECE4', marginTop: 4 }}
                  onClick={async () => {
                    await signOut();
                    window.history.pushState({}, '', '/login');
                    window.dispatchEvent(new Event('popstate'));
                  }}
                >
                  <i className="fas fa-sign-out-alt nav-icon" style={{ color: '#C53030' }} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
