import React, { useState } from 'react';
import { useVenue } from '../../context/VenueContext';

export default function OwnerEntertainment() {
  const { currentVenue, updateConfig } = useVenue();

  const [musicConfig, setMusicConfig] = useState(() => {
    const mus = currentVenue.config?.music || {};
    return {
      inHouseAvailable: mus.inHouseAvailable !== false,
      outsideAllowed: mus.outsideAllowed !== false,
      outsideFee: mus.outsideFee || 0,
      inHousePrice: mus.inHousePrice || 15000,
      inHousePackageName: mus.inHousePackageName || 'Traditional Nadaswaram & Classical Orchestra',
      soundPermittedTill: '10:00 PM',
      djAllowed: true,
      djPrice: 20000
    };
  });

  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    updateConfig({ music: musicConfig });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="owner-entertainment-view">
      {/* Header */}
      <div className="owner-welcome-bar" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="welcome-greeting-title">Entertainment & Music Management</h1>
          <p className="welcome-greeting-sub">
            Configure traditional nadaswaram troupes, live orchestra bands, DJ permissions, and acoustic sound policies.
          </p>
        </div>
      </div>

      {isSaved && (
        <div style={{ background: '#E6F4EA', border: '1px solid #A8DAB5', color: '#0D652D', padding: '12px 18px', borderRadius: 8, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <i className="fas fa-check-circle" />
          <span>Entertainment settings saved and synchronized!</span>
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="panel-card">
          <div className="panel-card-header">
            <h3><i className="fas fa-music" /> Music & Orchestra Configuration</h3>
          </div>
          <div className="panel-card-body">
            <div className="owner-form-grid">
              <div className="owner-toggle-switch">
                <div>
                  <strong>In-House Nadaswaram / Orchestra Available</strong>
                  <div style={{ fontSize: '0.75rem', color: '#718096' }}>Provide venue empaneled musicians</div>
                </div>
                <input
                  type="checkbox"
                  checked={musicConfig.inHouseAvailable}
                  onChange={(e) => setMusicConfig({ ...musicConfig, inHouseAvailable: e.target.checked })}
                  className="toggle-switch-input"
                />
              </div>

              <div className="owner-toggle-switch">
                <div>
                  <strong>Outside Orchestra / DJ Allowed</strong>
                  <div style={{ fontSize: '0.75rem', color: '#718096' }}>Allow customer to bring private music artists</div>
                </div>
                <input
                  type="checkbox"
                  checked={musicConfig.outsideAllowed}
                  onChange={(e) => setMusicConfig({ ...musicConfig, outsideAllowed: e.target.checked })}
                  className="toggle-switch-input"
                />
              </div>
            </div>

            <div className="owner-form-grid" style={{ marginTop: 16 }}>
              <div className="owner-form-field">
                <label>In-House Troupe Name *</label>
                <input
                  type="text"
                  required
                  value={musicConfig.inHousePackageName}
                  onChange={(e) => setMusicConfig({ ...musicConfig, inHousePackageName: e.target.value })}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>In-House Music Troupe Price (₹) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={musicConfig.inHousePrice}
                  onChange={(e) => setMusicConfig({ ...musicConfig, inHousePrice: Number(e.target.value) })}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Outside Music / Sound Setup Fee (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={musicConfig.outsideFee}
                  onChange={(e) => setMusicConfig({ ...musicConfig, outsideFee: Number(e.target.value) })}
                  className="owner-form-input"
                  disabled={!musicConfig.outsideAllowed}
                />
              </div>

              <div className="owner-form-field">
                <label>Loudspeaker Permitted Time Limit</label>
                <input
                  type="text"
                  value={musicConfig.soundPermittedTill}
                  onChange={(e) => setMusicConfig({ ...musicConfig, soundPermittedTill: e.target.value })}
                  className="owner-form-input"
                  placeholder="e.g. 10:00 PM"
                />
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
          <button type="submit" className="btn-owner-primary">
            <i className="fas fa-save" /> Save Entertainment Settings
          </button>
        </div>
      </form>
    </div>
  );
}
