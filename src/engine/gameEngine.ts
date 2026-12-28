import { generateBalancedDeck } from '../pipeline/deckGenerator';
import {
  gridCellEdgeToOrbitPos,
  gridCellToCanvasPoint,
  gridCellToOrbitPos,
  normalizeOrbitPos,
  orbitPosToGridAnchor,
  orbitPosToSlotRect,
  shortestOrbitDelta,
} from '../renderer/layout';
import {
  ACTIVE_SLOT_COUNT,
  CELEBRATE_DURATION_MS,
  DEFAULT_DIFFICULTY,
  LICK_COOLDOWN_GAP_MS,
  LICK_DURATION_MS,
  MIN_LICK_DURATION_MS,
  QUEUE_SLOT_COUNT,
  STALEMATE_GRACE_MS,
  type Difficulty,
  type EngineCallbacks,
  type GameState,
  type GameStats,
  type GridCell,
  type GridEdge,
  type LevelData,
  type PaletteColor,
  type Particle,
  type PlayfieldLayout,
  type PuppyUnit,
  type TongueAttack,
} from '../types';
import {
  cloneGrid,
  computeInitialExposure,
  countNearbyExposedMatches,
  findBestExposedTarget,
  findBestLineOfSightTarget,
  getExposedColorIds,
  updateExposureAfterEat,
} from './perimeter';

export class GameEngine {
  public state: GameState = 'MENU';
  public difficulty: Difficulty = DEFAULT_DIFFICULTY;
  public currentLevel: LevelData | null = null;
  public grid: GridCell[][] = [];
  public palette: PaletteColor[] = [];
  public activeSlots: Array<PuppyUnit | null> =
    Array(ACTIVE_SLOT_COUNT).fill(null);
  public queueSlots: Array<PuppyUnit | null> =
    Array(QUEUE_SLOT_COUNT).fill(null);
  public deck: PuppyUnit[] = [];
  public tongues: TongueAttack[] = [];
  public particles: Particle[] = [];

  public totalPixels = 0;
  public eatenPixels = 0;
  public remainingPixels = 0;
  public puppiesDeployed = 0;
  public elapsedMs = 0;
  public stalemateTimerMs = 0;

  private tongueSeq = 0;
  private lastStatsNotifyAt = 0;
  private pendingStatsNotify = false;
  private pausedFromPlaying = false;
  private readonly callbacks: EngineCallbacks;

  constructor(callbacks: EngineCallbacks = {}) {
    this.callbacks = callbacks;
  }

  getColor(colorId: number): PaletteColor {
    return (
      this.palette[colorId] ?? {
        id: colorId,
        r: 244,
        g: 114,
        b: 182,
        hex: '#f472b6',
        darkHex: '#be185d',
        lightHex: '#fbcfe8',
        textHex: '#ffffff',
        totalPixels: 0,
      }
    );
  }

  getStats(): GameStats {
    const queueCount = this.queueSlots.reduce(
      (acc, slot) => acc + (slot !== null ? 1 : 0),
      0,
    );
    return {
      state: this.state,
      difficulty: this.difficulty,
      levelId: this.currentLevel?.id ?? null,
      levelName: this.currentLevel?.name ?? 'Puppy Pixels',
      totalPixels: this.totalPixels,
      eatenPixels: this.eatenPixels,
      remainingPixels: this.remainingPixels,
      deckRemaining: this.deck.length,
      queueCount,
      puppiesDeployed: this.puppiesDeployed,
      elapsedMs: this.elapsedMs,
      stalemateActive: this.stalemateTimerMs > 0,
      palette: this.palette,
    };
  }

  private emitStats(force = false): void {
    if (!this.callbacks.onStateChange) {
      return;
    }
    const now = performance.now();
    if (!force && now - this.lastStatsNotifyAt < 90) {
      this.pendingStatsNotify = true;
      return;
    }
    this.lastStatsNotifyAt = now;
    this.pendingStatsNotify = false;
    this.callbacks.onStateChange(this.getStats());
  }

  private flushPendingStats(): void {
    if (
      this.pendingStatsNotify &&
      this.callbacks.onStateChange &&
      performance.now() - this.lastStatsNotifyAt >= 90
    ) {
      this.emitStats(true);
    }
  }

