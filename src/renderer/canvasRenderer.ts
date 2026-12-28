import type { GameEngine } from '../engine/gameEngine';
import {
  ACTIVE_SLOT_COUNT,
  STALEMATE_GRACE_MS,
  type Particle,
  type PlayfieldLayout,
  type SlotRect,
} from '../types';
import {
  computePlayfieldLayout,
  computeTongueCurve,
  evaluateQuadBezier,
  gridCellToCanvasPoint,
  orbitPosToSlotRect,
} from './layout';
import { drawCartoonPuppy, drawRoundedRectPath } from './puppySprite';

function drawStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  rotation: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? size : size * 0.38;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size * 0.55;
  ctx.moveTo(0, s * 0.9);
  ctx.bezierCurveTo(-s * 1.4, s * 0.1, -s * 1.4, -s * 1.1, 0, -s * 0.3);
  ctx.bezierCurveTo(s * 1.4, -s * 1.1, s * 1.4, s * 0.1, 0, s * 0.9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export class CanvasRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly engine: GameEngine;
  private resizeObserver: ResizeObserver | null = null;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private dpr = 1;
  private cssWidth = 390;
  private cssHeight = 760;
  private hoveredQueueSlot: number | null = null;
  private pressedQueueSlot: number | null = null;
  public layout: PlayfieldLayout;

  constructor(canvas: HTMLCanvasElement, engine: GameEngine) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to create 2D Canvas rendering context.');
    }
    this.ctx = ctx;
    this.engine = engine;
    this.layout = computePlayfieldLayout(this.cssWidth, this.cssHeight);
    this.handleResize();
    this.bindResizeObserver();
  }

  setHoveredQueueSlot(index: number | null): void {
    this.hoveredQueueSlot = index;
  }

  setPressedQueueSlot(index: number | null): void {
    this.pressedQueueSlot = index;
  }

  private bindResizeObserver(): void {
    const parent = this.canvas.parentElement ?? this.canvas;
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(parent);
    }
    window.addEventListener('resize', this.handleWindowResize);
  }

  private readonly handleWindowResize = (): void => {
    this.handleResize();
  };

  handleResize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(240, Math.round(rect.width || window.innerWidth));
    const height = Math.max(
      360,
      Math.round(rect.height || window.innerHeight - 64),
    );
    const dpr = Math.min(window.devicePixelRatio || 1, 3);

    if (
      width === this.cssWidth &&
      height === this.cssHeight &&
      dpr === this.dpr &&
      this.canvas.width === Math.round(width * dpr)
    ) {
      return;
    }

    this.cssWidth = width;
    this.cssHeight = height;
    this.dpr = dpr;

    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.layout = computePlayfieldLayout(width, height);
  }

  start(): void {
    if (this.rafId !== null) {
      return;
    }
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(50, Math.max(0, now - this.lastTimestamp));
      this.lastTimestamp = now;
      this.engine.update(dt, this.layout);
      this.render(now);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.resizeObserver?.disconnect();
    window.removeEventListener('resize', this.handleWindowResize);
  }

  private renderBackground(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
  ): void {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#1e1b4b');
    bg.addColorStop(0.55, '#2e1a5a');
    bg.addColorStop(1, '#19143d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle polka-dot wallpaper shimmer inside the play column
    const spacing = 34;
    ctx.fillStyle = 'rgba(165, 180, 252, 0.065)';
    for (let y = 16; y < h; y += spacing) {
      const offsetX = Math.floor(y / spacing) % 2 === 0 ? 0 : spacing / 2;
      for (let x = 16 + offsetX; x < w; x += spacing) {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private renderGrid(ctx: CanvasRenderingContext2D, timeMs: number): void {
    const { gridX, gridY, gridSizePx, cellSize } = this.layout;
    const pad = 7;

    // Outer board frame with soft drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(7, 5, 24, 0.58)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#312e81';
    drawRoundedRectPath(
      ctx,
      gridX - pad,
      gridY - pad,
      gridSizePx + pad * 2,
      gridSizePx + pad * 2,
      14,
    );
    ctx.fill();
    ctx.restore();

    // Inner recessed pixel well
    ctx.fillStyle = '#13112b';
    drawRoundedRectPath(
      ctx,
      gridX - 2,
      gridY - 2,
      gridSizePx + 4,
      gridSizePx + 4,
      8,
    );
    ctx.fill();

    // Frame border accent
    ctx.strokeStyle = 'rgba(165, 180, 252, 0.35)';
    ctx.lineWidth = 1.5;
    drawRoundedRectPath(
      ctx,
      gridX - pad,
      gridY - pad,
      gridSizePx + pad * 2,
      gridSizePx + pad * 2,
      14,
    );
    ctx.stroke();

    const grid = this.engine.grid;
    if (grid.length === 0) {
      return;
    }

    // Track cells currently detached on retracting tongues so they disappear from the board while flying
    const detachedKeys = new Set<string>();
    for (const tongue of this.engine.tongues) {
      if (tongue.blockDetached) {
        detachedKeys.add(`${tongue.targetRow},${tongue.targetCol}`);
      }
    }

    const pulse = 0.5 + 0.5 * Math.sin(timeMs / 240);
    const showBevel = cellSize >= 4.2;
    const inset = cellSize >= 5 ? 0.25 : 0;
    const isHard = this.engine.difficulty === 'hard';
    const height = grid.length;
    const width = height > 0 ? grid[0].length : 0;

    let minRow: Int16Array | null = null;
    let maxRow: Int16Array | null = null;
    let minCol: Int16Array | null = null;
    let maxCol: Int16Array | null = null;
    if (isHard) {
      minRow = new Int16Array(width).fill(height);
      maxRow = new Int16Array(width).fill(-1);
      minCol = new Int16Array(height).fill(width);
      maxCol = new Int16Array(height).fill(-1);
      for (let row = 0; row < height; row++) {
        const gridRow = grid[row];
        for (let col = 0; col < gridRow.length; col++) {
          if (!gridRow[col].active) continue;
          if (row < minRow[col]) minRow[col] = row;
          if (row > maxRow[col]) maxRow[col] = row;
          if (col < minCol[row]) minCol[row] = col;
          if (col > maxCol[row]) maxCol[row] = col;
        }
      }
    }

    for (let row = 0; row < height; row++) {
      const gridRow = grid[row];
      for (let col = 0; col < gridRow.length; col++) {
        const cell = gridRow[col];
        if (!cell.active || cell.colorId === null) {
          continue;
        }
        if (detachedKeys.has(`${row},${col}`)) {
          continue;
        }

        const color = this.engine.getColor(cell.colorId);
        const x = gridX + col * cellSize + inset;
        const y = gridY + row * cellSize + inset;
        const sz = Math.max(1, cellSize - inset * 2);

        ctx.fillStyle = color.hex;
        ctx.fillRect(x, y, sz + 0.35, sz + 0.35);

        if (showBevel) {
          // Subtle top-left bevel highlight & bottom-right shadow
          const bevel = Math.max(0.65, cellSize * 0.14);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
          ctx.fillRect(x, y, sz, bevel);
          ctx.fillRect(x, y, bevel, sz);
          ctx.fillStyle = 'rgba(15, 12, 41, 0.24)';
          ctx.fillRect(x, y + sz - bevel, sz, bevel);
          ctx.fillRect(x + sz - bevel, y, bevel, sz);
        }

        // Soft glowing rim on reachable faces (all exposed edges in Normal, clear rays in Hard)
        if (cell.exposed) {
          ctx.fillStyle = `rgba(255, 255, 255, ${(0.24 + pulse * 0.22).toFixed(2)})`;
          const rim = Math.max(1, cellSize * 0.2);
          const showTop = isHard
            ? row === minRow![col]
            : row === 0 || !grid[row - 1][col].active;
          const showBottom = isHard
            ? row === maxRow![col]
            : row === height - 1 || !grid[row + 1][col].active;
          const showLeft = isHard
            ? col === minCol![row]
            : col === 0 || !gridRow[col - 1].active;
          const showRight = isHard
            ? col === maxCol![row]
            : col === gridRow.length - 1 || !gridRow[col + 1].active;
          if (showTop) {
            ctx.fillRect(x, y, sz, rim);
          }
          if (showBottom) {
            ctx.fillRect(x, y + sz - rim, sz, rim);
          }
          if (showLeft) {
            ctx.fillRect(x, y, rim, sz);
          }
          if (showRight) {
            ctx.fillRect(x + sz - rim, y, rim, sz);
          }
        }
      }
    }
  }

  private renderSlotTray(
    ctx: CanvasRenderingContext2D,
    trayY: number,
    trayHeight: number,
    label: string,
    slots: SlotRect[],
    isActiveTray: boolean,
    stalemateRatio: number,
    timeMs: number,
  ): void {
    const x = this.layout.columnX + 10;
    const w = this.layout.columnWidth - 20;

    ctx.fillStyle = isActiveTray
      ? 'rgba(30, 27, 75, 0.82)'
      : 'rgba(49, 46, 129, 0.65)';
    drawRoundedRectPath(ctx, x, trayY, w, trayHeight, 16);
    ctx.fill();

    ctx.strokeStyle =
      isActiveTray && stalemateRatio > 0
        ? `rgba(251, 146, 60, ${(0.55 + Math.sin(timeMs / 90) * 0.4).toFixed(2)})`
        : isActiveTray
          ? 'rgba(165, 180, 252, 0.28)'
          : 'rgba(244, 114, 182, 0.34)';
    ctx.lineWidth = isActiveTray && stalemateRatio > 0 ? 2.5 : 1.25;
    drawRoundedRectPath(ctx, x, trayY, w, trayHeight, 16);
    ctx.stroke();

    ctx.fillStyle =
      isActiveTray && stalemateRatio > 0
        ? '#fdba74'
        : isActiveTray
          ? 'rgba(199, 210, 254, 0.78)'
          : 'rgba(251, 207, 232, 0.85)';
    ctx.font = '800 9.5px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(label, x + w / 2, trayY + 5);

    const hasOpenActive = this.engine.activeSlots.some((s) => s === null);

    for (const slot of slots) {
      const puppy = isActiveTray
        ? this.engine.activeSlots[slot.index]
        : this.engine.queueSlots[slot.index];

      const isHovered = !isActiveTray && this.hoveredQueueSlot === slot.index;
      const isPressed = !isActiveTray && this.pressedQueueSlot === slot.index;
      const canTap =
        !isActiveTray &&
        puppy !== null &&
        hasOpenActive &&
        this.engine.state === 'PLAYING';

      const pad = isPressed ? 2 : 0;
      const sx = slot.x + pad;
      const sy = slot.y + pad;
      const sw = slot.width - pad * 2;
      const sh = slot.height - pad * 2;

      // Slot background well
      ctx.fillStyle = puppy
        ? isActiveTray
          ? 'rgba(15, 12, 41, 0.65)'
          : canTap
            ? isHovered
              ? 'rgba(255, 255, 255, 0.2)'
              : 'rgba(255, 255, 255, 0.11)'
            : 'rgba(15, 12, 41, 0.42)'
        : 'rgba(15, 12, 41, 0.35)';
      drawRoundedRectPath(ctx, sx, sy, sw, sh, 12);
      ctx.fill();

      // Slot border
      if (isActiveTray && puppy && puppy.status === 'STUCK') {
        const danger = 0.55 + 0.45 * Math.sin(timeMs / 95);
        ctx.strokeStyle =
          stalemateRatio > 0
            ? `rgba(248, 113, 113, ${danger.toFixed(2)})`
            : 'rgba(251, 191, 36, 0.72)';
        ctx.lineWidth = stalemateRatio > 0 ? 2.6 : 1.8;
      } else if (canTap) {
        ctx.strokeStyle = isHovered
          ? 'rgba(253, 224, 71, 0.9)'
          : 'rgba(255, 255, 255, 0.26)';
        ctx.lineWidth = isHovered ? 2.2 : 1.4;
      } else {
        ctx.strokeStyle = 'rgba(165, 180, 252, 0.16)';
        ctx.lineWidth = 1.2;
      }
      drawRoundedRectPath(ctx, sx, sy, sw, sh, 12);
      ctx.stroke();

      // Empty slot subtle paw dot
      if (!puppy) {
        ctx.fillStyle = 'rgba(165, 180, 252, 0.16)';
        ctx.beginPath();
        ctx.arc(slot.centerX, slot.centerY + 4, 6, 0, Math.PI * 2);
        ctx.arc(slot.centerX - 6, slot.centerY - 4, 2.8, 0, Math.PI * 2);
        ctx.arc(slot.centerX, slot.centerY - 6, 2.8, 0, Math.PI * 2);
        ctx.arc(slot.centerX + 6, slot.centerY - 4, 2.8, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }

      const color = this.engine.getColor(puppy.colorId);
      ctx.save();
      if (!isActiveTray && !hasOpenActive) {
        ctx.globalAlpha = 0.72;
      }
      drawCartoonPuppy(
        ctx,
        slot,
        puppy,
        color,
        timeMs,
        !isActiveTray,
        isActiveTray ? stalemateRatio : 0,
      );
      ctx.restore();
    }
  }

  private renderOrbitTrack(
    ctx: CanvasRenderingContext2D,
    stalemateRatio: number,
    timeMs: number,
  ): void {
    const { orbitLeft, orbitTop, orbitRight, orbitBottom, orbitCornerRadius } =
      this.layout;
    const x = orbitLeft;
    const y = orbitTop;
    const w = orbitRight - orbitLeft;
    const h = orbitBottom - orbitTop;

    ctx.save();
    drawRoundedRectPath(ctx, x, y, w, h, orbitCornerRadius);
    ctx.strokeStyle =
      stalemateRatio > 0
        ? `rgba(248, 113, 113, ${(0.35 + Math.sin(timeMs / 95) * 0.28).toFixed(2)})`
        : 'rgba(165, 180, 252, 0.22)';
    ctx.lineWidth = stalemateRatio > 0 ? 2.5 : 1.5;
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -(timeMs / 80);
    ctx.stroke();
    ctx.restore();
  }

  private renderActiveStatusBar(
    ctx: CanvasRenderingContext2D,
    stalemateRatio: number,
    timeMs: number,
  ): void {
    const x = this.layout.columnX + 10;
    const w = this.layout.columnWidth - 20;
    const y = this.layout.activeTrayY;
    const h = this.layout.activeTrayHeight;
    const activeCount = this.engine.activeSlots.filter(Boolean).length;

    ctx.save();
    ctx.fillStyle = 'rgba(30, 27, 75, 0.85)';
    drawRoundedRectPath(ctx, x, y, w, h, h / 2);
    ctx.fill();

    ctx.strokeStyle =
      stalemateRatio > 0
        ? `rgba(251, 146, 60, ${(0.55 + Math.sin(timeMs / 90) * 0.4).toFixed(2)})`
        : 'rgba(165, 180, 252, 0.26)';
    ctx.lineWidth = stalemateRatio > 0 ? 2 : 1.1;
    drawRoundedRectPath(ctx, x, y, w, h, h / 2);
    ctx.stroke();

    const label =
      stalemateRatio > 0
        ? 'NO MATCHING PIXELS — STUCK!'
        : `FLOATING ${activeCount}/${ACTIVE_SLOT_COUNT}`;
    ctx.fillStyle = stalemateRatio > 0 ? '#fdba74' : 'rgba(199, 210, 254, 0.9)';
    ctx.font = '800 9.5px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 12, y + h / 2 + 0.5);

    // 6 compact slot status pips on the right
    const pipR = 5.5;
    const pipGap = 15;
    const rightStart = x + w - 14 - (ACTIVE_SLOT_COUNT - 1) * pipGap;
    for (let i = 0; i < ACTIVE_SLOT_COUNT; i++) {
      const px = rightStart + i * pipGap;
      const py = y + h / 2;
      const puppy = this.engine.activeSlots[i];
      ctx.beginPath();
      ctx.arc(px, py, pipR, 0, Math.PI * 2);
      if (puppy) {
        const col = this.engine.getColor(puppy.colorId);
        ctx.fillStyle = col.hex;
        ctx.fill();
        ctx.strokeStyle =
          puppy.status === 'STUCK' ? '#fda4af' : 'rgba(255, 255, 255, 0.78)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(15, 12, 41, 0.55)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(165, 180, 252, 0.28)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  private renderFloatingPuppies(
    ctx: CanvasRenderingContext2D,
    stalemateRatio: number,
    timeMs: number,
  ): void {
    for (let i = 0; i < ACTIVE_SLOT_COUNT; i++) {
      const puppy = this.engine.activeSlots[i];
      if (!puppy) {
        continue;
      }

      const slot = orbitPosToSlotRect(this.layout, puppy.orbitPos, i);
      const color = this.engine.getColor(puppy.colorId);

      // Soft floating aura ring behind each orbiting puppy
      ctx.save();
      const auraR = slot.width * 0.44;
      ctx.beginPath();
      ctx.arc(slot.centerX, slot.centerY, auraR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 12, 41, 0.58)';
      ctx.fill();
      if (puppy.status === 'STUCK') {
        const pulse = 0.5 + 0.5 * Math.sin(timeMs / 95);
        ctx.strokeStyle =
          stalemateRatio > 0
            ? `rgba(248, 113, 113, ${(0.5 + pulse * 0.5).toFixed(2)})`
            : 'rgba(251, 191, 36, 0.75)';
        ctx.lineWidth = stalemateRatio > 0 ? 2.4 : 1.7;
      } else if (puppy.status === 'EATING') {
        ctx.strokeStyle = color.lightHex;
        ctx.lineWidth = 2;
      } else {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.lineWidth = 1.3;
      }
      ctx.stroke();
      ctx.restore();

      drawCartoonPuppy(ctx, slot, puppy, color, timeMs, false, stalemateRatio);
    }
  }

  private renderTongues(ctx: CanvasRenderingContext2D): void {
    const segments = 22;

    for (const tongue of this.engine.tongues) {
      const activePuppy = this.engine.activeSlots[tongue.activeSlotIndex];
      const slot =
        activePuppy && activePuppy.id === tongue.puppyId
          ? orbitPosToSlotRect(
              this.layout,
              activePuppy.orbitPos,
              tongue.activeSlotIndex,
            )
          : this.layout.activeSlots[tongue.activeSlotIndex];
      if (!slot) {
        continue;
      }

      const target = gridCellToCanvasPoint(
        this.layout,
        tongue.targetRow,
        tongue.targetCol,
      );
      const curve = computeTongueCurve(
        slot,
        target,
        this.layout,
        tongue.straightEdge,
      );

      // Ease out on extension (0..0.48), snappy elastic pull on retraction (0.48..1)
      let tipT: number;
      if (tongue.progress < 0.48) {
        const u = tongue.progress / 0.48;
        tipT = 1 - (1 - u) * (1 - u);
      } else {
        const u = (tongue.progress - 0.48) / 0.52;
        tipT = Math.max(0, 1 - u * u);
      }

      const steps = Math.max(2, Math.ceil(segments * tipT));
      const baseWidth = Math.max(6, Math.min(11, slot.width * 0.145));

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Dark cartoon outline
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const pt = evaluateQuadBezier(curve, (s / steps) * tipT);
        if (s === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = baseWidth + 3.2;
      ctx.stroke();

      // Main stretchy pink tongue body
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = baseWidth;
      ctx.stroke();

      // Glossy center highlight stripe
      ctx.strokeStyle = '#fecdd3';
      ctx.lineWidth = Math.max(2, baseWidth * 0.36);
      ctx.stroke();

      // Rounded tongue tip bulb
      const tip = evaluateQuadBezier(curve, tipT);
      ctx.fillStyle = '#f43f5e';
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, baseWidth * 0.58, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Draw detached pixel block latched to tongue tip while yanking back to puppy mouth
      if (tongue.blockDetached) {
        const color = this.engine.getColor(tongue.colorId);
        const shrink = 0.65 + 0.55 * tipT;
        const size = Math.max(6, this.layout.cellSize * 1.45 * shrink);
        ctx.fillStyle = color.hex;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.4;
        ctx.fillRect(tip.x - size / 2, tip.y - size / 2, size, size);
        ctx.strokeRect(tip.x - size / 2, tip.y - size / 2, size, size);
      }

      ctx.restore();
    }
  }

  private renderParticles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.engine.particles) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.kind === 'star') {
        drawStar(
          ctx,
          p.x,
          p.y,
          p.size * (0.6 + alpha * 0.5),
          p.color,
          p.rotation,
        );
      } else if (p.kind === 'heart') {
        drawHeart(ctx, p.x, p.y, p.size * (0.7 + alpha * 0.4), p.color);
      } else {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      }
      ctx.restore();
    }
  }

  render(timeMs: number): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.cssWidth, this.cssHeight);

    this.renderBackground(ctx, this.cssWidth, this.cssHeight);

    const stalemateRatio = Math.max(
      0,
      Math.min(1, this.engine.stalemateTimerMs / STALEMATE_GRACE_MS),
    );

    this.renderOrbitTrack(ctx, stalemateRatio, timeMs);
    this.renderGrid(ctx, timeMs);
    this.renderActiveStatusBar(ctx, stalemateRatio, timeMs);

    const queueLabel =
      this.engine.deck.length > 0
        ? `TAP TO DEPLOY (1–6) · ${this.engine.deck.length} LEFT IN DECK`
        : this.engine.queueSlots.some(Boolean)
          ? 'FINAL PUPPIES — TAP TO DEPLOY'
          : 'DECK EMPTY';

    this.renderSlotTray(
      ctx,
      this.layout.queueTrayY,
      this.layout.queueTrayHeight,
      queueLabel,
      this.layout.queueSlots,
      false,
      0,
      timeMs,
    );

    // Draw tongues from each floating perimeter puppy's mouth, then particles on top
    this.renderTongues(ctx);
    this.renderFloatingPuppies(ctx, stalemateRatio, timeMs);
    this.renderParticles(ctx);
  }
}

export type { Particle };
