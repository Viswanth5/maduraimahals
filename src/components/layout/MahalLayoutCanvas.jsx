import React, { useRef, useMemo } from 'react';
import { DEFAULT_CANVAS_WIDTH, DEFAULT_CANVAS_HEIGHT } from '../../utils/layoutUtils';
import './MahalLayout.css';

/**
 * Shared top-down BookMyShow-inspired Mahal Layout Canvas.
 * Supports interactive drag/resize/rotate in owner mode (readOnly = false)
 * and strict view-only zoomed inspection in customer mode (readOnly = true).
 */
export default function MahalLayoutCanvas({
  elements = [],
  canvasWidth = DEFAULT_CANVAS_WIDTH,
  canvasHeight = DEFAULT_CANVAS_HEIGHT,
  zoom = 1,
  readOnly = false,
  selectedId = null,
  onSelect,
  onChangeElement,
  emptyMessage,
}) {
  const canvasRef = useRef(null);

  // Dynamically expand board dimensions so adding 5+ blocks never clips elements off-canvas
  const effectiveWidth = useMemo(() => {
    const maxRight = elements.reduce((max, el) => Math.max(max, (el.x || 0) + (el.width || 200)), 0);
    return Math.max(canvasWidth, maxRight + 40);
  }, [elements, canvasWidth]);

  const effectiveHeight = useMemo(() => {
    const maxBottom = elements.reduce((max, el) => Math.max(max, (el.y || 0) + (el.height || 150)), 0);
    return Math.max(canvasHeight, maxBottom + 60);
  }, [elements, canvasHeight]);

  const startDrag = (e, el) => {
    if (readOnly) return;
    e.stopPropagation();
    if (onSelect) onSelect(el.id);

    const startX = e.clientX;
    const startY = e.clientY;
    const origX = el.x;
    const origY = el.y;

    const handleMove = (moveEvent) => {
      const dx = (moveEvent.clientX - startX) / zoom;
      const dy = (moveEvent.clientY - startY) / zoom;
      const nextX = Math.max(0, Math.round(origX + dx));
      const nextY = Math.max(0, Math.round(origY + dy));
      if (onChangeElement) onChangeElement(el.id, { x: nextX, y: nextY });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const startResize = (e, el) => {
    if (readOnly) return;
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const origW = el.width;
    const origH = el.height;

    const handleMove = (moveEvent) => {
      const dx = (moveEvent.clientX - startX) / zoom;
      const dy = (moveEvent.clientY - startY) / zoom;
      const nextW = Math.max(90, Math.round(origW + dx));
      const nextH = Math.max(64, Math.round(origH + dy));
      if (onChangeElement) onChangeElement(el.id, { width: nextW, height: nextH });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const renderStage = (el) => (
    <div className="bms-stage-visual">
      <div className="bms-stage-arc" />
      <div className="bms-stage-content">
        <span className="bms-stage-badge">
          <i className="fas fa-crown" /> STAGE
        </span>
        <strong className="bms-el-title">{el.label || 'Main Mahal Stage'}</strong>
        <span className="bms-stage-dims">
          {el.stageWidthFt || 40} ft × {el.stageDepthFt || 16} ft
        </span>
      </div>
    </div>
  );

  const renderSeatingBlock = (el) => {
    const rows = Math.max(1, el.rows || 1);
    const cols = Math.max(1, el.chairsPerRow || 1);
    const totalSeats = rows * cols;
    // Cap rendered DOM chair icons per block for smooth performance while displaying exact count
    const visualRows = Math.min(rows, 14);
    const visualCols = Math.min(cols, 24);

    return (
      <div className="bms-seating-visual">
        <div className="bms-el-header">
          <span className="bms-el-title">{el.label || 'Guest Seating'}</span>
          <span className="bms-el-count-pill">{totalSeats.toLocaleString()} Seats</span>
        </div>
        <div
          className="bms-chairs-matrix"
          style={{
            gap: `${Math.min(el.rowSpacing || 8, 12)}px`,
          }}
        >
          {Array.from({ length: visualRows }).map((_, rIdx) => (
            <div
              key={rIdx}
              className="bms-chair-row"
              style={{ gap: `${Math.min(el.chairSpacing || 6, 10)}px` }}
            >
              {Array.from({ length: visualCols }).map((__, cIdx) => (
                <span key={cIdx} className="bms-chair-seat" />
              ))}
            </div>
          ))}
        </div>
        <div className="bms-el-meta">
          {rows} Rows × {cols} Chairs
        </div>
      </div>
    );
  };

  const renderDiningGroup = (el) => {
    const tablesCount = Math.max(1, el.tablesCount || 1);
    const seatsPerTable = Math.max(2, el.seatsPerTable || 6);
    const tablesPerRow = Math.max(1, el.tablesPerRow || 3);
    const totalDiningSeats = tablesCount * seatsPerTable;
    const visualTables = Math.min(tablesCount, 24);
    const isRound = el.tableShape === 'round';

    return (
      <div className="bms-dining-visual">
        <div className="bms-el-header dining">
          <span className="bms-el-title">{el.label || 'Dining Area'}</span>
          <span className="bms-el-count-pill dining">{totalDiningSeats.toLocaleString()} Dining</span>
        </div>

        <div
          className="bms-tables-grid"
          style={{
            gridTemplateColumns: `repeat(${Math.min(tablesPerRow, visualTables)}, minmax(0, 1fr))`,
            gap: `${Math.min(el.tableSpacing || 14, 22)}px`,
          }}
        >
          {Array.from({ length: visualTables }).map((_, tIdx) => {
            const topChairs = Math.ceil(seatsPerTable / 2);
            const bottomChairs = Math.floor(seatsPerTable / 2);
            return (
              <div key={tIdx} className={`bms-table-unit ${isRound ? 'round' : 'rect'}`}>
                <div className="bms-table-chairs-strip">
                  {Array.from({ length: Math.min(topChairs, 6) }).map((__, i) => (
                    <span key={i} className="bms-dining-chair" />
                  ))}
                </div>
                <div className={`bms-table-surface ${isRound ? 'round' : 'rect'}`}>
                  <span>{seatsPerTable}</span>
                </div>
                <div className="bms-table-chairs-strip">
                  {Array.from({ length: Math.min(bottomChairs, 6) }).map((__, i) => (
                    <span key={i} className="bms-dining-chair" />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="bms-el-meta">
          {tablesCount} {isRound ? 'Round' : 'Rect'} Tables × {seatsPerTable} Seats
        </div>
      </div>
    );
  };

  return (
    <div
      className="bms-canvas-viewport"
      onClick={() => {
        if (!readOnly && onSelect) onSelect(null);
      }}
    >
      <div
        className="bms-canvas-sizer"
        style={{
          width: Math.round(effectiveWidth * zoom),
          height: Math.round(effectiveHeight * zoom),
        }}
      >
        <div
          ref={canvasRef}
          className={`bms-canvas-board ${readOnly ? 'read-only' : 'editable'}`}
          style={{
            width: effectiveWidth,
            height: effectiveHeight,
            transform: `scale(${zoom})`,
            transformOrigin: 'top left',
          }}
        >
          {elements.length === 0 && (
            <div className="bms-canvas-empty">
              <i className="fas fa-layer-group" />
              <p>
                {emptyMessage || (readOnly
                  ? 'No layout elements configured.'
                  : 'Use the toolbar to add elements to this area.')}
              </p>
            </div>
          )}

          {elements.map((el) => {
            const isSelected = !readOnly && selectedId === el.id;
            return (
              <div
                key={el.id}
                className={`bms-canvas-element type-${el.type} ${isSelected ? 'selected' : ''} ${readOnly ? 'read-only' : ''}`}
                style={{
                  left: el.x,
                  top: el.y,
                  width: el.width,
                  height: el.height,
                  transform: `rotate(${el.rotation || 0}deg)`,
                }}
                onPointerDown={(e) => startDrag(e, el)}
                onClick={(e) => {
                  if (readOnly) return;
                  e.stopPropagation();
                  if (onSelect) onSelect(el.id);
                }}
              >
                {el.type === 'stage' && renderStage(el)}
                {el.type === 'seating_block' && renderSeatingBlock(el)}
                {el.type === 'dining_group' && renderDiningGroup(el)}

                {isSelected && !readOnly && (
                  <div
                    className="bms-resize-handle"
                    title="Drag to resize"
                    onPointerDown={(e) => startResize(e, el)}
                  >
                    <i className="fas fa-expand-alt" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