  setDifficulty(difficulty: Difficulty): void {
    if (this.difficulty === difficulty) {
      return;
    }
    this.difficulty = difficulty;
    // Changing difficulty clears any paused run so every run uses one difficulty cleanly
    this.pausedFromPlaying = false;
    this.currentLevel = null;
    this.remainingPixels = 0;
    this.emitStats(true);
  }

  hasActiveLevel(): boolean {
    return this.currentLevel !== null && this.remainingPixels > 0;
  }

  loadLevel(level: LevelData, rng: () => number = Math.random): void {
    this.currentLevel = level;
    this.grid = cloneGrid(level.grid);
    this.palette = level.palette.map((c) => ({ ...c }));

    const exposedColors = computeInitialExposure(this.grid, this.difficulty);
    const colorCounts = this.palette.map((p) => ({
      colorId: p.id,
      count: p.totalPixels,
    }));

    this.deck = generateBalancedDeck(
      colorCounts,
      exposedColors,
      rng,
      this.difficulty,
    );
    this.activeSlots = Array(ACTIVE_SLOT_COUNT).fill(null);
    this.queueSlots = Array(QUEUE_SLOT_COUNT).fill(null);

    for (let i = 0; i < QUEUE_SLOT_COUNT; i++) {
      const next = this.deck.shift() ?? null;
      if (next) {
        next.status = 'QUEUED';
      }
      this.queueSlots[i] = next;
    }

    this.tongues = [];
    this.particles = [];
    this.totalPixels = level.totalActivePixels;
    this.eatenPixels = 0;
    this.remainingPixels = level.totalActivePixels;
    this.puppiesDeployed = 0;
    this.elapsedMs = 0;
    this.stalemateTimerMs = 0;
    this.pausedFromPlaying = false;
    this.state = 'PLAYING';
    this.emitStats(true);
  }

  retryCurrentLevel(): void {
    if (this.currentLevel) {
      this.loadLevel(this.currentLevel);
    }
  }

  openMenu(): void {
    if (this.state === 'PLAYING') {
      this.pausedFromPlaying = true;
    } else if (this.state === 'WIN' || this.state === 'GAME_OVER') {
      this.pausedFromPlaying = false;
    }
    this.state = 'MENU';
    this.emitStats(true);
  }

  canResumeGame(): boolean {
    return (
      this.state === 'MENU' && this.pausedFromPlaying && this.hasActiveLevel()
    );
  }

  resumeGame(): void {
    if (!this.canResumeGame()) {
      return;
    }
    this.pausedFromPlaying = false;
    this.state = 'PLAYING';
    this.emitStats(true);
  }

  private drawSmartFromDeck(exposedColors: Set<number>): PuppyUnit | null {
    if (this.deck.length === 0) {
      return null;
    }

    // If none of the 5 remaining queue options can play right now, guarantee the new one can
    const hasPlayableInQueue = this.queueSlots.some(
      (slot) => slot !== null && exposedColors.has(slot.colorId),
    );
    if (!hasPlayableInQueue && exposedColors.size > 0) {
      const pickIdx = this.deck.findIndex((p) => exposedColors.has(p.colorId));
      if (pickIdx !== -1) {
        const [picked] = this.deck.splice(pickIdx, 1);
        return picked;
      }
    }

    return this.deck.shift() ?? null;
  }

