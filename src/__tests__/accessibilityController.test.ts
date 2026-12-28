import { describe, expect, it } from 'vitest';
import { GameEngine } from '../engine/gameEngine';
import { buildPaletteColor } from '../pipeline/colorUtils';
import type { PuppyUnit } from '../types';
import { createAccessibilitySnapshot } from '../ui/accessibilityController';

describe('accessible game status', () => {
  it('identifies queued and exposed colors, reports capacities, and updates without noisy announcements', () => {
    const engine = new GameEngine();
    engine.state = 'PLAYING';
    engine.palette = [
      buildPaletteColor(0, 0, 128, 255, 2),
      buildPaletteColor(1, 0, 128, 255, 2),
      buildPaletteColor(2, 255, 0, 170, 1),
    ];
    engine.grid = [
      [
        {
          row: 0,
          col: 0,
          colorId: 0,
          active: true,
          exposed: true,
          reservedBy: null,
        },
        {
          row: 0,
          col: 1,
          colorId: 1,
          active: true,
          exposed: true,
          reservedBy: null,
        },
        {
          row: 0,
          col: 2,
          colorId: 1,
          active: true,
          exposed: true,
          reservedBy: null,
        },
        {
          row: 0,
          col: 3,
          colorId: 2,
          active: true,
          exposed: true,
          reservedBy: null,
        },
      ],
    ];
    engine.queueSlots[0] = {
      id: 'queued-blue',
      colorId: 1,
      maxCapacity: 24,
      remainingCapacity: 18,
      status: 'QUEUED',
      breed: 'pointy',
      cooldownMs: 0,
      celebrateMs: 0,
      bouncePhase: 0,
      targetRow: null,
      targetCol: null,
      orbitPos: 0.5,
      orbitDir: 1,
    } satisfies PuppyUnit;

    const initial = createAccessibilitySnapshot(engine);
    expect(initial.description).toContain('Difficulty: normal.');
    expect(initial.description).toContain(
      'Queue slot 1: palette color 2, blue (#0080FF) puppy, 18 of 24 capacity pixels remaining.',
    );
    expect(initial.description).toContain(
      'palette color 1, blue (#0080FF), 1 pixel',
    );
    expect(initial.description).toContain(
      'palette color 2, blue (#0080FF), 2 pixels',
    );
    expect(initial.description).toContain(
      'palette color 3, magenta (#FF00AA), 1 pixel',
    );
    expect(initial.queueButtons[0].disabled).toBe(false);
    expect(initial.queueButtons[1].disabled).toBe(true);

    engine.grid[0][2].active = false;
    const afterPixelEaten = createAccessibilitySnapshot(engine);
    expect(afterPixelEaten.description).not.toBe(initial.description);
    expect(afterPixelEaten.announcementSignature).toBe(
      initial.announcementSignature,
    );

    engine.activeSlots.fill(engine.queueSlots[0]);
    const full = createAccessibilitySnapshot(engine);
    expect(full.queueButtons[0].disabled).toBe(false);
    expect(full.queueButtons[0].ariaDisabled).toBe(true);
  });
});
