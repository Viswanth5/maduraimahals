/**
 * Utilities for BookMyShow-inspired Mahal Layout Designer.
 * Strictly scoped to: Mahal Stage, Guest Seating Area, and Dining Area.
 */

export const ALLOWED_ELEMENT_TYPES = ['stage', 'seating_block', 'dining_group'];

export const DEFAULT_CANVAS_WIDTH = 1000;
export const DEFAULT_CANVAS_HEIGHT = 680;

export function createLayoutElement(type, existingCount = 0) {
  const id = `${type}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

  if (type === 'stage') {
    return {
      id,
      type: 'stage',
      label: existingCount === 0 ? 'Main Mahal Stage' : `Stage ${existingCount + 1}`,
      x: 280,
      y: 36,
      width: 440,
      height: 110,
      rotation: 0,
      stageWidthFt: 40,
      stageDepthFt: 16,
    };
  }

  if (type === 'seating_block') {
    const col = existingCount % 3;
    const row = Math.floor(existingCount / 3);
    return {
      id,
      type: 'seating_block',
      label: `Guest Seating ${existingCount + 1}`,
      x: 36 + col * 316,
      y: 176 + row * 190,
      width: 296,
      height: 170,
      rotation: 0,
      rows: 5,
      chairsPerRow: 10,
      rowSpacing: 8,
      chairSpacing: 6,
    };
  }

  if (type === 'dining_group') {
    const col = existingCount % 2;
    const row = Math.floor(existingCount / 2);
    return {
      id,
      type: 'dining_group',
      label: `Dining Area ${existingCount + 1}`,
      x: 40 + col * 470,
      y: 40 + row * 230,
      width: 440,
      height: 205,
      rotation: 0,
      tableShape: 'rectangle', // 'rectangle' | 'round'
      tablesCount: 6,
      tablesPerRow: 3,
      seatsPerTable: 8,
      tableSpacing: 16,
    };
  }

  throw new Error(`Unsupported layout element type: ${type}`);
}

/**
 * Sanitize layout elements to strictly allow only stage, seating_block, and dining_group.
 */
export function sanitizeLayoutElements(elements) {
  if (!Array.isArray(elements)) return [];
  return elements
    .filter((el) => el && ALLOWED_ELEMENT_TYPES.includes(el.type))
    .map((el) => {
      const base = {
        id: String(el.id || `${el.type}_${Math.random().toString(36).slice(2, 8)}`),
        type: el.type,
        label: typeof el.label === 'string' ? el.label : '',
        x: Number.isFinite(Number(el.x)) ? Number(el.x) : 40,
        y: Number.isFinite(Number(el.y)) ? Number(el.y) : 40,
        width: Math.max(80, Number(el.width) || 200),
        height: Math.max(60, Number(el.height) || 120),
        rotation: Number.isFinite(Number(el.rotation)) ? Number(el.rotation) : 0,
      };

      if (el.type === 'stage') {
        return {
          ...base,
          stageWidthFt: Math.max(1, Number(el.stageWidthFt) || 30),
          stageDepthFt: Math.max(1, Number(el.stageDepthFt) || 14),
        };
      }

      if (el.type === 'seating_block') {
        return {
          ...base,
          rows: Math.max(1, Math.min(40, Math.round(Number(el.rows) || 1))),
          chairsPerRow: Math.max(1, Math.min(50, Math.round(Number(el.chairsPerRow) || 1))),
          rowSpacing: Math.max(2, Math.min(28, Number(el.rowSpacing) || 8)),
          chairSpacing: Math.max(2, Math.min(24, Number(el.chairSpacing) || 6)),
        };
      }

      // dining_group
      return {
        ...base,
        tableShape: el.tableShape === 'round' ? 'round' : 'rectangle',
        tablesCount: Math.max(1, Math.min(60, Math.round(Number(el.tablesCount) || 1))),
        tablesPerRow: Math.max(1, Math.min(12, Math.round(Number(el.tablesPerRow) || 3))),
        seatsPerTable: Math.max(2, Math.min(24, Math.round(Number(el.seatsPerTable) || 6))),
        tableSpacing: Math.max(6, Math.min(40, Number(el.tableSpacing) || 16)),
      };
    });
}

/**
 * Dynamically calculate guest seating capacity and dining capacity
 * strictly from configured layout elements.
 */
export function calculateLayoutCapacities(elements = []) {
  const safe = sanitizeLayoutElements(elements);
  let guestCapacity = 0;
  let diningCapacity = 0;
  let stageCount = 0;
  let seatingBlocksCount = 0;
  let diningTablesCount = 0;

  for (const el of safe) {
    if (el.type === 'stage') {
      stageCount += 1;
    } else if (el.type === 'seating_block') {
      seatingBlocksCount += 1;
      guestCapacity += el.rows * el.chairsPerRow;
    } else if (el.type === 'dining_group') {
      diningTablesCount += el.tablesCount;
      diningCapacity += el.tablesCount * el.seatsPerTable;
    }
  }

  return {
    guestCapacity,
    diningCapacity,
    stageCount,
    seatingBlocksCount,
    diningTablesCount,
  };
}
