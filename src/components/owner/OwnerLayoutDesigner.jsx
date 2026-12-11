import React, { useState, useEffect, useMemo } from 'react';
import { useVenue } from '../../context/VenueContext';
import { useAuth } from '../../auth/AuthContext';
import { fetchOwnerMahalLayout, saveOwnerMahalLayout } from '../../auth/authService';
import MahalLayoutCanvas from '../layout/MahalLayoutCanvas';
import {
  DEFAULT_CANVAS_WIDTH,
  DEFAULT_CANVAS_HEIGHT,
  createLayoutElement,
  sanitizeLayoutElements,
  calculateLayoutCapacities,
} from '../../utils/layoutUtils';

const LOCAL_LAYOUT_PREFIX = 'madurai_mahals_layout_';

export default function OwnerLayoutDesigner() {
  const { currentVenue } = useVenue();
  const { ownerProfile } = useAuth();

  const mahalId = currentVenue?.dbMahalId || null;
  const ownerRecordId = currentVenue?.ownerRecordId || ownerProfile?.id || null;
  const storageKey = `${LOCAL_LAYOUT_PREFIX}${mahalId || currentVenue?.slug || currentVenue?.id}`;

  const [elements, setElements] = useState([]);
  const [activeZone, setActiveZone] = useState('hall'); // 'hall' (Stage & Seating) | 'dining' (Separate Dining Area)
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [status, setStatus] = useState('draft'); // 'draft' | 'published'
  const [selectedId, setSelectedId] = useState(null);
  const [zoom, setZoom] = useState(0.85);
  const [isPreview, setIsPreview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingAction, setSavingAction] = useState(null); // 'draft' | 'published' | null
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Load owner's layout from Supabase (or local fallback if migration not yet run)
  useEffect(() => {
    let active = true;
    async function loadLayout() {
      setLoading(true);
      setFeedback({ type: '', text: '' });
      setSelectedId(null);

      if (mahalId) {
        const res = await fetchOwnerMahalLayout(mahalId);
        if (!active) return;
        if (res?.data) {
          setElements(sanitizeLayoutElements(res.data.layout_data?.elements));
          setStatus(res.data.status || 'draft');
          setLoading(false);
          return;
        }
      }

      // Fallback to localStorage cache for this specific venue
      try {
        const cached = localStorage.getItem(storageKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          setElements(sanitizeLayoutElements(parsed.elements));
          setStatus(parsed.status || 'draft');
        } else {
          setElements([]);
          setStatus('draft');
        }
      } catch {
        setElements([]);
        setStatus('draft');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadLayout();
    return () => { active = false; };
  }, [mahalId, storageKey]);

  const capacities = useMemo(() => calculateLayoutCapacities(elements), [elements]);
  const zoneElements = useMemo(
    () =>
      activeZone === 'dining'
        ? elements.filter((el) => el.type === 'dining_group')
        : elements.filter((el) => el.type === 'stage' || el.type === 'seating_block'),
    [elements, activeZone]
  );
  const selectedElement = useMemo(
    () => zoneElements.find((el) => el.id === selectedId) || null,
    [zoneElements, selectedId]
  );

  const handleAddElement = (type) => {
    if (type === 'dining_group' && activeZone !== 'dining') {
      setActiveZone('dining');
    } else if (type !== 'dining_group' && activeZone !== 'hall') {
      setActiveZone('hall');
    }
    const countOfType = elements.filter((el) => el.type === type).length;
    const newEl = createLayoutElement(type, countOfType);
    setElements((prev) => [...prev, newEl]);
    setSelectedId(newEl.id);
    setIsPreview(false);
  };

  const handleChangeElement = (id, patch) => {
    setElements((prev) =>
      prev.map((el) => (el.id === id ? { ...el, ...patch } : el))
    );
  };

  const handleDeleteElement = (id) => {
    setElements((prev) => prev.filter((el) => el.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const persistLayout = async (targetStatus) => {
    setSavingAction(targetStatus);
    setFeedback({ type: '', text: '' });

    const sanitized = sanitizeLayoutElements(elements);
    const calc = calculateLayoutCapacities(sanitized);

    // Always cache locally per venue
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          status: targetStatus,
          elements: sanitized,
          calculatedGuestCapacity: calc.guestCapacity,
          calculatedDiningCapacity: calc.diningCapacity,
          updatedAt: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage quota errors
    }

    if (mahalId && ownerRecordId) {
      const { error } = await saveOwnerMahalLayout({
        mahalId,
        ownerRecordId,
        status: targetStatus,
        canvasWidth: DEFAULT_CANVAS_WIDTH,
        canvasHeight: DEFAULT_CANVAS_HEIGHT,
        layoutData: { elements: sanitized },
        calculatedGuestCapacity: calc.guestCapacity,
        calculatedDiningCapacity: calc.diningCapacity,
      });

      if (error) {
        setStatus(targetStatus);
        setSavingAction(null);
        setFeedback({
          type: 'warning',
          text: `Saved locally, but Supabase sync failed (${error.message}). Please ensure supabase/migrations/002_mahal_layouts.sql has been executed.`,
        });
        return;
      }
    }

    setStatus(targetStatus);
    setSavingAction(null);
    setFeedback({
      type: 'success',
      text:
        targetStatus === 'published'
          ? 'Layout published! Customers can now view this top-down layout and calculated capacities on your Mahal Details page.'
          : 'Layout saved as draft. Customers will not see it until you publish.',
    });
  };

  return (
    <div className={`layout-designer-root ${isFullscreen ? 'layout-fullscreen-active' : ''}`}>
      {/* Top Header & Capacity Summary */}
      <div className="layout-designer-topbar">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <h1 className="welcome-greeting-title" style={{ margin: 0 }}>
              Mahal Visual Layout Designer
            </h1>
            <span className={`layout-status-badge ${status}`}>
              <i className={`fas ${status === 'published' ? 'fa-check-circle' : 'fa-pencil-alt'}`} />
              {status === 'published' ? 'Published' : 'Draft'}
            </span>
          </div>
          <p className="welcome-greeting-sub" style={{ margin: 0 }}>
            Design your Mahal Stage, Guest Seating Area, and Dining Area for <strong>{currentVenue.name}</strong>.
          </p>
        </div>

        <div className="layout-metrics-strip">
          <div className="layout-metric-pill">
            <i className="fas fa-chair" />
            <div>
              <span className="lbl">Calculated Seating</span>
              <strong>{capacities.guestCapacity.toLocaleString()} Guests</strong>
            </div>
          </div>

          <div className="layout-metric-pill">
            <i className="fas fa-utensils" />
            <div>
              <span className="lbl">Calculated Dining</span>
              <strong>{capacities.diningCapacity.toLocaleString()} Seats</strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="btn-owner-secondary"
              onClick={() => {
                setIsPreview((p) => !p);
                setSelectedId(null);
              }}
            >
              <i className={`fas ${isPreview ? 'fa-edit' : 'fa-eye'}`} />{' '}
              {isPreview ? 'Back to Editor' : 'Preview'}
            </button>

            <button
              type="button"
              className="btn-owner-secondary"
              disabled={savingAction !== null}
              onClick={() => persistLayout('draft')}
            >
              <i className={`fas ${savingAction === 'draft' ? 'fa-spinner fa-spin' : 'fa-save'}`} />{' '}
              Save Draft
            </button>

            <button
              type="button"
              className="btn-owner-primary"
              disabled={savingAction !== null}
              onClick={() => persistLayout('published')}
            >
              <i className={`fas ${savingAction === 'published' ? 'fa-spinner fa-spin' : 'fa-globe'}`} />{' '}
              Publish Layout
            </button>
          </div>
        </div>
      </div>

      {feedback.text && (
        <div
          style={{
            background: feedback.type === 'warning' ? '#FEF3C7' : '#E6F4EA',
            border: `1px solid ${feedback.type === 'warning' ? '#F59E0B' : '#A8DAB5'}`,
            color: feedback.type === 'warning' ? '#92400E' : '#0D652D',
            padding: '12px 16px',
            borderRadius: 10,
            fontSize: '0.88rem',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <i className={`fas ${feedback.type === 'warning' ? 'fa-exclamation-triangle' : 'fa-check-circle'}`} />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Zone Switcher Tabs (Main Hall vs Separate Dining Area) */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div className="layout-zone-tabs">
          <button
            type="button"
            className={`layout-zone-tab ${activeZone === 'hall' ? 'active' : ''}`}
            onClick={() => {
              setActiveZone('hall');
              setSelectedId(null);
            }}
          >
            <i className="fas fa-chair" />
            <span>Main Hall (Stage &amp; Guest Seating)</span>
          </button>
          <button
            type="button"
            className={`layout-zone-tab ${activeZone === 'dining' ? 'active' : ''}`}
            onClick={() => {
              setActiveZone('dining');
              setSelectedId(null);
            }}
          >
            <i className="fas fa-utensils" />
            <span>Dining Area (Separate)</span>
          </button>
        </div>

        <button
          type="button"
          className="btn-layout-tool"
          onClick={() => setIsFullscreen((fs) => !fs)}
        >
          <i className={`fas ${isFullscreen ? 'fa-compress' : 'fa-expand'}`} />
          <span>{isFullscreen ? 'Exit Full Screen' : 'Full Screen'}</span>
        </button>
      </div>

      {/* Main Workspace */}
      <div className="layout-designer-workspace">
        {/* Left: Toolbar + Canvas */}
        <div className="layout-canvas-card">
          <div className="layout-toolbar">
            {!isPreview ? (
              <div className="layout-add-group">
                {activeZone === 'hall' ? (
                  <>
                    <button type="button" className="btn-layout-tool" onClick={() => handleAddElement('stage')}>
                      <i className="fas fa-crown" /> + Mahal Stage
                    </button>
                    <button type="button" className="btn-layout-tool" onClick={() => handleAddElement('seating_block')}>
                      <i className="fas fa-chair" /> + Guest Seating
                    </button>
                  </>
                ) : (
                  <button type="button" className="btn-layout-tool" onClick={() => handleAddElement('dining_group')}>
                    <i className="fas fa-utensils" /> + Dining Area
                  </button>
                )}
              </div>
            ) : (
              <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#0F5340' }}>
                <i className="fas fa-eye" style={{ marginRight: 6 }} />
                Customer Read-Only Preview Mode
              </div>
            )}

            <div className="layout-zoom-controls">
              <button type="button" title="Zoom Out" onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))))}>
                <i className="fas fa-minus" />
              </button>
              <span>{Math.round(zoom * 100)}%</span>
              <button type="button" title="Zoom In" onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))))}>
                <i className="fas fa-plus" />
              </button>
              <button type="button" title="Reset Zoom" onClick={() => setZoom(0.85)}>
                <i className="fas fa-compress-arrows-alt" />
              </button>
            </div>
          </div>

          {loading ? (
            <div style={{ padding: 60, textAlign: 'center', color: '#64748B' }}>
              <i className="fas fa-spinner fa-spin" style={{ marginRight: 8 }} />
              Loading layout...
            </div>
          ) : (
            <MahalLayoutCanvas
              elements={zoneElements}
              canvasWidth={DEFAULT_CANVAS_WIDTH}
              canvasHeight={DEFAULT_CANVAS_HEIGHT}
              zoom={zoom}
              readOnly={isPreview}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onChangeElement={handleChangeElement}
              emptyMessage={
                activeZone === 'dining'
                  ? 'Click "+ Dining Area" above to add dining tables and chairs for your separate dining hall.'
                  : 'Click "+ Mahal Stage" and "+ Guest Seating" above to design your main hall.'
              }
            />
          )}
        </div>

        {/* Right: Element Inspector */}
        <aside className="layout-inspector-panel">
          <h4>
            <span>
              <i className="fas fa-sliders-h" style={{ marginRight: 7, color: '#B8941F' }} />
              Element Properties
            </span>
          </h4>

          {!selectedElement ? (
            <p style={{ fontSize: '0.84rem', color: '#64748B', lineHeight: 1.55, margin: 0 }}>
              {isPreview
                ? 'Switch back to Editor mode to move, resize, rotate, or customize elements.'
                : 'Select any Stage, Guest Seating block, or Dining Area on the canvas to customize its dimensions, seats, tables, spacing, or rotation.'}
            </p>
          ) : (
            <>
              <div className="inspector-field">
                <label>Label</label>
                <input
                  type="text"
                  value={selectedElement.label}
                  onChange={(e) => handleChangeElement(selectedElement.id, { label: e.target.value })}
                />
              </div>

              <div className="inspector-grid-2">
                <div className="inspector-field">
                  <label>Width (px)</label>
                  <input
                    type="number"
                    min="90"
                    max={DEFAULT_CANVAS_WIDTH}
                    value={selectedElement.width}
                    onChange={(e) => handleChangeElement(selectedElement.id, { width: Math.max(90, Number(e.target.value) || 90) })}
                  />
                </div>
                <div className="inspector-field">
                  <label>Height (px)</label>
                  <input
                    type="number"
                    min="64"
                    max={DEFAULT_CANVAS_HEIGHT}
                    value={selectedElement.height}
                    onChange={(e) => handleChangeElement(selectedElement.id, { height: Math.max(64, Number(e.target.value) || 64) })}
                  />
                </div>
              </div>

              <div className="inspector-field">
                <label>Rotation ({selectedElement.rotation || 0}°)</label>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input
                    type="range"
                    min="0"
                    max="345"
                    step="15"
                    style={{ flex: 1 }}
                    value={selectedElement.rotation || 0}
                    onChange={(e) => handleChangeElement(selectedElement.id, { rotation: Number(e.target.value) })}
                  />
                  <button
                    type="button"
                    className="btn-layout-tool"
                    style={{ padding: '5px 9px' }}
                    onClick={() => handleChangeElement(selectedElement.id, { rotation: ((selectedElement.rotation || 0) + 90) % 360 })}
                  >
                    +90°
                  </button>
                </div>
              </div>

              {/* Stage-specific controls */}
              {selectedElement.type === 'stage' && (
                <div className="inspector-grid-2">
                  <div className="inspector-field">
                    <label>Stage Width (ft)</label>
                    <input
                      type="number"
                      min="5"
                      value={selectedElement.stageWidthFt || 40}
                      onChange={(e) => handleChangeElement(selectedElement.id, { stageWidthFt: Math.max(1, Number(e.target.value) || 1) })}
                    />
                  </div>
                  <div className="inspector-field">
                    <label>Stage Depth (ft)</label>
                    <input
                      type="number"
                      min="5"
                      value={selectedElement.stageDepthFt || 16}
                      onChange={(e) => handleChangeElement(selectedElement.id, { stageDepthFt: Math.max(1, Number(e.target.value) || 1) })}
                    />
                  </div>
                </div>
              )}

              {/* Seating-specific controls */}
              {selectedElement.type === 'seating_block' && (
                <>
                  <div className="inspector-grid-2">
                    <div className="inspector-field">
                      <label>Rows</label>
                      <input
                        type="number"
                        min="1"
                        max="40"
                        value={selectedElement.rows}
                        onChange={(e) => handleChangeElement(selectedElement.id, { rows: Math.max(1, Math.min(40, Number(e.target.value) || 1)) })}
                      />
                    </div>
                    <div className="inspector-field">
                      <label>Chairs / Row</label>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={selectedElement.chairsPerRow}
                        onChange={(e) => handleChangeElement(selectedElement.id, { chairsPerRow: Math.max(1, Math.min(50, Number(e.target.value) || 1)) })}
                      />
                    </div>
                  </div>
                  <div className="inspector-grid-2">
                    <div className="inspector-field">
                      <label>Row Spacing</label>
                      <input
                        type="number"
                        min="2"
                        max="24"
                        value={selectedElement.rowSpacing}
                        onChange={(e) => handleChangeElement(selectedElement.id, { rowSpacing: Math.max(2, Number(e.target.value) || 2) })}
                      />
                    </div>
                    <div className="inspector-field">
                      <label>Chair Spacing</label>
                      <input
                        type="number"
                        min="2"
                        max="20"
                        value={selectedElement.chairSpacing}
                        onChange={(e) => handleChangeElement(selectedElement.id, { chairSpacing: Math.max(2, Number(e.target.value) || 2) })}
                      />
                    </div>
                  </div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0F5340', background: '#FAF7F2', padding: '8px 10px', borderRadius: 8 }}>
                    Block Seating: {(selectedElement.rows * selectedElement.chairsPerRow).toLocaleString()} Guests
                  </div>
                </>
              )}

              {/* Dining-specific controls */}
              {selectedElement.type === 'dining_group' && (
                <>
                  <div className="inspector-field">
                    <label>Table Shape</label>
                    <select
                      value={selectedElement.tableShape}
                      onChange={(e) => handleChangeElement(selectedElement.id, { tableShape: e.target.value })}
                    >
                      <option value="rectangle">Rectangular Tables</option>
                      <option value="round">Round Banquet Tables</option>
                    </select>
                  </div>
                  <div className="inspector-grid-2">
                    <div className="inspector-field">
                      <label>Total Tables</label>
                      <input
                        type="number"
                        min="1"
                        max="60"
                        value={selectedElement.tablesCount}
                        onChange={(e) => handleChangeElement(selectedElement.id, { tablesCount: Math.max(1, Math.min(60, Number(e.target.value) || 1)) })}
                      />
                    </div>
                    <div className="inspector-field">
                      <label>Seats / Table</label>
                      <input
                        type="number"
                        min="2"
                        max="24"
                        value={selectedElement.seatsPerTable}
                        onChange={(e) => handleChangeElement(selectedElement.id, { seatsPerTable: Math.max(2, Math.min(24, Number(e.target.value) || 2)) })}
                      />
                    </div>
                  </div>
                  <div className="inspector-grid-2">
                    <div className="inspector-field">
                      <label>Tables / Row</label>
                      <input
                        type="number"
                        min="1"
                        max="12"
                        value={selectedElement.tablesPerRow}
                        onChange={(e) => handleChangeElement(selectedElement.id, { tablesPerRow: Math.max(1, Math.min(12, Number(e.target.value) || 1)) })}
                      />
                    </div>
                    <div className="inspector-field">
                      <label>Table Spacing</label>
                      <input
                        type="number"
                        min="6"
                        max="36"
                        value={selectedElement.tableSpacing}
                        onChange={(e) => handleChangeElement(selectedElement.id, { tableSpacing: Math.max(6, Number(e.target.value) || 6) })}
                      />
                    </div>
                  </div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#8C6D10', background: '#FFFBF0', padding: '8px 10px', borderRadius: 8 }}>
                    Dining Capacity: {(selectedElement.tablesCount * selectedElement.seatsPerTable).toLocaleString()} Seats
                  </div>
                </>
              )}

              <button
                type="button"
                className="btn-delete-element"
                onClick={() => handleDeleteElement(selectedElement.id)}
              >
                <i className="fas fa-trash-alt" style={{ marginRight: 6 }} />
                Remove Element
              </button>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
