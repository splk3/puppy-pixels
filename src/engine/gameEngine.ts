import { generateBalancedDeck } from '../pipeline/deckGenerator';
import {
  gridCellToCanvasPoint,
  slotCenterToGridCol,
} from '../renderer/layout';
import {
  ACTIVE_SLOT_COUNT,
  CELEBRATE_DURATION_MS,
  LICK_COOLDOWN_GAP_MS,
  LICK_DURATION_MS,
  QUEUE_SLOT_COUNT,
  STALEMATE_GRACE_MS,
  type EngineCallbacks,
  type GameState,
  type GameStats,
  type GridCell,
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
  findBestExposedTarget,
  updateExposureAfterEat,
} from './perimeter';

export class GameEngine {
  public state: GameState = 'MENU';
  public currentLevel: LevelData | null = null;
  public grid: GridCell[][] = [];
  public palette: PaletteColor[] = [];
  public activeSlots: Array<PuppyUnit | null> = Array(ACTIVE_SLOT_COUNT).fill(null);
  public queueSlots: Array<PuppyUnit | null> = Array(QUEUE_SLOT_COUNT).fill(null);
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
      return;
    }
    this.lastStatsNotifyAt = now;
    this.callbacks.onStateChange(this.getStats());
  }

  hasActiveLevel(): boolean {
    return this.currentLevel !== null && this.remainingPixels > 0;
  }

  loadLevel(level: LevelData, rng: () => number = Math.random): void {
    this.currentLevel = level;
    this.grid = cloneGrid(level.grid);
    this.palette = level.palette.map((c) => ({ ...c }));

    const exposedColors = computeInitialExposure(this.grid);
    const colorCounts = this.palette.map((p) => ({
      colorId: p.id,
      count: p.totalPixels,
    }));

    this.deck = generateBalancedDeck(colorCounts, exposedColors, rng);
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
    this.state = 'PLAYING';
    this.emitStats(true);
  }

  retryCurrentLevel(): void {
    if (this.currentLevel) {
      this.loadLevel(this.currentLevel);
    }
  }

  openMenu(): void {
    this.state = 'MENU';
    this.emitStats(true);
  }

  resumeGame(): void {
    if (this.currentLevel && this.remainingPixels > 0) {
      this.state = 'PLAYING';
      this.emitStats(true);
    }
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
    chosen.cooldownMs = 28;
    chosen.targetRow = null;
    chosen.targetCol = null;
    this.activeSlots[openActiveIndex] = chosen;

    const replacement = this.deck.shift() ?? null;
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
        kind === 'heart'
          ? 38 + Math.random() * 54
          : 55 + Math.random() * 110;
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
    const dtMs = Math.max(0, Math.min(rawDtMs, 50));
    const dtSec = dtMs / 1000;

    this.updateParticles(dtSec);

    if (this.state !== 'PLAYING') {
      return;
    }

    this.elapsedMs += dtMs;

    // Advance active tongue lick-and-pull attacks
    const busyPuppyIds = new Set<string>();
    for (let i = this.tongues.length - 1; i >= 0; i--) {
      const tongue = this.tongues[i];
      busyPuppyIds.add(tongue.puppyId);
      tongue.progress = Math.min(1, tongue.progress + dtMs / tongue.durationMs);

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
        updateExposureAfterEat(this.grid, tongue.targetRow, tongue.targetCol);
        this.eatenPixels++;
        this.remainingPixels = Math.max(0, this.totalPixels - this.eatenPixels);

        if (layout) {
          const slot = layout.activeSlots[tongue.activeSlotIndex];
          if (slot) {
            this.spawnBurst(slot.mouthX, slot.mouthY, color.lightHex, 3, 'crumb');
          }
        }

        if (puppy && puppy.id === tongue.puppyId) {
          puppy.remainingCapacity = Math.max(0, puppy.remainingCapacity - 1);
          puppy.targetRow = null;
          puppy.targetCol = null;

          if (puppy.remainingCapacity <= 0) {
            puppy.status = 'CELEBRATING';
            puppy.celebrateMs = CELEBRATE_DURATION_MS;
            if (layout) {
              const slot = layout.activeSlots[tongue.activeSlotIndex];
              if (slot) {
                this.spawnBurst(slot.centerX, slot.centerY - 6, '#fb7185', 4, 'heart');
                this.spawnBurst(slot.centerX, slot.centerY - 4, '#fde047', 4, 'star');
              }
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

    // Auto-targeting for active puppies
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
      const anchorCol =
        layout && layout.activeSlots[i]
          ? slotCenterToGridCol(layout, layout.activeSlots[i])
          : (i + 0.5) * (48 / ACTIVE_SLOT_COUNT);

      if (puppy.cooldownMs <= 0) {
        const target = findBestExposedTarget(this.grid, puppy.colorId, anchorCol);
        if (target) {
          this.grid[target.row][target.col].reservedBy = puppy.id;
          this.tongueSeq++;
          this.tongues.push({
            id: `tongue-${this.tongueSeq}`,
            puppyId: puppy.id,
            activeSlotIndex: i,
            colorId: puppy.colorId,
            targetRow: target.row,
            targetCol: target.col,
            progress: 0,
            durationMs: LICK_DURATION_MS,
            blockDetached: false,
          });
          puppy.status = 'EATING';
          puppy.cooldownMs = LICK_DURATION_MS + LICK_COOLDOWN_GAP_MS;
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
        const probe = findBestExposedTarget(this.grid, puppy.colorId, anchorCol);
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
  }
}