  deployQueuePuppy(queueIndex: number): boolean {
    if (this.state !== 'PLAYING') {
      return false;
    }
    if (queueIndex < 0 || queueIndex >= QUEUE_SLOT_COUNT) {
      return false;
    }
    const chosen = this.queueSlots[queueIndex];
    if (!chosen) {
      return false;
    }
    const openActiveIndex = this.activeSlots.findIndex((s) => s === null);
    if (openActiveIndex === -1) {
      return false;
    }

    chosen.status = 'ACTIVE';
    chosen.cooldownMs = 18;
    chosen.targetRow = null;
    chosen.targetCol = null;
    chosen.targetEdge = null;
    // Launch onto the bottom perimeter aligned with the tapped queue slot
    chosen.orbitPos =
      0.72 - (queueIndex / Math.max(1, QUEUE_SLOT_COUNT - 1)) * 0.19;
    chosen.orbitDir = openActiveIndex % 2 === 0 ? 1 : -1;
    this.activeSlots[openActiveIndex] = chosen;

    // Clear slot before checking the 5 remaining queue options
    this.queueSlots[queueIndex] = null;
    const replacement =
      this.difficulty === 'normal'
        ? this.drawSmartFromDeck(getExposedColorIds(this.grid))
        : (this.deck.shift() ?? null);
    if (replacement) {
      replacement.status = 'QUEUED';
    }
    this.queueSlots[queueIndex] = replacement;

    this.puppiesDeployed++;
    this.stalemateTimerMs = 0;
    this.callbacks.onDeploy?.();
    this.emitStats(true);
    return true;
  }

