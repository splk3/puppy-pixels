import {
  ACTIVE_SLOT_COUNT,
  GRID_SIZE,
  QUEUE_SLOT_COUNT,
  type GridEdge,
  type PlayfieldLayout,
  type SlotRect,
} from '../types';

export interface Point2D {
  x: number;
  y: number;
}

export interface QuadBezier {
  p0: Point2D;
  cp: Point2D;
  p1: Point2D;
}

function buildSlotRow(
  count: number,
  areaX: number,
  areaWidth: number,
  trayY: number,
  trayHeight: number,
): SlotRect[] {
  const horizontalPad = 10;
  const gap = count >= 6 ? 5 : 8;
  const usableWidth = Math.max(120, areaWidth - horizontalPad * 2);
  const rawSlotW = (usableWidth - gap * (count - 1)) / count;
  const maxSlotH = Math.max(42, trayHeight - 22);
  const slotSize = Math.floor(Math.min(rawSlotW, maxSlotH, 86));
  const rowWidth = slotSize * count + gap * (count - 1);
  const startX = areaX + (areaWidth - rowWidth) / 2;
  const slotY = trayY + (trayHeight - slotSize) / 2 + 6;

  const slots: SlotRect[] = [];
  for (let i = 0; i < count; i++) {
    const x = startX + i * (slotSize + gap);
    const centerX = x + slotSize / 2;
    const centerY = slotY + slotSize / 2;
    slots.push({
      index: i,
      x,
      y: slotY,
      width: slotSize,
      height: slotSize,
      centerX,
      centerY,
      mouthX: centerX,
      mouthY: slotY + slotSize * 0.48,
    });
  }
  return slots;
}

/**
 * Normalizes a perimeter orbit position u into [0, 1).
 */
export function normalizeOrbitPos(u: number): number {
  return ((u % 1) + 1) % 1;
}

/**
 * Returns the shortest signed delta in [-0.5, 0.5] to move from `from` to `to`
 * around the circular [0, 1) perimeter orbit track.
 */
export function shortestOrbitDelta(from: number, to: number): number {
  const diff = normalizeOrbitPos(to) - normalizeOrbitPos(from);
  if (diff > 0.5) return diff - 1;
  if (diff < -0.5) return diff + 1;
  return diff;
}

/**
 * Maps a normalized clockwise orbit position u in [0, 1) to a point along the
 * rounded-rectangle perimeter track around the 48×48 grid:
 *   [0.00, 0.25) → top edge (left to right)
 *   [0.25, 0.50) → right edge (top to bottom)
 *   [0.50, 0.75) → bottom edge (right to left)
 *   [0.75, 1.00) → left edge (bottom to top)
 */
export function orbitPosToPoint(
  layout: PlayfieldLayout,
  orbitPos: number,
): Point2D {
  const u = normalizeOrbitPos(orbitPos);
  const { orbitLeft: l, orbitRight: r, orbitTop: t, orbitBottom: b } = layout;
  const w = Math.max(1, r - l);
  const h = Math.max(1, b - t);
  const rad = Math.max(0, Math.min(layout.orbitCornerRadius, w * 0.4, h * 0.4));

  const side = Math.min(3, Math.floor(u * 4));
  const f = u * 4 - side;

  let x: number;
  let y: number;
  if (side === 0) {
    x = l + f * w;
    y = t;
  } else if (side === 1) {
    x = r;
    y = t + f * h;
  } else if (side === 2) {
    x = r - f * w;
    y = b;
  } else {
    x = l;
    y = b - f * h;
  }

  // Softly round each corner so orbiting puppies glide cleanly around edges
  if (rad > 0) {
    const inLeft = x < l + rad;
    const inRight = x > r - rad;
    const inTop = y < t + rad;
    const inBottom = y > b - rad;
    if ((inLeft || inRight) && (inTop || inBottom)) {
      const cx = inLeft ? l + rad : r - rad;
      const cy = inTop ? t + rad : b - rad;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.001) {
        x = cx + (dx / dist) * rad;
        y = cy + (dy / dist) * rad;
      }
    }
  }

  return { x, y };
}

