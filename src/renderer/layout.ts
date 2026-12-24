import {
  ACTIVE_SLOT_COUNT,
  GRID_SIZE,
  QUEUE_SLOT_COUNT,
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
  const horizontalPad = 14;
  const gap = 8;
  const usableWidth = Math.max(120, areaWidth - horizontalPad * 2);
  const rawSlotW = (usableWidth - gap * (count - 1)) / count;
  const maxSlotH = Math.max(48, trayHeight - 20);
  const slotSize = Math.floor(Math.min(rawSlotW, maxSlotH, 92));
  const rowWidth = slotSize * count + gap * (count - 1);
  const startX = areaX + (areaWidth - rowWidth) / 2;
  const slotY = trayY + (trayHeight - slotSize) / 2 + 5;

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
 * Computes responsive unified canvas layout for both mobile portrait phones
 * (320x568 up to 430x932+) and wider tablet/desktop viewports.
 * Guarantees the 48x48 pixel grid has breathing room on all 4 sides so
 * 360-degree tongues arcing to the top, left, or right edge stay inside bounds.
 */
export function computePlayfieldLayout(
  canvasWidth: number,
  canvasHeight: number,
): PlayfieldLayout {
  const w = Math.max(240, canvasWidth);
  const h = Math.max(360, canvasHeight);

  const columnWidth = Math.min(w, 520);
  const columnX = (w - columnWidth) / 2;

  const bottomMargin = 10;
  const trayGap = 10;
  const topMargin = 14;
  const gridBottomGap = 16;

  // Target tray heights scale smoothly with viewport height, keeping slots >= 48px touch targets
  const targetSlotSize = Math.max(
    52,
    Math.min(84, (columnWidth - 28 - 24) / 4, h * 0.125),
  );
  const trayHeight = Math.round(targetSlotSize + 24);
  const totalTraysHeight = trayHeight * 2 + trayGap + bottomMargin;

  const availableGridHeight = Math.max(
    144,
    h - totalTraysHeight - topMargin - gridBottomGap,
  );
  const sideMargin = Math.max(14, Math.min(28, columnWidth * 0.055));
  const availableGridWidth = Math.max(144, columnWidth - sideMargin * 2);

  const rawGridSize = Math.min(availableGridWidth, availableGridHeight);
  const cellSize = rawGridSize / GRID_SIZE;
  const gridSizePx = cellSize * GRID_SIZE;

  const gridX = columnX + (columnWidth - gridSizePx) / 2;
  const gridY =
    topMargin + (availableGridHeight - gridSizePx) * 0.62;

  const activeTrayY = h - totalTraysHeight;
  const queueTrayY = activeTrayY + trayHeight + trayGap;

  const activeSlots = buildSlotRow(
    ACTIVE_SLOT_COUNT,
    columnX,
    columnWidth,
    activeTrayY,
    trayHeight,
  );
  const queueSlots = buildSlotRow(
    QUEUE_SLOT_COUNT,
    columnX,
    columnWidth,
    queueTrayY,
    trayHeight,
  );

  return {
    canvasWidth: w,
    canvasHeight: h,
    columnX,
    columnWidth,
    gridX,
    gridY,
    gridSizePx,
    cellSize,
    activeTrayY,
    activeTrayHeight: trayHeight,
    queueTrayY,
    queueTrayHeight: trayHeight,
    activeSlots,
    queueSlots,
  };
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
 * Maps a slot's horizontal center back to a fractional grid column so active puppies
 * naturally prefer targeting nearby pixels on the perimeter.
 */
export function slotCenterToGridCol(
  layout: PlayfieldLayout,
  slot: SlotRect,
): number {
  const col = (slot.centerX - layout.gridX) / layout.cellSize - 0.5;
  return Math.max(0, Math.min(GRID_SIZE - 1, col));
}

/**
 * Computes a playful curved Bézier tongue path from the puppy's mouth to ANY
 * exposed pixel along the top, bottom, left, or right perimeter of the 48x48 grid.
 * When targeting upper or side edges, the control point bows outward past the
 * grid rim so the tongue visually wraps around the puzzle like a cartoon lick.
 */
export function computeTongueCurve(
  slot: SlotRect,
  target: Point2D,
  layout: PlayfieldLayout,
): QuadBezier {
  const p0: Point2D = { x: slot.mouthX, y: slot.mouthY };
  const p1: Point2D = { x: target.x, y: target.y };

  const gridCenterX = layout.gridX + layout.gridSizePx / 2;
  const gridLeft = layout.gridX;
  const gridRight = layout.gridX + layout.gridSizePx;
  const gridBottom = layout.gridY + layout.gridSizePx;

  const verticalRatio = Math.max(
    0,
    Math.min(1, (gridBottom - target.y) / Math.max(1, layout.gridSizePx)),
  );
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const midX = (p0.x + p1.x) / 2;
  const midY = (p0.y + p1.y) / 2;

  let cpX = midX;
  let cpY = midY;

  if (verticalRatio > 0.35) {
    // Bow smoothly around the nearer left or right edge for high/top/side targets
    const goLeft = target.x <= gridCenterX;
    const bowStrength = Math.min(46, 16 + verticalRatio * 34);
    const outerX = goLeft ? gridLeft - bowStrength : gridRight + bowStrength;
    const blend = Math.min(0.75, (verticalRatio - 0.25) * 0.9);
    cpX = midX * (1 - blend) + outerX * blend;
    cpY = p0.y * 0.38 + p1.y * 0.62;
  } else {
    // Slight playful sideways whip arc for bottom-edge targets
    const lateralCurve = Math.max(-28, Math.min(28, dx * 0.22));
    cpX = midX + lateralCurve;
    cpY = midY + Math.min(22, Math.abs(dy) * 0.14);
  }

  // Keep control point inside the canvas bounds
  cpX = Math.max(6, Math.min(layout.canvasWidth - 6, cpX));
  cpY = Math.max(6, Math.min(layout.canvasHeight - 6, cpY));

  return { p0, cp: { x: cpX, y: cpY }, p1 };
}

export function evaluateQuadBezier(
  curve: QuadBezier,
  t: number,
): Point2D {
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
