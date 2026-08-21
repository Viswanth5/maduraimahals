import React, { useState } from 'react';
import { useVenue } from '../../context/VenueContext';

export default function OwnerDecoration() {
  const { currentVenue, updateConfig } = useVenue();

  const [decorConfig, setDecorConfig] = useState(() => {
    const dec = currentVenue.config?.decoration || {};
    return {
      inHouseAvailable: dec.inHouseAvailable !== false,
      outsideAllowed: dec.outsideAllowed !== false,
      outsideFee: dec.outsideFee || 5000,
      packages: dec.packages || [
        { id: 'decor_basic', name: 'Basic Stage Mandapam & Entrance', price: 18000, desc: 'Stage backdrop, traditional entrance arch & minimal lighting' },
        { id: 'decor_traditional', name: 'Traditional Fresh Jasmine Canopy', price: 32000, desc: 'Natural Madurai jasmine mandapam, banana trees & thoranam' },
        { id: 'decor_royal', name: 'Royal Grand Floral & Illumination', price: 55000, desc: 'Bespoke floral wall, chandelier lights, carpet & entrance tunnel' }
      ]
    };
  });

  const [editingPkg, setEditingPkg] = useState(null);
  const [isSaved, setIsSaved] = useState(false);

  const handleSaveConfig = () => {
    updateConfig({ decoration: decorConfig });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleSavePkgModal = (e) => {
    e.preventDefault();
    if (!editingPkg) return;

    if (editingPkg.isNew) {
      const newPkg = {
        ...editingPkg,
        id: 'decor_' + Date.now(),
        isNew: undefined
      };
      setDecorConfig(prev => ({
        ...prev,
        packages: [...prev.packages, newPkg]
      }));
    } else {
      setDecorConfig(prev => ({
        ...prev,
        packages: prev.packages.map(p => p.id === editingPkg.id ? editingPkg : p)
      }));
    }

    setEditingPkg(null);
  };

  const handleDeletePkg = (pkgId) => {
    if (window.confirm('Delete this decoration package?')) {
      setDecorConfig(prev => ({
        ...prev,
        packages: prev.packages.filter(p => p.id !== pkgId)
      }));
    }
  };

  return (
    <div className="owner-decoration-view">
      {/* Header */}
      <div className="owner-welcome-bar" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="welcome-greeting-title">Decoration & Stage Floral Management</h1>
          <p className="welcome-greeting-sub">
            Configure stage backdrops, fresh jasmine mandapams, entrance illumination, and outside decorator permissions.
          </p>
        </div>
        <div>
          <button
            className="btn-owner-primary"
            onClick={() => setEditingPkg({ isNew: true, name: '', price: 25000, desc: '' })}
          >
            <i className="fas fa-plus" /> Add Decor Package
          </button>
        </div>
      </div>

      {isSaved && (
        <div style={{ background: '#E6F4EA', border: '1px solid #A8DAB5', color: '#0D652D', padding: '12px 18px', borderRadius: 8, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <i className="fas fa-check-circle" />
          <span>Decoration packages & vendor settings saved!</span>
        </div>
      )}

      {/* Global Decor Policies */}
      <div className="panel-card" style={{ marginBottom: 24 }}>
        <div className="panel-card-header">
          <h3><i className="fas fa-sliders-h" /> General Decoration Policies</h3>
        </div>
        <div className="panel-card-body">
          <div className="owner-form-grid">
            <div className="owner-toggle-switch">
              <div>
                <strong>In-House Floral & Stage Decor Available</strong>
                <div style={{ fontSize: '0.75rem', color: '#718096' }}>Offer venue's specialized stage decoration sets</div>
              </div>
              <input
                type="checkbox"
                checked={decorConfig.inHouseAvailable}
                onChange={(e) => setDecorConfig({ ...decorConfig, inHouseAvailable: e.target.checked })}
                className="toggle-switch-input"
              />
            </div>

            <div className="owner-toggle-switch">
              <div>
                <strong>Outside Decorators Allowed</strong>
                <div style={{ fontSize: '0.75rem', color: '#718096' }}>Permit customer's private event decorators</div>
              </div>
              <input
                type="checkbox"
                checked={decorConfig.outsideAllowed}
                onChange={(e) => setDecorConfig({ ...decorConfig, outsideAllowed: e.target.checked })}
                className="toggle-switch-input"
              />
            </div>
          </div>

          <div className="owner-form-grid" style={{ marginTop: 14 }}>
            <div className="owner-form-field">
              <label>Outside Decorator Setup & Cleaning Fee (₹)</label>
              <input
                type="number"
                min="0"
                value={decorConfig.outsideFee}
                onChange={(e) => setDecorConfig({ ...decorConfig, outsideFee: Number(e.target.value) })}
                className="owner-form-input"
                disabled={!decorConfig.outsideAllowed}
              />
              <span style={{ fontSize: '0.74rem', color: '#718096' }}>
                Applied when customer brings outside decorator team.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
            <button className="btn-owner-primary btn-sm" onClick={handleSaveConfig}>
              <i className="fas fa-save" /> Save Decor Policies
            </button>
          </div>
        </div>
      </div>

      {/* Packages Table */}
      <div className="panel-card">
        <div className="panel-card-header">
          <h3><i className="fas fa-spa" /> Configured Decoration Sets</h3>
        </div>
        <div className="owner-data-table-wrapper">
          <table className="owner-table">
            <thead>
              <tr>
                <th>Package Title</th>
                <th>Package Price</th>
                <th>Theme & Scope</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {decorConfig.packages.map(pkg => (
                <tr key={pkg.id}>
                  <td>
                    <strong>{pkg.name}</strong>
                    <div style={{ fontSize: '0.72rem', color: '#0F5340', fontWeight: 600 }}>Active Option</div>
                  </td>
                  <td>
                    <strong style={{ fontSize: '1.05rem', color: '#111827' }}>₹{pkg.price?.toLocaleString()}</strong>
                  </td>
                  <td style={{ maxWidth: 360 }}>
                    <div style={{ fontSize: '0.84rem', color: '#4A5568' }}>{pkg.desc}</div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        className="btn-owner-secondary btn-sm"
                        onClick={() => setEditingPkg({ ...pkg })}
                      >
                        <i className="fas fa-pen" /> Edit
                      </button>
                      <button
                        className="btn-owner-danger btn-sm"
                        onClick={() => handleDeletePkg(pkg.id)}
                      >
                        <i className="fas fa-trash" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Decor Modal */}
      {editingPkg && (
        <div className="owner-modal-overlay">
          <div className="owner-modal-card" style={{ maxWidth: 540 }}>
            <div className="owner-modal-header">
              <h3>{editingPkg.isNew ? 'Add Decoration Set' : 'Edit Decoration Set'}</h3>
              <button className="owner-modal-close" onClick={() => setEditingPkg(null)}>✕</button>
            </div>
            <form onSubmit={handleSavePkgModal}>
              <div className="owner-modal-body">
                <div className="owner-form-field" style={{ marginBottom: 14 }}>
                  <label>Decoration Package Name *</label>
                  <input
                    type="text"
                    required
                    value={editingPkg.name}
                    onChange={(e) => setEditingPkg({ ...editingPkg, name: e.target.value })}
                    className="owner-form-input"
                    placeholder="e.g. Royal Grand Floral & Illumination"
                  />
                </div>

                <div className="owner-form-field" style={{ marginBottom: 14 }}>
                  <label>Package Fixed Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1000"
                    value={editingPkg.price}
                    onChange={(e) => setEditingPkg({ ...editingPkg, price: Number(e.target.value) })}
                    className="owner-form-input"
                  />
                </div>

                <div className="owner-form-field">
                  <label>Inclusions & Floral Specs *</label>
                  <textarea
                    rows={4}
                    required
                    value={editingPkg.desc}
                    onChange={(e) => setEditingPkg({ ...editingPkg, desc: e.target.value })}
                    className="owner-form-textarea"
                    placeholder="e.g. Fresh jasmine mandapam, entrance arch, carpet, sofa, stage lights..."
                  />
                </div>
              </div>

              <div className="owner-modal-footer">
                <button type="button" className="btn-owner-secondary" onClick={() => setEditingPkg(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-owner-primary">
                  <i className="fas fa-save" /> Save Decor Package
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