/**
 * Builds a floating puppy SlotRect centered at orbitPos, biasing the mouth
 * slightly toward the center of the 48×48 grid.
 */
export function orbitPosToSlotRect(
  layout: PlayfieldLayout,
  orbitPos: number,
  index: number,
): SlotRect {
  const pt = orbitPosToPoint(layout, orbitPos);
  const s = layout.floaterSize;
  const gridCenterX = layout.gridX + layout.gridSizePx / 2;
  const gridCenterY = layout.gridY + layout.gridSizePx / 2;
  const toCenterX = gridCenterX - pt.x;
  const toCenterY = gridCenterY - pt.y;
  const dist = Math.hypot(toCenterX, toCenterY) || 1;
  const mouthOffset = s * 0.14;

  return {
    index,
    x: pt.x - s / 2,
    y: pt.y - s / 2,
    width: s,
    height: s,
    centerX: pt.x,
    centerY: pt.y,
    mouthX: pt.x + (toCenterX / dist) * mouthOffset,
    mouthY: pt.y + (toCenterY / dist) * mouthOffset,
  };
}

/**
 * Maps a normalized clockwise orbit position u in [0, 1) to the nearest
 * (row, col) anchor along the 48×48 outer perimeter.
 */
export function orbitPosToGridAnchor(orbitPos: number): {
  row: number;
  col: number;
} {
  const u = normalizeOrbitPos(orbitPos);
  const maxIdx = GRID_SIZE - 1;
  const side = Math.min(3, Math.floor(u * 4));
  const f = u * 4 - side;

  if (side === 0) {
    return { row: 0, col: f * maxIdx };
  }
  if (side === 1) {
    return { row: f * maxIdx, col: maxIdx };
  }
  if (side === 2) {
    return { row: maxIdx, col: (1 - f) * maxIdx };
  }
  return { row: (1 - f) * maxIdx, col: 0 };
}

/**
 * Maps any grid cell (row, col) to the closest perimeter orbit position u in [0, 1).
 */
export function gridCellToOrbitPos(row: number, col: number): number {
  const maxIdx = GRID_SIZE - 1;
  const cr = Math.max(0, Math.min(maxIdx, row));
  const cc = Math.max(0, Math.min(maxIdx, col));

  const dTop = cr;
  const dRight = maxIdx - cc;
  const dBottom = maxIdx - cr;
  const dLeft = cc;
  const minD = Math.min(dTop, dRight, dBottom, dLeft);

  if (minD === dTop) {
    return (cc / maxIdx) * 0.25;
  }
  if (minD === dRight) {
    return 0.25 + (cr / maxIdx) * 0.25;
  }
  if (minD === dBottom) {
    return 0.5 + ((maxIdx - cc) / maxIdx) * 0.25;
  }
  return 0.75 + ((maxIdx - cr) / maxIdx) * 0.25;
}

/**
 * Maps a target cell (row, col) and unobstructed outer edge to the exact
 * normalized orbit position u along the flat straight segment of that edge so
 * a Hard-mode puppy lines up squarely with the cell's row or column center.
 */
export function gridCellEdgeToOrbitPos(
  row: number,
  col: number,
  edge: GridEdge,
  layout: PlayfieldLayout | null = null,
): number {
  if (layout) {
    const targetX = layout.gridX + (col + 0.5) * layout.cellSize;
    const targetY = layout.gridY + (row + 0.5) * layout.cellSize;
    const w = Math.max(1, layout.orbitRight - layout.orbitLeft);
    const h = Math.max(1, layout.orbitBottom - layout.orbitTop);

    if (edge === 'top') {
      return normalizeOrbitPos(((targetX - layout.orbitLeft) / w) * 0.25);
    }
    if (edge === 'right') {
      return normalizeOrbitPos(
        0.25 + ((targetY - layout.orbitTop) / h) * 0.25,
      );
    }
    if (edge === 'bottom') {
      return normalizeOrbitPos(
        0.5 + ((layout.orbitRight - targetX) / w) * 0.25,
      );
    }
    return normalizeOrbitPos(
      0.75 + ((layout.orbitBottom - targetY) / h) * 0.25,
    );
  }

  const idx = edge === 'top' || edge === 'bottom' ? col : row;
  const frac = (Math.max(0, Math.min(GRID_SIZE - 1, idx)) + 0.5) / GRID_SIZE;
  const f = 0.08 + frac * 0.84;

  if (edge === 'top') {
    return f * 0.25;
  }
  if (edge === 'right') {
    return 0.25 + f * 0.25;
  }
  if (edge === 'bottom') {
    return 0.5 + (1 - f) * 0.25;
  }
  return 0.75 + (1 - f) * 0.25;
}