  private spawnBurst(
    x: number,
    y: number,
    color: string,
    count: number,
    kind: Particle['kind'],
  ): void {
    if (this.particles.length > 260) {
      this.particles.splice(0, this.particles.length - 200);
    }
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
      const speed =
        kind === 'heart' ? 38 + Math.random() * 54 : 55 + Math.random() * 110;
      const maxLife =
        kind === 'heart'
          ? 0.55 + Math.random() * 0.25
          : 0.28 + Math.random() * 0.22;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (kind === 'heart' ? 45 : 18),
        size:
          kind === 'crumb'
            ? 2.8 + Math.random() * 3
            : kind === 'star'
              ? 4 + Math.random() * 3.5
              : 5 + Math.random() * 3,
        color,
        life: maxLife,
        maxLife,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 9,
        kind,
      });
    }
  }

  private updateParticles(dtSec: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dtSec;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dtSec;
      p.y += p.vy * dtSec;
      p.vy += (p.kind === 'heart' ? -30 : 210) * dtSec;
      p.rotation += p.vRot * dtSec;
    }
  }

  update(rawDtMs: number, layout: PlayfieldLayout | null): void {
    this.flushPendingStats();

    const dtMs = Math.max(0, Math.min(rawDtMs, 50));
    const dtSec = dtMs / 1000;

    this.updateParticles(dtSec);

    if (this.state !== 'PLAYING') {
      return;
    }

    this.elapsedMs += dtMs;

    // Advance active tongue lick-and-pull attacks
    const busyPuppyIds = new Set<string>();
    const carryoverMs = new Map<string, number>();
    for (let i = this.tongues.length - 1; i >= 0; i--) {
      const tongue = this.tongues[i];
      busyPuppyIds.add(tongue.puppyId);
      const rawProgress = tongue.progress + dtMs / tongue.durationMs;
      if (rawProgress >= 1) {
        carryoverMs.set(tongue.puppyId, (rawProgress - 1) * tongue.durationMs);
      }
      tongue.progress = Math.min(1, rawProgress);

      const puppy = this.activeSlots[tongue.activeSlotIndex];
      const color = this.getColor(tongue.colorId);

      // Latch & detach block at peak tongue extension
      if (!tongue.blockDetached && tongue.progress >= 0.48) {
        tongue.blockDetached = true;
        if (layout) {
          const pt = gridCellToCanvasPoint(
            layout,
            tongue.targetRow,
            tongue.targetCol,
          );
          this.spawnBurst(pt.x, pt.y, color.hex, 3, 'crumb');
          if (Math.random() < 0.45) {
            this.spawnBurst(pt.x, pt.y, '#fef08a', 1, 'star');
          }
        }
        this.callbacks.onLickPop?.();
      }

      // Complete retraction: swallow block, peel perimeter, update capacity
      if (tongue.progress >= 1) {
        updateExposureAfterEat(
          this.grid,
          tongue.targetRow,
          tongue.targetCol,
          this.difficulty,
        );
        this.eatenPixels++;
        this.remainingPixels = Math.max(0, this.totalPixels - this.eatenPixels);

        if (layout) {
          const slot = orbitPosToSlotRect(
            layout,
            puppy && puppy.id === tongue.puppyId
              ? puppy.orbitPos
              : tongue.activeSlotIndex / ACTIVE_SLOT_COUNT,
            tongue.activeSlotIndex,
          );
          this.spawnBurst(slot.mouthX, slot.mouthY, color.lightHex, 3, 'crumb');
        }

        if (puppy && puppy.id === tongue.puppyId) {
          puppy.remainingCapacity = Math.max(0, puppy.remainingCapacity - 1);
          puppy.targetRow = null;
          puppy.targetCol = null;
          puppy.targetEdge = null;

          if (puppy.remainingCapacity <= 0) {
            puppy.status = 'CELEBRATING';
            puppy.celebrateMs = CELEBRATE_DURATION_MS;
            if (layout) {
              const slot = orbitPosToSlotRect(
                layout,
                puppy.orbitPos,
                tongue.activeSlotIndex,
              );
              this.spawnBurst(
                slot.centerX,
                slot.centerY - 6,
                '#fb7185',
                4,
                'heart',
              );
              this.spawnBurst(
                slot.centerX,
                slot.centerY - 4,
                '#fde047',
                4,
                'star',
              );
            }
            this.callbacks.onCelebrate?.();
          } else {
            puppy.status = 'ACTIVE';
          }
        }

        busyPuppyIds.delete(tongue.puppyId);
        this.tongues.splice(i, 1);
        this.emitStats(false);
      }
    }

    // Update celebrating puppies exiting their active slots
    for (let i = 0; i < ACTIVE_SLOT_COUNT; i++) {
      const puppy = this.activeSlots[i];
      if (!puppy) {
        continue;
      }
      if (puppy.status === 'CELEBRATING') {
        puppy.celebrateMs -= dtMs;
        if (puppy.celebrateMs <= 0) {
          this.activeSlots[i] = null;
          this.stalemateTimerMs = 0;
          this.emitStats(true);
        }
      }
    }

    // Check WIN condition
    if (this.remainingPixels <= 0 && this.tongues.length === 0) {
      this.pausedFromPlaying = false;
      this.state = 'WIN';
      this.stalemateTimerMs = 0;
      if (layout) {
        const gx = layout.gridX + layout.gridSizePx / 2;
        const gy = layout.gridY + layout.gridSizePx / 2;
        this.spawnBurst(gx, gy, '#fde047', 16, 'star');
        this.spawnBurst(gx, gy, '#fb7185', 10, 'heart');
      }
      this.callbacks.onWin?.();
      this.emitStats(true);
      return;
    }

    // Glide active puppies smoothly around the 360° perimeter orbit track
    for (let i = 0; i < ACTIVE_SLOT_COUNT; i++) {
      const puppy = this.activeSlots[i];
      if (!puppy || puppy.status === 'CELEBRATING') {
        continue;
      }
      if (puppy.targetRow !== null && puppy.targetCol !== null) {
        const isHardAim =
          this.difficulty === 'hard' && puppy.targetEdge != null;
        const goal = isHardAim
          ? gridCellEdgeToOrbitPos(
              puppy.targetRow,
              puppy.targetCol,
              puppy.targetEdge!,
              layout,
            )
          : gridCellToOrbitPos(puppy.targetRow, puppy.targetCol);
        const delta = shortestOrbitDelta(puppy.orbitPos, goal);
        const maxStep = (isHardAim ? 1.15 : 0.52) * dtSec;
        if (Math.abs(delta) <= maxStep) {
          puppy.orbitPos = goal;
        } else {
          puppy.orbitPos = normalizeOrbitPos(
            puppy.orbitPos + Math.sign(delta) * maxStep,
          );
        }
      } else if (puppy.status === 'STUCK') {
        // Sniffing patrol clockwise around the picture
        puppy.orbitPos = normalizeOrbitPos(puppy.orbitPos + 0.12 * dtSec);
      } else {
        puppy.orbitPos = normalizeOrbitPos(
          puppy.orbitPos + 0.16 * puppy.orbitDir * dtSec,
        );
      }
    }

    // Gentle pairwise repulsion so floating puppies spread naturally around the border
    const minSpacing = 0.065;
    for (let i = 0; i < ACTIVE_SLOT_COUNT; i++) {
      const a = this.activeSlots[i];
      if (!a || a.status === 'CELEBRATING') continue;
      if (this.difficulty === 'hard' && a.targetRow !== null) continue;
      for (let j = i + 1; j < ACTIVE_SLOT_COUNT; j++) {
        const b = this.activeSlots[j];
        if (!b || b.status === 'CELEBRATING') continue;
        if (this.difficulty === 'hard' && b.targetRow !== null) continue;
        const delta = shortestOrbitDelta(a.orbitPos, b.orbitPos);
        const absD = Math.abs(delta);
        if (absD < minSpacing) {
          const push = (minSpacing - absD) * 0.4 * Math.min(1, dtSec * 8);
          const dir = delta >= 0 ? 1 : -1;
          a.orbitPos = normalizeOrbitPos(a.orbitPos - dir * push);
          b.orbitPos = normalizeOrbitPos(b.orbitPos + dir * push);
        }
      }
    }

    const fireHardTongue = (
      slotIndex: number,
      puppy: PuppyUnit,
      targetRow: number,
      targetCol: number,
      targetEdge: GridEdge,
    ) => {
      const goal = gridCellEdgeToOrbitPos(
        targetRow,
        targetCol,
        targetEdge,
        layout,
      );
      puppy.orbitPos = goal;
      const nearby = countNearbyExposedMatches(
        this.grid,
        puppy.colorId,
        targetRow,
        targetCol,
        4,
      );
      const clusterFactor = Math.min(1, nearby / 6);
      const speedBoost = 0.3 + 0.7 * clusterFactor;
      const durationMs = Math.round(
        LICK_DURATION_MS -
          (LICK_DURATION_MS - MIN_LICK_DURATION_MS) * speedBoost,
      );
      const gapMs = speedBoost >= 0.4 ? 0 : LICK_COOLDOWN_GAP_MS;
      const initialProgress =
        gapMs === 0
          ? Math.min(0.42, (carryoverMs.get(puppy.id) ?? 0) / durationMs)
          : 0;

      this.tongueSeq++;
      this.tongues.push({
        id: `tongue-${this.tongueSeq}`,
        puppyId: puppy.id,
        activeSlotIndex: slotIndex,
        colorId: puppy.colorId,
        targetRow,
        targetCol,
        progress: initialProgress,
        durationMs,
        blockDetached: false,
        straightEdge: targetEdge,
      });
      puppy.status = 'EATING';
      puppy.cooldownMs = gapMs;
      puppy.targetRow = targetRow;
      puppy.targetCol = targetCol;
      puppy.targetEdge = targetEdge;
    };

    // Auto-targeting for active puppies from their live perimeter anchor
    let allActiveFull = true;
    let allActiveStuck = true;

    for (let i = 0; i < ACTIVE_SLOT_COUNT; i++) {
      const puppy = this.activeSlots[i];
      if (!puppy) {
        allActiveFull = false;
        allActiveStuck = false;
        continue;
      }
      if (puppy.status === 'CELEBRATING') {
        allActiveFull = false;
        allActiveStuck = false;
        continue;
      }
      if (busyPuppyIds.has(puppy.id)) {
        allActiveStuck = false;
        continue;
      }

      puppy.cooldownMs -= dtMs;

      if (this.difficulty === 'hard') {
        // Verify existing reserved target if present
        if (
          puppy.targetRow !== null &&
          puppy.targetCol !== null &&
          puppy.targetEdge != null
        ) {
          const cell = this.grid[puppy.targetRow]?.[puppy.targetCol];
          if (cell && cell.active && cell.reservedBy === puppy.id) {
            allActiveStuck = false;
            const goal = gridCellEdgeToOrbitPos(
              puppy.targetRow,
              puppy.targetCol,
              puppy.targetEdge,
              layout,
            );
            if (Math.abs(shortestOrbitDelta(puppy.orbitPos, goal)) <= 0.0025) {
              puppy.orbitPos = goal;
              if (puppy.cooldownMs <= 0) {
                fireHardTongue(
                  i,
                  puppy,
                  puppy.targetRow,
                  puppy.targetCol,
                  puppy.targetEdge,
                );
              }
            } else {
              puppy.status = 'ACTIVE';
            }
            continue;
          }
          puppy.targetRow = null;
          puppy.targetCol = null;
          puppy.targetEdge = null;
        }

        const target = findBestLineOfSightTarget(
          this.grid,
          puppy.colorId,
          puppy.orbitPos,
          (r, c, e) => gridCellEdgeToOrbitPos(r, c, e, layout),
          shortestOrbitDelta,
        );
        if (target) {
          this.grid[target.row][target.col].reservedBy = puppy.id;
          puppy.targetRow = target.row;
          puppy.targetCol = target.col;
          puppy.targetEdge = target.edge;
          allActiveStuck = false;
          if (
            Math.abs(shortestOrbitDelta(puppy.orbitPos, target.orbitPos)) <=
              0.0025 &&
            puppy.cooldownMs <= 0
          ) {
            fireHardTongue(i, puppy, target.row, target.col, target.edge);
          } else {
            puppy.status = 'ACTIVE';
          }
        } else {
          puppy.status = 'STUCK';
          puppy.targetRow = null;
          puppy.targetCol = null;
          puppy.targetEdge = null;
        }
        continue;
      }

      const anchor = orbitPosToGridAnchor(puppy.orbitPos);

      if (puppy.cooldownMs <= 0) {
        const target = findBestExposedTarget(
          this.grid,
          puppy.colorId,
          anchor.col,
          anchor.row,
        );
        if (target) {
          this.grid[target.row][target.col].reservedBy = puppy.id;
          const orbitDist = Math.abs(
            shortestOrbitDelta(
              puppy.orbitPos,
              gridCellToOrbitPos(target.row, target.col),
            ),
          );
          const nearby = countNearbyExposedMatches(
            this.grid,
            puppy.colorId,
            target.row,
            target.col,
            4,
          );
          const proximityFactor = orbitDist <= 0.16 ? 1 - orbitDist / 0.16 : 0;
          const clusterFactor = Math.min(1, nearby / 6);
          const speedBoost = proximityFactor * (0.3 + 0.7 * clusterFactor);
          const durationMs = Math.round(
            LICK_DURATION_MS -
              (LICK_DURATION_MS - MIN_LICK_DURATION_MS) * speedBoost,
          );
          const gapMs = speedBoost >= 0.4 ? 0 : LICK_COOLDOWN_GAP_MS;
          const initialProgress =
            gapMs === 0
              ? Math.min(0.42, (carryoverMs.get(puppy.id) ?? 0) / durationMs)
              : 0;

          this.tongueSeq++;
          this.tongues.push({
            id: `tongue-${this.tongueSeq}`,
            puppyId: puppy.id,
            activeSlotIndex: i,
            colorId: puppy.colorId,
            targetRow: target.row,
            targetCol: target.col,
            progress: initialProgress,
            durationMs,
            blockDetached: false,
          });
          puppy.status = 'EATING';
          puppy.cooldownMs = gapMs;
          puppy.targetRow = target.row;
          puppy.targetCol = target.col;
          allActiveStuck = false;
        } else {
          puppy.status = 'STUCK';
          puppy.targetRow = null;
          puppy.targetCol = null;
        }
      } else {
        // Check if puppy actually has a valid target while waiting out brief cooldown
        const probe = findBestExposedTarget(
          this.grid,
          puppy.colorId,
          anchor.col,
          anchor.row,
        );
        if (probe) {
          allActiveStuck = false;
        } else {
          puppy.status = 'STUCK';
        }
      }
    }

    // Stalemate / Game Over detection with 0.8s visible reaction window
    if (allActiveFull && allActiveStuck && this.tongues.length === 0) {
      this.stalemateTimerMs += dtMs;
      if (this.stalemateTimerMs >= STALEMATE_GRACE_MS) {
        this.pausedFromPlaying = false;
        this.state = 'GAME_OVER';
        this.callbacks.onGameOver?.();
        this.emitStats(true);
      } else {
        this.emitStats(false);
      }
    } else if (this.stalemateTimerMs > 0) {
      this.stalemateTimerMs = 0;
      this.emitStats(false);
    }

    this.flushPendingStats();
  }
}
