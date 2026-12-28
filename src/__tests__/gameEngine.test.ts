import { describe, expect, it, vi } from 'vitest';
import { GameEngine } from '../engine/gameEngine';
import { getExposedColorIds } from '../engine/perimeter';
import { buildPaletteColor } from '../pipeline/colorUtils';
import { quantizeRgbaBufferToGrid } from '../pipeline/quantizePixels';
import { renderStarterArt } from '../pipeline/starterArt';
import { createAccessibilitySnapshot } from '../ui/accessibilityController';
import {
  computePlayfieldLayout,
  gridCellEdgeToOrbitPos,
  gridCellToOrbitPos,
  shortestOrbitDelta,
} from '../renderer/layout';
import {
  ACTIVE_SLOT_COUNT,
  GRID_SIZE,
  HARD_MAX_PUPPY_CAPACITY,
  LICK_DURATION_MS,
  MIN_COLOR_CLUSTER_PIXELS,
  MIN_LICK_DURATION_MS,
  MIN_PUPPY_CAPACITY,
  QUEUE_SLOT_COUNT,
  STALEMATE_GRACE_MS,
  type GridCell,
  type LevelData,
  type StarterId,
} from '../types';

function makeSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeLayeredLevel(outerColor: number, innerColor: number): LevelData {
  const grid: GridCell[][] = [];
  let outerCount = 0;
  let innerCount = 0;

  for (let row = 0; row < GRID_SIZE; row++) {
    const r: GridCell[] = [];
    for (let col = 0; col < GRID_SIZE; col++) {
      const isBorder =
        row === 0 ||
        row === GRID_SIZE - 1 ||
        col === 0 ||
        col === GRID_SIZE - 1;
      const colorId = isBorder ? outerColor : innerColor;
      if (isBorder) outerCount++;
      else innerCount++;
      r.push({
        row,
        col,
        colorId,
        active: true,
        exposed: isBorder,
        reservedBy: null,
      });
    }
    grid.push(r);
  }

  return {
    id: 'test-layered',
    name: 'Test Layered',
    kind: 'starter',
    grid,
    palette: [
      buildPaletteColor(0, 56, 189, 248, outerCount),
      buildPaletteColor(1, 249, 115, 22, innerCount),
    ],
    totalActivePixels: outerCount + innerCount,
    sourcePreviewUrl: '',
  };
}

function prepareUnplayableQueue(engine: GameEngine): void {
  for (const slot of engine.queueSlots) {
    slot!.colorId = 1;
  }
  for (const puppy of engine.deck) {
    puppy.colorId = 1;
  }
  engine.deck[engine.deck.length - 1].colorId = 0;
}

