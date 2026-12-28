import { describe, expect, it } from 'vitest';
import {
  computePlayfieldLayout,
  computeTongueCurve,
  evaluateQuadBezier,
  gridCellEdgeToOrbitPos,
  gridCellToCanvasPoint,
  gridCellToOrbitPos,
  hitTestQueueSlot,
  orbitPosToGridAnchor,
  orbitPosToPoint,
  shortestOrbitDelta,
} from '../renderer/layout';
import { ACTIVE_SLOT_COUNT, QUEUE_SLOT_COUNT } from '../types';

const VIEWPORTS = [
  { width: 320, height: 568, name: 'iPhone SE' },
  { width: 360, height: 640, name: 'Android compact' },
  { width: 390, height: 844, name: 'iPhone 14' },
  { width: 412, height: 915, name: 'Pixel portrait' },
  { width: 768, height: 1024, name: 'Tablet portrait' },
];

describe('playfield coordinate mapping & 360° perimeter orbit', () => {
  for (const vp of VIEWPORTS) {
    it(`keeps 48x48 grid, 6-floater orbit lane, and 6-slot queue inside ${vp.name} (${vp.width}x${vp.height})`, () => {
      const layout = computePlayfieldLayout(vp.width, vp.height);

      expect(layout.activeSlots).toHaveLength(ACTIVE_SLOT_COUNT);
      expect(layout.queueSlots).toHaveLength(QUEUE_SLOT_COUNT);
      expect(ACTIVE_SLOT_COUNT).toBe(6);
      expect(QUEUE_SLOT_COUNT).toBe(6);

      // Grid stays strictly inside the orbit lane
      expect(layout.orbitLeft).toBeLessThan(layout.gridX);
      expect(layout.orbitRight).toBeGreaterThan(
        layout.gridX + layout.gridSizePx,
      );
      expect(layout.orbitTop).toBeLessThan(layout.gridY);
      expect(layout.orbitBottom).toBeGreaterThan(
        layout.gridY + layout.gridSizePx,
      );

      // Full floater sprite clearance stays inside the canvas and above the status bar
      const halfFloater = layout.floaterSize / 2;
      expect(layout.orbitLeft - halfFloater).toBeGreaterThanOrEqual(2);
      expect(layout.orbitRight + halfFloater).toBeLessThanOrEqual(vp.width - 2);
      expect(layout.orbitTop - halfFloater).toBeGreaterThanOrEqual(2);
      expect(layout.orbitBottom + halfFloater).toBeLessThanOrEqual(
        layout.activeTrayY,
      );

      expect(layout.activeTrayY + layout.activeTrayHeight).toBeLessThan(
        layout.queueTrayY,
      );
      expect(layout.queueTrayY + layout.queueTrayHeight).toBeLessThanOrEqual(
        vp.height,
      );

      // All 6 perimeter anchors hit exact coordinates on all 8 border targets
      const perimeterTargets = [
        { row: 0, col: 0 },
        { row: 0, col: 24 },
        { row: 0, col: 47 },
        { row: 24, col: 0 },
        { row: 24, col: 47 },
        { row: 47, col: 0 },
        { row: 47, col: 24 },
        { row: 47, col: 47 },
      ];

      for (const slot of layout.activeSlots) {
        for (const cell of perimeterTargets) {
          const target = gridCellToCanvasPoint(layout, cell.row, cell.col);
          const curve = computeTongueCurve(slot, target, layout);
          const start = evaluateQuadBezier(curve, 0);
          const end = evaluateQuadBezier(curve, 1);

          expect(Math.abs(start.x - slot.mouthX)).toBeLessThan(0.001);
          expect(Math.abs(start.y - slot.mouthY)).toBeLessThan(0.001);
          expect(Math.abs(end.x - target.x)).toBeLessThan(0.001);
          expect(Math.abs(end.y - target.y)).toBeLessThan(0.001);
        }
      }

      // All 6 queue slots hit-test cleanly at their centers
      for (const qSlot of layout.queueSlots) {
        expect(hitTestQueueSlot(layout, qSlot.centerX, qSlot.centerY)).toBe(
          qSlot.index,
        );
      }
    });
  }

  it('maps grid edges and shortest orbit wrap-around accurately', () => {
    expect(orbitPosToGridAnchor(0)).toEqual({ row: 0, col: 0 });
    expect(orbitPosToGridAnchor(0.25)).toEqual({ row: 0, col: 47 });
    expect(orbitPosToGridAnchor(0.5)).toEqual({ row: 47, col: 47 });
    expect(orbitPosToGridAnchor(0.75)).toEqual({ row: 47, col: 0 });

    expect(gridCellToOrbitPos(0, 23.5)).toBeCloseTo(0.125, 3);
    expect(gridCellToOrbitPos(23.5, 47)).toBeCloseTo(0.375, 3);
    expect(gridCellToOrbitPos(47, 23.5)).toBeCloseTo(0.625, 3);
    expect(gridCellToOrbitPos(23.5, 0)).toBeCloseTo(0.875, 3);

    expect(shortestOrbitDelta(0.95, 0.05)).toBeCloseTo(0.1, 5);
    expect(shortestOrbitDelta(0.05, 0.95)).toBeCloseTo(-0.1, 5);
  });

  it('aligns Hard-mode orbit positions and straight tongues strictly orthogonally', () => {
    const layout = computePlayfieldLayout(390, 844);
    const cells = [
      { row: 0, col: 0 },
      { row: 12, col: 23 },
      { row: 47, col: 47 },
    ];

    for (const { row, col } of cells) {
      const target = gridCellToCanvasPoint(layout, row, col);

      for (const edge of ['top', 'bottom'] as const) {
        const u = gridCellEdgeToOrbitPos(row, col, edge, layout);
        const pt = orbitPosToPoint(layout, u);
        expect(pt.x).toBeCloseTo(target.x, 3);

        const curve = computeTongueCurve(
          {
            index: 0,
            x: pt.x - 20,
            y: pt.y - 20,
            width: 40,
            height: 40,
            centerX: pt.x,
            centerY: pt.y,
            mouthX: pt.x,
            mouthY: pt.y,
          },
          target,
          layout,
          edge,
        );
        expect(curve.p0.x).toBeCloseTo(target.x, 3);
        expect(curve.cp.x).toBeCloseTo(target.x, 3);
        expect(curve.p1.x).toBeCloseTo(target.x, 3);
      }

      for (const edge of ['left', 'right'] as const) {
        const u = gridCellEdgeToOrbitPos(row, col, edge, layout);
        const pt = orbitPosToPoint(layout, u);
        expect(pt.y).toBeCloseTo(target.y, 3);

        const curve = computeTongueCurve(
          {
            index: 0,
            x: pt.x - 20,
            y: pt.y - 20,
            width: 40,
            height: 40,
            centerX: pt.x,
            centerY: pt.y,
            mouthX: pt.x,
            mouthY: pt.y,
          },
          target,
          layout,
          edge,
        );
        expect(curve.p0.y).toBeCloseTo(target.y, 3);
        expect(curve.cp.y).toBeCloseTo(target.y, 3);
        expect(curve.p1.y).toBeCloseTo(target.y, 3);
      }
    }
  });
});