/**
 * Computes responsive unified canvas layout for both mobile portrait phones
 * (320×568 up to 430×932+) and wider tablet/desktop viewports.
 * Reserves a dedicated 360° perimeter float lane around the 48×48 grid so
 * active puppies float cleanly on all 4 sides and lick from right next to
 * the edge, above a compact 6-pip active status bar and 6-slot queue tray.
 */
export function computePlayfieldLayout(
  canvasWidth: number,
  canvasHeight: number,
): PlayfieldLayout {
  const w = Math.max(240, canvasWidth);
  const h = Math.max(360, canvasHeight);

  const columnWidth = Math.min(w, 560);
  const columnX = (w - columnWidth) / 2;

  const bottomMargin = 8;
  const trayGap = 6;
  const topMargin = 8;
  const activeBarHeight = 24;

  // Size 6 queue slots comfortably within columnWidth (tappable across 320px–768px)
  const queueGap = 5;
  const queuePad = 10;
  const maxQueueSlotW =
    (columnWidth - queuePad * 2 - queueGap * (QUEUE_SLOT_COUNT - 1)) /
    QUEUE_SLOT_COUNT;
  const targetSlotSize = Math.max(42, Math.min(80, maxQueueSlotW, h * 0.12));
  const queueTrayHeight = Math.round(targetSlotSize + 24);
  const queueTrayY = h - bottomMargin - queueTrayHeight;
  const activeTrayY = queueTrayY - trayGap - activeBarHeight;

  // Reserve a perimeter orbit ring around the 48×48 grid inside the play arena
  const arenaTop = topMargin;
  const arenaBottom = activeTrayY - 6;
  const arenaHeight = Math.max(200, arenaBottom - arenaTop);

  const floaterSize = Math.round(
    Math.max(34, Math.min(54, columnWidth * 0.102, arenaHeight * 0.125)),
  );
  const orbitOffset = Math.round(7 + floaterSize * 0.56);
  const outerMargin = Math.round(orbitOffset + floaterSize * 0.5 + 4);

  const availableGridWidth = Math.max(144, columnWidth - outerMargin * 2);
  const availableGridHeight = Math.max(144, arenaHeight - outerMargin * 2);
  const rawGridSize = Math.min(availableGridWidth, availableGridHeight);
  const cellSize = rawGridSize / GRID_SIZE;
  const gridSizePx = cellSize * GRID_SIZE;

  const gridX = columnX + (columnWidth - gridSizePx) / 2;
  const gridY = arenaTop + (arenaHeight - gridSizePx) / 2;

  const orbitLeft = gridX - orbitOffset;
  const orbitRight = gridX + gridSizePx + orbitOffset;
  const orbitTop = gridY - orbitOffset;
  const orbitBottom = gridY + gridSizePx + orbitOffset;
  const orbitCornerRadius = Math.min(20, orbitOffset * 0.68);

  const queueSlots = buildSlotRow(
    QUEUE_SLOT_COUNT,
    columnX,
    columnWidth,
    queueTrayY,
    queueTrayHeight,
  );

  const layout: PlayfieldLayout = {
    canvasWidth: w,
    canvasHeight: h,
    columnX,
    columnWidth,
    gridX,
    gridY,
    gridSizePx,
    cellSize,
    activeTrayY,
    activeTrayHeight: activeBarHeight,
    queueTrayY,
    queueTrayHeight,
    orbitLeft,
    orbitRight,
    orbitTop,
    orbitBottom,
    orbitCornerRadius,
    floaterSize,
    activeSlots: [],
    queueSlots,
  };

  layout.activeSlots = Array.from({ length: ACTIVE_SLOT_COUNT }, (_, i) =>
    orbitPosToSlotRect(layout, i / ACTIVE_SLOT_COUNT, i),
  );

  return layout;
}