describe('6-slot floating perimeter GameEngine', () => {
  it('flushes a throttled final stats update on a later frame without another event', () => {
    const now = vi.spyOn(performance, 'now').mockReturnValue(1000);
    try {
      const onStateChange = vi.fn();
      const engine = new GameEngine({ onStateChange });
      engine.loadLevel(makeLayeredLevel(0, 1), makeSeededRng(6));
      expect(onStateChange).toHaveBeenCalledTimes(1);

      for (const puppy of engine.queueSlots) {
        expect(puppy).not.toBeNull();
        puppy!.colorId = 99;
        puppy!.cooldownMs = 0;
        puppy!.status = 'STUCK';
      }
      engine.activeSlots = engine.queueSlots.map((puppy) => puppy);

      now.mockReturnValue(1050);
      engine.update(40, null);
      expect(onStateChange).toHaveBeenCalledTimes(1);

      engine.activeSlots[0] = null;
      engine.stalemateTimerMs = 0;
      now.mockReturnValue(1090);
      engine.update(1, null);
      expect(onStateChange).toHaveBeenCalledTimes(2);
    } finally {
      now.mockRestore();
    }
  });

  it('resumes only a level that was paused from PLAYING', () => {
    const engine = new GameEngine();
    engine.loadLevel(makeLayeredLevel(0, 1), makeSeededRng(3));

    engine.resumeGame();
    expect(engine.state).toBe('PLAYING');
    expect(engine.canResumeGame()).toBe(false);

    engine.openMenu();
    expect(engine.canResumeGame()).toBe(true);
    engine.resumeGame();
    expect(engine.state).toBe('PLAYING');
    expect(engine.canResumeGame()).toBe(false);

    engine.openMenu();
    expect(engine.canResumeGame()).toBe(true);
  });

  it('clears all paused run state when changing difficulty', () => {
    const engine = new GameEngine();
    engine.loadLevel(makeLayeredLevel(0, 1), makeSeededRng(8));
    expect(engine.deployQueuePuppy(0)).toBe(true);
    const puppy = engine.activeSlots[0]!;
    engine.tongues.push({
      id: 'tongue-test',
      puppyId: puppy.id,
      activeSlotIndex: 0,
      colorId: puppy.colorId,
      targetRow: 1,
      targetCol: 1,
      progress: 0.5,
      durationMs: 48,
      blockDetached: true,
    });
    engine.particles.push({
      x: 10,
      y: 10,
      vx: 1,
      vy: 1,
      size: 2,
      color: '#fff',
      life: 0.5,
      maxLife: 0.5,
      rotation: 0,
      vRot: 0,
      kind: 'crumb',
    });
    engine.eatenPixels = 2;
    engine.remainingPixels = engine.totalPixels - engine.eatenPixels;
    engine.elapsedMs = 500;
    engine.stalemateTimerMs = 300;
    engine.openMenu();

    engine.setDifficulty('hard');

    expect(engine.state).toBe('MENU');
    expect(engine.currentLevel).toBeNull();
    expect(engine.grid).toEqual([]);
    expect(engine.palette).toEqual([]);
    expect(engine.activeSlots).toEqual(Array(ACTIVE_SLOT_COUNT).fill(null));
    expect(engine.queueSlots).toEqual(Array(QUEUE_SLOT_COUNT).fill(null));
    expect(engine.deck).toEqual([]);
    expect(engine.tongues).toEqual([]);
    expect(engine.particles).toEqual([]);
    expect(engine.totalPixels).toBe(0);
    expect(engine.eatenPixels).toBe(0);
    expect(engine.remainingPixels).toBe(0);
    expect(engine.puppiesDeployed).toBe(0);
    expect(engine.elapsedMs).toBe(0);
    expect(engine.stalemateTimerMs).toBe(0);
    expect(engine.canResumeGame()).toBe(false);

    const snapshot = createAccessibilitySnapshot(engine);
    expect(snapshot.description).toContain('Puzzle: No puzzle loaded.');
    expect(snapshot.description).toContain('Exposed target colors: none.');
    expect(snapshot.queueButtons.every((button) => button.disabled)).toBe(true);
    expect(
      snapshot.queueButtons.every((button) => button.label.endsWith('empty.')),
    ).toBe(true);
  });

  it('does not resume a terminal level after opening the menu', () => {
    const engine = new GameEngine();
    engine.loadLevel(makeLayeredLevel(0, 1), makeSeededRng(4));

    engine.state = 'GAME_OVER';
    engine.openMenu();
    expect(engine.hasActiveLevel()).toBe(true);
    expect(engine.canResumeGame()).toBe(false);
    engine.resumeGame();
    expect(engine.state).toBe('MENU');

    engine.loadLevel(makeLayeredLevel(0, 1), makeSeededRng(5));
    engine.state = 'WIN';
    engine.remainingPixels = 0;
    engine.openMenu();
    expect(engine.canResumeGame()).toBe(false);
    engine.resumeGame();
    expect(engine.state).toBe('MENU');
  });

  it('supports 6 active slots and 6 queue deploy slots', () => {
    const engine = new GameEngine();
    const level = makeLayeredLevel(0, 1);
    engine.loadLevel(level, makeSeededRng(7));

    expect(engine.activeSlots).toHaveLength(ACTIVE_SLOT_COUNT);
    expect(engine.queueSlots).toHaveLength(QUEUE_SLOT_COUNT);
    expect(engine.queueSlots.filter(Boolean)).toHaveLength(6);

    for (let i = 0; i < 6; i++) {
      expect(engine.deployQueuePuppy(i)).toBe(true);
    }
    expect(engine.activeSlots.filter(Boolean)).toHaveLength(6);
    // 7th deploy is blocked because all 6 active slots are occupied
    expect(engine.deployQueuePuppy(0)).toBe(false);
  });

  it('floats active puppies toward their target on the perimeter and licks faster', () => {
    const engine = new GameEngine();
    const level = makeLayeredLevel(0, 1);
    const layout = computePlayfieldLayout(390, 844);
    engine.loadLevel(level, makeSeededRng(11));

    // Find a queued puppy matching exposed border color 0
    const matchingIdx = engine.queueSlots.findIndex((p) => p?.colorId === 0);
    expect(matchingIdx).toBeGreaterThanOrEqual(0);
    engine.deployQueuePuppy(matchingIdx);

    const puppy = engine.activeSlots[0];
    expect(puppy).not.toBeNull();
    const startOrbit = puppy!.orbitPos;

    // Step past initial 18ms cooldown to lock onto a target
    engine.update(30, layout);
    expect(puppy!.targetRow).not.toBeNull();
    expect(puppy!.targetCol).not.toBeNull();
    const goalOrbit = gridCellToOrbitPos(puppy!.targetRow!, puppy!.targetCol!);
    const initialDist = Math.abs(shortestOrbitDelta(startOrbit, goalOrbit));

    // Advance one frame during licking — puppy glides closer along the perimeter
    engine.update(40, layout);
    const nextDist = Math.abs(shortestOrbitDelta(puppy!.orbitPos, goalOrbit));
    expect(nextDist).toBeLessThanOrEqual(initialDist + 0.001);
    expect(puppy!.orbitPos).toBeGreaterThanOrEqual(0);
    expect(puppy!.orbitPos).toBeLessThan(1);

    // Finish the quick lick (<= LICK_DURATION_MS)
    engine.update(LICK_DURATION_MS, layout);
    expect(engine.eatenPixels).toBeGreaterThanOrEqual(1);
  });

  it('triggers GAME_OVER only after all 6 active slots are full and stuck past grace', () => {
    const engine = new GameEngine();
    const level = makeLayeredLevel(0, 1);
    const layout = computePlayfieldLayout(390, 844);
    engine.loadLevel(level, makeSeededRng(99));

    // Force all 6 queue puppies to unexposed color 1
    for (let i = 0; i < 6; i++) {
      engine.queueSlots[i]!.colorId = 1;
    }
    // Deploy 5: stalemate should NOT trigger yet
    for (let i = 0; i < 5; i++) {
      engine.deployQueuePuppy(i);
    }
    for (let t = 0; t < 25; t++) {
      engine.update(40, layout);
    }
    expect(engine.state).toBe('PLAYING');

    // Fill the 6th slot with stuck color 1 and confirm orbiting stays in [0, 1)
    engine.queueSlots[5]!.colorId = 1;
    engine.deployQueuePuppy(5);
    const steps = Math.ceil((STALEMATE_GRACE_MS + 200) / 40);
    for (let t = 0; t < steps; t++) {
      engine.update(40, layout);
    }
    expect(engine.state).toBe('GAME_OVER');
    for (const pup of engine.activeSlots) {
      expect(pup).not.toBeNull();
      expect(pup!.orbitPos).toBeGreaterThanOrEqual(0);
      expect(pup!.orbitPos).toBeLessThan(1);
    }
  });

  it('rapid-licks dense nearby color patches faster than distant sparse pixels while keeping orbit speed unchanged', () => {
    const layout = computePlayfieldLayout(390, 844);

    // Dense patch level: solid exposed border of color 0
    const denseEngine = new GameEngine();
    const denseLevel = makeLayeredLevel(0, 1);
    denseEngine.loadLevel(denseLevel, makeSeededRng(21));
    const denseIdx = denseEngine.queueSlots.findIndex((p) => p?.colorId === 0);
    denseEngine.deployQueuePuppy(denseIdx);
    const densePup = denseEngine.activeSlots[0]!;
    densePup.remainingCapacity = 40;
    densePup.maxCapacity = 40;
    densePup.orbitPos = gridCellToOrbitPos(GRID_SIZE - 1, 24);
    densePup.cooldownMs = 0;

    // Distant/sparse level: scattered color 0 pixels across the opposite top edge
    const sparseEngine = new GameEngine();
    const sparseLevel = makeLayeredLevel(1, 1);
    for (let c = 0; c < GRID_SIZE; c += 6) {
      sparseLevel.grid[0][c].colorId = 0;
    }
    sparseEngine.loadLevel(sparseLevel, makeSeededRng(21));
    sparseEngine.queueSlots[0]!.colorId = 0;
    sparseEngine.deployQueuePuppy(0);
    const sparsePup = sparseEngine.activeSlots[0]!;
    sparsePup.remainingCapacity = 40;
    sparsePup.maxCapacity = 40;
    const sparseStart = gridCellToOrbitPos(GRID_SIZE - 1, 24);
    sparsePup.orbitPos = sparseStart;
    sparsePup.cooldownMs = 0;

    // First lick duration: dense nearby cluster accelerates near MIN_LICK_DURATION_MS
    denseEngine.update(16.67, layout);
    sparseEngine.update(16.67, layout);
    expect(denseEngine.tongues[0].durationMs).toBeLessThanOrEqual(
      MIN_LICK_DURATION_MS + 4,
    );
    expect(sparseEngine.tongues[0].durationMs).toBe(LICK_DURATION_MS);

    // Verify perimeter travel speed toward a distant target remains 0.52 laps/sec
    const sparseGoal = gridCellToOrbitPos(
      sparsePup.targetRow!,
      sparsePup.targetCol!,
    );
    const beforeTravel = Math.abs(
      shortestOrbitDelta(sparsePup.orbitPos, sparseGoal),
    );
    sparseEngine.update(20, layout);
    const afterTravel = Math.abs(
      shortestOrbitDelta(sparsePup.orbitPos, sparseGoal),
    );
    expect(beforeTravel - afterTravel).toBeCloseTo(0.52 * 0.02, 4);

    // Over ~350 ms of 60 fps ticks, dense-patch puppy clears noticeably more blocks
    for (let i = 0; i < 20; i++) {
      denseEngine.update(16.67, layout);
      sparseEngine.update(16.67, layout);
    }
    expect(denseEngine.eatenPixels).toBeGreaterThan(sparseEngine.eatenPixels);
  });

  it('draws a playable replacement only when none of the 5 remaining queue options can play', () => {
    const engine = new GameEngine();
    const level = makeLayeredLevel(0, 1);
    engine.loadLevel(level, makeSeededRng(55));

    // Case 1: All 5 remaining queue slots are unexposed (1) → must pull exposed (0) from back of deck
    prepareUnplayableQueue(engine);

    expect(engine.deployQueuePuppy(0)).toBe(true);
    expect(engine.queueSlots[0]!.colorId).toBe(0);

    // Case 2: At least 1 of the 5 remaining queue slots IS playable (0) → draws normally from deck[0]
    engine.queueSlots[2]!.colorId = 0;
    const frontOfDeck = engine.deck[0];
    frontOfDeck.colorId = 1;
    expect(engine.deployQueuePuppy(1)).toBe(true);
    expect(engine.queueSlots[1]).toBe(frontOfDeck);
  });

  it('wins real 6-color starters cleanly using smart play and the 1-playable draw rule', () => {
    const layout = computePlayfieldLayout(390, 844);
    const starterIds: StarterId[] = [
      'sunny-corgi',
      'astro-husky',
      'wizard-dachshund',
      'santa-corgi',
      'ramen-corgi',
      'moon-husky',
      'cone-corgi',
    ];

    for (const id of starterIds) {
      const art = renderStarterArt(id);
      const q = quantizeRgbaBufferToGrid(
        art.rgba,
        art.width,
        art.height,
        [...art.palette],
        MIN_COLOR_CLUSTER_PIXELS,
      );
      const level: LevelData = {
        id: `starter-${id}`,
        name: id,
        kind: 'starter',
        starterId: id,
        grid: q.grid,
        palette: q.palette,
        totalActivePixels: q.totalActivePixels,
        sourcePreviewUrl: '',
      };

      const engine = new GameEngine();
      engine.loadLevel(level, makeSeededRng(303));

      for (let tick = 0; tick < 6000 && engine.state === 'PLAYING'; tick++) {
        if (engine.activeSlots.some((s) => s === null)) {
          const exposed = getExposedColorIds(engine.grid);
          const readyIdx = engine.queueSlots.findIndex(
            (s) => s !== null && exposed.has(s.colorId),
          );
          if (readyIdx !== -1) {
            engine.deployQueuePuppy(readyIdx);
          } else {
            const anyIdx = engine.queueSlots.findIndex((s) => s !== null);
            if (anyIdx !== -1) {
              engine.deployQueuePuppy(anyIdx);
            }
          }
        }

        engine.update(32, layout);
      }

      expect(engine.state, `${id} should win`).toBe('WIN');
      expect(engine.remainingPixels, `${id} remaining pixels`).toBe(0);
    }
  });

  it('Hard mode aligns on a clear edge before firing a straight tongue and disables smart draw', () => {
    const layout = computePlayfieldLayout(390, 844);
    const engine = new GameEngine();
    engine.setDifficulty('hard');
    const level = makeLayeredLevel(0, 1);
    engine.loadLevel(level, makeSeededRng(42));

    expect(engine.difficulty).toBe('hard');
    expect(engine.getStats().difficulty).toBe('hard');

    // Hard mode puppies use 15–50 appetites while preserving exact pixel sum
    const allHardPuppies = [
      ...engine.queueSlots.filter((p) => p !== null),
      ...engine.deck,
    ];
    expect(
      allHardPuppies.every(
        (p) =>
          p.maxCapacity >= MIN_PUPPY_CAPACITY &&
          p.maxCapacity <= HARD_MAX_PUPPY_CAPACITY,
      ),
    ).toBe(true);
    expect(allHardPuppies.some((p) => p.maxCapacity > 25)).toBe(true);
    expect(allHardPuppies.reduce((sum, p) => sum + p.maxCapacity, 0)).toBe(
      level.totalActivePixels,
    );

    // Smart draw is disabled in Hard mode: when remaining queue has no exposed color,
    // replacement still comes strictly from deck[0].
    prepareUnplayableQueue(engine);
    const expectedNext = engine.deck[0];

    expect(engine.deployQueuePuppy(0)).toBe(true);
    expect(engine.queueSlots[0]).toBe(expectedNext);
    expect(engine.queueSlots[0]!.colorId).toBe(1);

    // Changing difficulty mid-puzzle clears the paused puzzle so Resume hides
    engine.openMenu();
    expect(engine.canResumeGame()).toBe(true);
    engine.setDifficulty('normal');
    expect(engine.canResumeGame()).toBe(false);
    expect(engine.currentLevel).toBeNull();

    // Test Hard-mode edge alignment and straight tongue firing against a pocket block
    engine.setDifficulty('hard');
    const pocketLevel = makeLayeredLevel(0, 1);
    // Color 2 pocket sits behind top-edge blocker (0, 20)
    pocketLevel.grid[1][20].active = false;
    pocketLevel.grid[1][20].colorId = null;
    pocketLevel.grid[2][20].colorId = 2;
    engine.loadLevel(pocketLevel, makeSeededRng(101));

    // Pocket color 2 is blocked by (0, 20), so a color-2 puppy is STUCK
    engine.queueSlots[0]!.colorId = 2;
    engine.deployQueuePuppy(0);
    engine.update(30, layout);
    expect(engine.activeSlots[0]!.status).toBe('STUCK');
    expect(engine.tongues).toHaveLength(0);

    // Clear blocker (0, 20) and let the puppy glide to top col 20 before firing straight down
    pocketLevel.grid[0][20].active = false;
    pocketLevel.grid[0][20].colorId = null;
    engine.loadLevel(pocketLevel, makeSeededRng(102));
    engine.queueSlots[0]!.colorId = 2;
    engine.deployQueuePuppy(0);
    const pup = engine.activeSlots[0]!;
    pup.orbitPos = 0.625; // Start on the opposite bottom edge

    const goal = gridCellEdgeToOrbitPos(2, 20, 'top', layout);
    engine.update(30, layout);
    // Should lock target & glide, NOT fire from the opposite edge
    expect(pup.targetRow).toBe(2);
    expect(pup.targetCol).toBe(20);
    expect(pup.targetEdge).toBe('top');
    expect(engine.tongues).toHaveLength(0);

    // Advance until aligned and firing
    for (let i = 0; i < 40 && engine.tongues.length === 0; i++) {
      engine.update(32, layout);
    }
    expect(engine.tongues).toHaveLength(1);
    expect(engine.tongues[0].straightEdge).toBe('top');
    expect(Math.abs(shortestOrbitDelta(pup.orbitPos, goal))).toBeLessThan(
      0.005,
    );
  });
});
