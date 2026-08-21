import React, { useState } from 'react';
import { useVenue } from '../../context/VenueContext';

export default function OwnerCatering() {
  const { currentVenue, updateConfig } = useVenue();

  const [cateringConfig, setCateringConfig] = useState(() => {
    const cat = currentVenue.config?.catering || {};
    return {
      inHouseAvailable: cat.inHouseAvailable !== false,
      outsideAllowed: cat.outsideAllowed !== false,
      outsideFee: cat.outsideFee || 10000,
      vegOnly: cat.vegOnly || false,
      kitchenAccessAvailable: cat.kitchenAccessAvailable !== false,
      kitchenUsageCharge: cat.kitchenUsageCharge || 5000,
      packages: cat.packages || [
        { id: 'std_veg', name: 'Traditional South Indian Veg Feast', pricePerPerson: 450, desc: 'Full banana leaf traditional service (18 items + sweet & ice cream)' },
        { id: 'royal_veg', name: 'Royal Chettinad Veg Buffet & Leaf', pricePerPerson: 650, desc: 'Grand traditional feast with live appam, kuzhi paniyaram & vada counters' },
        { id: 'non_veg_deluxe', name: 'Grand Madurai Non-Veg Banquet', pricePerPerson: 850, desc: 'Mutton biryani, chicken chettinad varuval, fish fry & dessert spread' }
      ]
    };
  });

  const [editingPkg, setEditingPkg] = useState(null);
  const [isSaved, setIsSaved] = useState(false);

  const handleSaveConfig = () => {
    updateConfig({ catering: cateringConfig });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleSavePkgModal = (e) => {
    e.preventDefault();
    if (!editingPkg) return;

    if (editingPkg.isNew) {
      const newPkg = {
        ...editingPkg,
        id: 'pkg_' + Date.now(),
        isNew: undefined
      };
      setCateringConfig(prev => ({
        ...prev,
        packages: [...prev.packages, newPkg]
      }));
    } else {
      setCateringConfig(prev => ({
        ...prev,
        packages: prev.packages.map(p => p.id === editingPkg.id ? editingPkg : p)
      }));
    }

    setEditingPkg(null);
  };

  const handleDeletePkg = (pkgId) => {
    if (window.confirm('Delete this catering package?')) {
      setCateringConfig(prev => ({
        ...prev,
        packages: prev.packages.filter(p => p.id !== pkgId)
      }));
    }
  };

  return (
    <div className="owner-catering-view">
      {/* Header */}
      <div className="owner-welcome-bar" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="welcome-greeting-title">Catering & Dining Management</h1>
          <p className="welcome-greeting-sub">
            Configure in-house catering menus, per-person rates, outside caterer permissions, and kitchen access charges.
          </p>
        </div>
        <div>
          <button
            className="btn-owner-primary"
            onClick={() => setEditingPkg({ isNew: true, name: '', pricePerPerson: 500, desc: '' })}
          >
            <i className="fas fa-plus" /> Add Menu Package
          </button>
        </div>
      </div>

      {isSaved && (
        <div style={{ background: '#E6F4EA', border: '1px solid #A8DAB5', color: '#0D652D', padding: '12px 18px', borderRadius: 8, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <i className="fas fa-check-circle" />
          <span>Catering settings & packages updated! Customer booking calculator will now use these rates.</span>
        </div>
      )}

      {/* Global Catering Settings */}
      <div className="panel-card" style={{ marginBottom: 24 }}>
        <div className="panel-card-header">
          <h3><i className="fas fa-sliders-h" /> General Catering Policies & Outside Vendor Rules</h3>
        </div>
        <div className="panel-card-body">
          <div className="owner-form-grid">
            <div className="owner-toggle-switch">
              <div>
                <strong>In-House Catering Available</strong>
                <div style={{ fontSize: '0.75rem', color: '#718096' }}>Offer venue's empaneled traditional catering packages</div>
              </div>
              <input
                type="checkbox"
                checked={cateringConfig.inHouseAvailable}
                onChange={(e) => setCateringConfig({ ...cateringConfig, inHouseAvailable: e.target.checked })}
                className="toggle-switch-input"
              />
            </div>

            <div className="owner-toggle-switch">
              <div>
                <strong>Outside Caterers Allowed</strong>
                <div style={{ fontSize: '0.75rem', color: '#718096' }}>Permit customers to bring their own catering team</div>
              </div>
              <input
                type="checkbox"
                checked={cateringConfig.outsideAllowed}
                onChange={(e) => setCateringConfig({ ...cateringConfig, outsideAllowed: e.target.checked })}
                className="toggle-switch-input"
              />
            </div>
          </div>

          <div className="owner-form-grid" style={{ marginTop: 14 }}>
            <div className="owner-form-field">
              <label>Outside Catering Royalty Fee (₹)</label>
              <input
                type="number"
                min="0"
                value={cateringConfig.outsideFee}
                onChange={(e) => setCateringConfig({ ...cateringConfig, outsideFee: Number(e.target.value) })}
                className="owner-form-input"
                disabled={!cateringConfig.outsideAllowed}
              />
              <span style={{ fontSize: '0.74rem', color: '#718096' }}>
                Applied if customer selects outside caterer.
              </span>
            </div>

            <div className="owner-form-field">
              <label>Kitchen Usage Charge (₹)</label>
              <input
                type="number"
                min="0"
                value={cateringConfig.kitchenUsageCharge}
                onChange={(e) => setCateringConfig({ ...cateringConfig, kitchenUsageCharge: Number(e.target.value) })}
                className="owner-form-input"
              />
              <span style={{ fontSize: '0.74rem', color: '#718096' }}>
                Charge for accessing industrial kitchen & gas pipelines.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
            <button className="btn-owner-primary btn-sm" onClick={handleSaveConfig}>
              <i className="fas fa-save" /> Save General Policies
            </button>
          </div>
        </div>
      </div>

      {/* Menu Packages Table */}
      <div className="panel-card">
        <div className="panel-card-header">
          <h3><i className="fas fa-utensils" /> In-House Menu Packages</h3>
        </div>
        <div className="owner-data-table-wrapper">
          <table className="owner-table">
            <thead>
              <tr>
                <th>Package Name</th>
                <th>Price Per Plate</th>
                <th>Menu Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cateringConfig.packages.map(pkg => (
                <tr key={pkg.id}>
                  <td>
                    <strong>{pkg.name}</strong>
                    <div style={{ fontSize: '0.72rem', color: '#0F5340', fontWeight: 600 }}>Active Package</div>
                  </td>
                  <td>
                    <strong style={{ fontSize: '1.05rem', color: '#111827' }}>₹{pkg.pricePerPerson}</strong>
                    <span style={{ fontSize: '0.75rem', color: '#718096' }}> / person</span>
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

      {/* Add / Edit Package Modal */}
      {editingPkg && (
        <div className="owner-modal-overlay">
          <div className="owner-modal-card" style={{ maxWidth: 540 }}>
            <div className="owner-modal-header">
              <h3>{editingPkg.isNew ? 'Create New Catering Package' : 'Edit Catering Package'}</h3>
              <button className="owner-modal-close" onClick={() => setEditingPkg(null)}>✕</button>
            </div>
            <form onSubmit={handleSavePkgModal}>
              <div className="owner-modal-body">
                <div className="owner-form-field" style={{ marginBottom: 14 }}>
                  <label>Package Title *</label>
                  <input
                    type="text"
                    required
                    value={editingPkg.name}
                    onChange={(e) => setEditingPkg({ ...editingPkg, name: e.target.value })}
                    className="owner-form-input"
                    placeholder="e.g. Royal Chettinad Veg Feast"
                  />
                </div>

                <div className="owner-form-field" style={{ marginBottom: 14 }}>
                  <label>Price Per Plate / Person (₹) *</label>
                  <input
                    type="number"
                    required
                    min="100"
                    value={editingPkg.pricePerPerson}
                    onChange={(e) => setEditingPkg({ ...editingPkg, pricePerPerson: Number(e.target.value) })}
                    className="owner-form-input"
                  />
                </div>

                <div className="owner-form-field">
                  <label>Detailed Menu Items & Inclusions *</label>
                  <textarea
                    rows={4}
                    required
                    value={editingPkg.desc}
                    onChange={(e) => setEditingPkg({ ...editingPkg, desc: e.target.value })}
                    className="owner-form-textarea"
                    placeholder="e.g. Full banana leaf service, 2 sweets, 4 gravies, live poori/vada counter..."
                  />
                </div>
              </div>

              <div className="owner-modal-footer">
                <button type="button" className="btn-owner-secondary" onClick={() => setEditingPkg(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-owner-primary">
                  <i className="fas fa-save" /> Save Package
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
