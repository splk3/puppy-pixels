import { describe, expect, it } from 'vitest';
import {
  computePlayfieldLayout,
  computeTongueCurve,
  evaluateQuadBezier,
  gridCellToCanvasPoint,
  hitTestQueueSlot,
} from '../renderer/layout';

const VIEWPORTS = [
  { width: 320, height: 568, name: 'iPhone SE' },
  { width: 360, height: 640, name: 'Android compact' },
  { width: 390, height: 844, name: 'iPhone 14' },
  { width: 412, height: 915, name: 'Pixel portrait' },
  { width: 768, height: 1024, name: 'Tablet portrait' },
];

describe('playfield coordinate mapping & 360° tongue curves', () => {
  for (const vp of VIEWPORTS) {
    it(`keeps all 48x48 edges and tongue targets exact on ${vp.name} (${vp.width}x${vp.height})`, () => {
      const layout = computePlayfieldLayout(vp.width, vp.height);

      // Grid stays well inside the canvas with breathing room for 360° arcs
      expect(layout.gridX).toBeGreaterThanOrEqual(8);
      expect(layout.gridY).toBeGreaterThanOrEqual(8);
      expect(layout.gridX + layout.gridSizePx).toBeLessThanOrEqual(vp.width - 8);
      expect(layout.gridY + layout.gridSizePx).toBeLessThan(layout.activeTrayY);
      expect(layout.activeTrayY + layout.activeTrayHeight).toBeLessThan(layout.queueTrayY);
      expect(layout.queueTrayY + layout.queueTrayHeight).toBeLessThanOrEqual(vp.height);

      // All 4 perimeter edges (top, bottom, left, right) hit exact coordinates from all 4 active slots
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

      // Queue slot hit testing matches slot centers accurately
      for (const qSlot of layout.queueSlots) {
        expect(hitTestQueueSlot(layout, qSlot.centerX, qSlot.centerY)).toBe(
          qSlot.index,
        );
      }
    });
  }
});