export function gridCellToCanvasPoint(
  layout: PlayfieldLayout,
  row: number,
  col: number,
): Point2D {
  return {
    x: layout.gridX + (col + 0.5) * layout.cellSize,
    y: layout.gridY + (row + 0.5) * layout.cellSize,
  };
}

/**
 * Computes a snappy curved Bézier tongue path from a floating perimeter puppy's
 * mouth to any exposed target pixel. When `straightEdge` is provided (Hard mode),
 * produces a razor-straight vertical or horizontal line along that clear ray.
 */
export function computeTongueCurve(
  slot: SlotRect,
  target: Point2D,
  layout: PlayfieldLayout,
  straightEdge?: GridEdge | null,
): QuadBezier {
  if (straightEdge) {
    const offset = slot.width * 0.14;
    let p0: Point2D;
    if (straightEdge === 'top') {
      p0 = { x: target.x, y: slot.centerY + offset };
    } else if (straightEdge === 'bottom') {
      p0 = { x: target.x, y: slot.centerY - offset };
    } else if (straightEdge === 'left') {
      p0 = { x: slot.centerX + offset, y: target.y };
    } else {
      p0 = { x: slot.centerX - offset, y: target.y };
    }
    const cp: Point2D = {
      x: (p0.x + target.x) / 2,
      y: (p0.y + target.y) / 2,
    };
    return { p0, cp, p1: { x: target.x, y: target.y } };
  }

  const p0: Point2D = { x: slot.mouthX, y: slot.mouthY };
  const p1: Point2D = { x: target.x, y: target.y };

  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const dist = Math.hypot(dx, dy) || 1;
  const midX = (p0.x + p1.x) / 2;
  const midY = (p0.y + p1.y) / 2;

  // Gentle outward normal bow proportional to distance (short licks stay razor-direct)
  const gridCenterX = layout.gridX + layout.gridSizePx / 2;
  const gridCenterY = layout.gridY + layout.gridSizePx / 2;
  const nx = -dy / dist;
  const ny = dx / dist;
  // Choose normal direction pointing away from grid center for a playful outside arc
  const outDot = (midX - gridCenterX) * nx + (midY - gridCenterY) * ny;
  const sign = outDot >= 0 ? 1 : -1;
  const bow = Math.min(26, dist * 0.14);

  const cpX = Math.max(
    6,
    Math.min(layout.canvasWidth - 6, midX + nx * bow * sign),
  );
  const cpY = Math.max(
    6,
    Math.min(layout.canvasHeight - 6, midY + ny * bow * sign),
  );

  return { p0, cp: { x: cpX, y: cpY }, p1 };
}

export function evaluateQuadBezier(curve: QuadBezier, t: number): Point2D {
  const u = Math.max(0, Math.min(1, t));
  const inv = 1 - u;
  return {
    x: inv * inv * curve.p0.x + 2 * inv * u * curve.cp.x + u * u * curve.p1.x,
    y: inv * inv * curve.p0.y + 2 * inv * u * curve.cp.y + u * u * curve.p1.y,
  };
}

export function hitTestQueueSlot(
  layout: PlayfieldLayout,
  x: number,
  y: number,
): number | null {
  for (const slot of layout.queueSlots) {
    if (
      x >= slot.x - 3 &&
      x <= slot.x + slot.width + 3 &&
      y >= slot.y - 3 &&
      y <= slot.y + slot.height + 3
    ) {
      return slot.index;
    }
  }
  return null;
}
