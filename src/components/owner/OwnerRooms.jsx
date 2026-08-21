import React, { useState } from 'react';
import { useVenue } from '../../context/VenueContext';

export default function OwnerRooms() {
  const { currentVenue, updateConfig } = useVenue();

  const [roomConfig, setRoomConfig] = useState(() => {
    return {
      includedRoomsCount: currentVenue.config?.includedRoomsCount || 4,
      extraRoomPricePerNight: currentVenue.config?.extraRoomPricePerNight || 2500,
      totalRoomsCount: 14,
      roomCategories: currentVenue.config?.roomCategories || [
        { id: 'std_ac', name: 'Standard AC Guest Room', count: 12, pricePerNight: 2500, maxGuests: 3, isAvailable: true },
        { id: 'deluxe_suite', name: 'Royal Bridal Suite', count: 2, pricePerNight: 4000, maxGuests: 4, isAvailable: true }
      ]
    };
  });

  const [isSaved, setIsSaved] = useState(false);
  const [editingRoomModal, setEditingRoomModal] = useState(null);

  const handleSaveConfig = () => {
    updateConfig({
      includedRoomsCount: Number(roomConfig.includedRoomsCount),
      extraRoomPricePerNight: Number(roomConfig.extraRoomPricePerNight),
      roomCategories: roomConfig.roomCategories
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleToggleRoomAvailability = (roomId) => {
    setRoomConfig(prev => ({
      ...prev,
      roomCategories: prev.roomCategories.map(r => r.id === roomId ? { ...r, isAvailable: !r.isAvailable } : r)
    }));
  };

  const handleSaveRoomModal = (e) => {
    e.preventDefault();
    if (!editingRoomModal) return;

    if (editingRoomModal.isNew) {
      const newRoom = {
        ...editingRoomModal,
        id: 'room_' + Date.now(),
        isNew: undefined
      };
      setRoomConfig(prev => ({
        ...prev,
        roomCategories: [...prev.roomCategories, newRoom]
      }));
    } else {
      setRoomConfig(prev => ({
        ...prev,
        roomCategories: prev.roomCategories.map(r => r.id === editingRoomModal.id ? editingRoomModal : r)
      }));
    }

    setEditingRoomModal(null);
  };

  const handleDeleteRoom = (roomId) => {
    if (window.confirm('Are you sure you want to delete this room type?')) {
      setRoomConfig(prev => ({
        ...prev,
        roomCategories: prev.roomCategories.filter(r => r.id !== roomId)
      }));
    }
  };

  return (
    <div className="owner-rooms-view">
      {/* Header */}
      <div className="owner-welcome-bar" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="welcome-greeting-title">Room & Accommodation Management</h1>
          <p className="welcome-greeting-sub">
            Configure included guest rooms, extra room night rates, bridal suites, and availability.
          </p>
        </div>
        <div>
          <button
            className="btn-owner-primary"
            onClick={() => setEditingRoomModal({ isNew: true, name: '', count: 4, pricePerNight: 3000, maxGuests: 3, isAvailable: true })}
          >
            <i className="fas fa-plus" /> Add Room Category
          </button>
        </div>
      </div>

      {isSaved && (
        <div style={{ background: '#E6F4EA', border: '1px solid #A8DAB5', color: '#0D652D', padding: '12px 18px', borderRadius: 8, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <i className="fas fa-check-circle" />
          <span>Room configurations updated and synced with customer booking engine!</span>
        </div>
      )}

      {/* Global Room Settings Card */}
      <div className="panel-card" style={{ marginBottom: 24 }}>
        <div className="panel-card-header">
          <h3><i className="fas fa-sliders-h" /> Hall Booking Room Inclusions & Extra Rates</h3>
        </div>
        <div className="panel-card-body">
          <div className="owner-form-grid">
            <div className="owner-form-field">
              <label>Included Rooms (Complimentary with Hall Rental)</label>
              <input
                type="number"
                min="0"
                value={roomConfig.includedRoomsCount}
                onChange={(e) => setRoomConfig(prev => ({ ...prev, includedRoomsCount: e.target.value }))}
                className="owner-form-input"
              />
              <span style={{ fontSize: '0.74rem', color: '#718096' }}>
                These rooms are included for free when a customer books the main hall.
              </span>
            </div>

            <div className="owner-form-field">
              <label>Default Extra Room Price Per Night (₹)</label>
              <input
                type="number"
                min="0"
                value={roomConfig.extraRoomPricePerNight}
                onChange={(e) => setRoomConfig(prev => ({ ...prev, extraRoomPricePerNight: e.target.value }))}
                className="owner-form-input"
              />
              <span style={{ fontSize: '0.74rem', color: '#718096' }}>
                Charged per additional guest room requested by customer per night.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
            <button className="btn-owner-primary btn-sm" onClick={handleSaveConfig}>
              <i className="fas fa-save" /> Save Room Pricing Rules
            </button>
          </div>
        </div>
      </div>

      {/* Room Categories List */}
      <div className="panel-card">
        <div className="panel-card-header">
          <h3><i className="fas fa-bed" /> Configured Room Categories</h3>
        </div>
        <div className="owner-data-table-wrapper">
          <table className="owner-table">
            <thead>
              <tr>
                <th>Room Type</th>
                <th>Total Rooms</th>
                <th>Price / Night</th>
                <th>Max Occupancy</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {roomConfig.roomCategories.map(r => (
                <tr key={r.id}>
                  <td>
                    <strong>{r.name}</strong>
                    <div style={{ fontSize: '0.75rem', color: '#718096' }}>AC Deluxe Attached Bath</div>
                  </td>
                  <td>{r.count || 4} Rooms</td>
                  <td><strong>₹{r.pricePerNight?.toLocaleString()}</strong> / night</td>
                  <td>{r.maxGuests || 3} Guests</td>
                  <td>
                    <button
                      className={`venue-status-pill ${r.isAvailable !== false ? 'active' : 'unavailable'}`}
                      onClick={() => handleToggleRoomAvailability(r.id)}
                    >
                      <span className="status-dot" />
                      <span>{r.isAvailable !== false ? 'Active' : 'Blocked'}</span>
                    </button>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        className="btn-owner-secondary btn-sm"
                        onClick={() => setEditingRoomModal({ ...r })}
                      >
                        <i className="fas fa-pen" /> Edit
                      </button>
                      <button
                        className="btn-owner-danger btn-sm"
                        onClick={() => handleDeleteRoom(r.id)}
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

      {/* Edit/Add Room Modal */}
      {editingRoomModal && (
        <div className="owner-modal-overlay">
          <div className="owner-modal-card" style={{ maxWidth: 500 }}>
            <div className="owner-modal-header">
              <h3>{editingRoomModal.isNew ? 'Add Room Category' : 'Edit Room Category'}</h3>
              <button className="owner-modal-close" onClick={() => setEditingRoomModal(null)}>✕</button>
            </div>
            <form onSubmit={handleSaveRoomModal}>
              <div className="owner-modal-body">
                <div className="owner-form-field" style={{ marginBottom: 14 }}>
                  <label>Room Category Name *</label>
                  <input
                    type="text"
                    required
                    value={editingRoomModal.name}
                    onChange={(e) => setEditingRoomModal({ ...editingRoomModal, name: e.target.value })}
                    className="owner-form-input"
                    placeholder="e.g. Deluxe Bridal Suite"
                  />
                </div>

                <div className="owner-form-grid" style={{ marginBottom: 14 }}>
                  <div className="owner-form-field">
                    <label>Total Room Inventory</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={editingRoomModal.count}
                      onChange={(e) => setEditingRoomModal({ ...editingRoomModal, count: Number(e.target.value) })}
                      className="owner-form-input"
                    />
                  </div>

                  <div className="owner-form-field">
                    <label>Price Per Night (₹)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={editingRoomModal.pricePerNight}
                      onChange={(e) => setEditingRoomModal({ ...editingRoomModal, pricePerNight: Number(e.target.value) })}
                      className="owner-form-input"
                    />
                  </div>
                </div>

                <div className="owner-form-field">
                  <label>Max Guests per Room</label>
                  <input
                    type="number"
                    min="1"
                    value={editingRoomModal.maxGuests}
                    onChange={(e) => setEditingRoomModal({ ...editingRoomModal, maxGuests: Number(e.target.value) })}
                    className="owner-form-input"
                  />
                </div>
              </div>

              <div className="owner-modal-footer">
                <button type="button" className="btn-owner-secondary" onClick={() => setEditingRoomModal(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-owner-primary">
                  <i className="fas fa-save" /> Save Room Type
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
