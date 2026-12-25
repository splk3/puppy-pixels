import { GRID_SIZE } from '../types';
import type { RawRgb } from './quantizePixels';

export interface StarterPixelArt {
  width: number;
  height: number;
  palette: readonly RawRgb[];
  rgba: Uint8ClampedArray;
}

export const rgb = (r: number, g: number, b: number): RawRgb => ({ r, g, b });

/**
 * Pure, DOM-free 48×48 indexed pixel canvas for crisp handcrafted starter art.
 * Values are palette indices 0..5, or -1 for transparent.
 */
export class PixelCanvas {
  readonly width: number;
  readonly height: number;
  readonly data: Int8Array;

  constructor(width = GRID_SIZE, height = GRID_SIZE) {
    this.width = width;
    this.height = height;
    this.data = new Int8Array(width * height).fill(-1);
  }

  fill(color: number): void {
    this.data.fill(color);
  }

  set(x: number, y: number, color: number): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) {
      return;
    }
    this.data[iy * this.width + ix] = color;
  }

  get(x: number, y: number): number {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
      return -1;
    }
    return this.data[y * this.width + x];
  }

  rect(x: number, y: number, w: number, h: number, color: number): void {
    const x0 = Math.max(0, Math.floor(x));
    const y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(this.width, Math.ceil(x + w));
    const y1 = Math.min(this.height, Math.ceil(y + h));
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        this.data[py * this.width + px] = color;
      }
    }
  }

  roundRect(x: number, y: number, w: number, h: number, r: number, color: number): void {
    const x0 = x;
    const y0 = y;
    const x1 = x + w - 1;
    const y1 = y + h - 1;
    const rad = Math.min(r, w / 2, h / 2);
    for (let py = Math.floor(y0); py <= Math.ceil(y1); py++) {
      for (let px = Math.floor(x0); px <= Math.ceil(x1); px++) {
        const cx = Math.max(x0 + rad, Math.min(x1 - rad, px));
        const cy = Math.max(y0 + rad, Math.min(y1 - rad, py));
        const dx = px - cx;
        const dy = py - cy;
        if (dx * dx + dy * dy <= rad * rad + 0.25) {
          this.set(px, py, color);
        }
      }
    }
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, color: number): void {
    const x0 = Math.floor(cx - rx - 1);
    const x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1);
    const y1 = Math.ceil(cy + ry + 1);
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const nx = (px - cx) / rx;
        const ny = (py - cy) / ry;
        if (nx * nx + ny * ny <= 1.0) {
          this.set(px, py, color);
        }
      }
    }
  }

  rotEllipse(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    angleRad: number,
    color: number,
  ): void {
    const maxR = Math.max(rx, ry) + 2;
    const cos = Math.cos(-angleRad);
    const sin = Math.sin(-angleRad);
    for (let py = Math.floor(cy - maxR); py <= Math.ceil(cy + maxR); py++) {
      for (let px = Math.floor(cx - maxR); px <= Math.ceil(cx + maxR); px++) {
        const dx = px - cx;
        const dy = py - cy;
        const u = (dx * cos - dy * sin) / rx;
        const v = (dx * sin + dy * cos) / ry;
        if (u * u + v * v <= 1.0) {
          this.set(px, py, color);
        }
      }
    }
  }

  circle(cx: number, cy: number, r: number, color: number): void {
    this.ellipse(cx, cy, r, r, color);
  }

  ring(cx: number, cy: number, rOuter: number, rInner: number, color: number): void {
    const x0 = Math.floor(cx - rOuter - 1);
    const x1 = Math.ceil(cx + rOuter + 1);
    const y0 = Math.floor(cy - rOuter - 1);
    const y1 = Math.ceil(cy + rOuter + 1);
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const d2 = (px - cx) * (px - cx) + (py - cy) * (py - cy);
        if (d2 <= rOuter * rOuter && d2 >= rInner * rInner) {
          this.set(px, py, color);
        }
      }
    }
  }

  poly(points: ReadonlyArray<readonly [number, number]>, color: number): void {
    let minY = this.height;
    let maxY = 0;
    let minX = this.width;
    let maxX = 0;
    for (const [x, y] of points) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const yStart = Math.max(0, Math.floor(minY));
    const yEnd = Math.min(this.height - 1, Math.ceil(maxY));
    const xStart = Math.max(0, Math.floor(minX));
    const xEnd = Math.min(this.width - 1, Math.ceil(maxX));

    for (let py = yStart; py <= yEnd; py++) {
      for (let px = xStart; px <= xEnd; px++) {
        let inside = false;
        for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
          const [xi, yi] = points[i];
          const [xj, yj] = points[j];
          const intersects =
            yi > py !== yj > py &&
            px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
          if (intersects) inside = !inside;
        }
        if (inside) {
          this.set(px, py, color);
        }
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, color: number, thickness = 1): void {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    const r = (thickness - 1) / 2;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      if (thickness <= 1) {
        this.set(px, py, color);
      } else {
        this.circle(px, py, r + 0.15, color);
      }
    }
  }

  arc(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    startRad: number,
    endRad: number,
    color: number,
    thickness = 1,
  ): void {
    const steps = Math.max(24, Math.ceil(Math.max(rx, ry) * Math.abs(endRad - startRad) * 2.5));
    const r = (thickness - 1) / 2;
    for (let i = 0; i <= steps; i++) {
      const a = startRad + ((endRad - startRad) * i) / steps;
      const px = cx + Math.cos(a) * rx;
      const py = cy + Math.sin(a) * ry;
      if (thickness <= 1) {
        this.set(px, py, color);
      } else {
        this.circle(px, py, r + 0.15, color);
      }
    }
  }

  stamp(
    ox: number,
    oy: number,
    rows: readonly string[],
    legend: Readonly<Record<string, number>>,
  ): void {
    for (let ry = 0; ry < rows.length; ry++) {
      const row = rows[ry];
      for (let rx = 0; rx < row.length; rx++) {
        const ch = row[rx];
        const color = legend[ch];
        if (color !== undefined) {
          this.set(ox + rx, oy + ry, color);
        }
      }
    }
  }

  /**
   * Adds a crisp 1px cardinal outline around all currently filled pixels.
   */
  addOuterOutline(color: number): void {
    const snapshot = new Int8Array(this.data);
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const idx = y * this.width + x;
        if (snapshot[idx] !== -1) continue;
        const n = y > 0 && snapshot[idx - this.width] !== -1;
        const s = y < this.height - 1 && snapshot[idx + this.width] !== -1;
        const w = x > 0 && snapshot[idx - 1] !== -1;
        const e = x < this.width - 1 && snapshot[idx + 1] !== -1;
        if (n || s || w || e) {
          this.data[idx] = color;
        }
      }
    }
  }

  blit(other: PixelCanvas): void {
    for (let i = 0; i < this.data.length; i++) {
      if (other.data[i] !== -1) {
        this.data[i] = other.data[i];
      }
    }
  }

  toRgba(palette: readonly RawRgb[]): Uint8ClampedArray {
    const rgba = new Uint8ClampedArray(this.width * this.height * 4);
    for (let i = 0; i < this.data.length; i++) {
      const idx = this.data[i];
      if (idx < 0 || idx >= palette.length) continue;
      const c = palette[idx];
      const o = i * 4;
      rgba[o] = c.r;
      rgba[o + 1] = c.g;
      rgba[o + 2] = c.b;
      rgba[o + 3] = 255;
    }
    return rgba;
  }
}

// Reusable crisp pixel stamps
export const SPARKLE_LG = [
  '..#..',
  '..#..',
  '#####',
  '..#..',
  '..#..',
];

export const SPARKLE_SM = [
  '.#.',
  '###',
  '.#.',
];

export const STAR_X = [
  '#.#',
  '.#.',
  '#.#',
];

export const HEART_SM = [
  '.#.#.',
  '#####',
  '#####',
  '.###.',
  '..#..',
];

export const CLOUD_SM = [
  '..###..##..',
  '.#########.',
  '###########',
  '.#########.',
];

export const EYE_5X5 = [
  '.###.',
  '#W##.',
  '#####',
  '###W#',
  '.###.',
];

export const PAW_SM = [
  '.#.#.',
  '#...#',
  '.###.',
  '.###.',
];

export const BONE_SM = [
  '.#...#.',
  '#######',
  '.#...#.',
];

export const MUSIC_NOTE = [
  '..###',
  '..#.#',
  '..#.#',
  '.##.#',
  '.##.#',
  '###..',
];

export const SHURIKEN = [
  '..#..',
  '.###.',
  '##.##',
  '.###.',
  '..#..',
];

export const DAISY = [
  '.#.#.',
  '#CCC#',
  '.#Y#.',
  '#CCC#',
  '.#.#.',
];

export const SNOWFLAKE_SM = [
  '#.#.#',
  '.###.',
  '#####',
  '.###.',
  '#.#.#',
];

export const LEAF_SM = [
  '..##.',
  '.###.',
  '####.',
  '.#...',
  '#....',
];

export const BUBBLE_SM = [
  '.###.',
  '#W..#',
  '#...#',
  '#...#',
  '.###.',
];

export const ZZZ_SM = [
  '###',
  '..#',
  '.#.',
  '#..',
  '###',
];

/**
 * Draws a crisp festive Santa hat with fluffy white trim and dangling pom-pom
 * onto an existing PixelCanvas layer.
 */
export function drawSantaHat(
  target: PixelCanvas,
  cx: number,
  brimY: number,
  halfWidth: number,
  red: number,
  white: number,
  outline: number,
  flipRight = true,
): void {
  const dir = flipRight ? 1 : -1;
  const hat = new PixelCanvas();

  // Solid drooping red felt cone (built in local flipped coords so it never self-intersects)
  hat.poly(
    [
      [cx - dir * (halfWidth * 0.92), brimY],
      [cx - dir * (halfWidth * 0.2), brimY - 11.5],
      [cx + dir * (halfWidth * 0.65), brimY - 10],
      [cx + dir * (halfWidth * 1.1), brimY - 3],
      [cx + dir * (halfWidth * 0.92), brimY],
    ],
    red,
  );
  // Extra highlight stripe down upper curve
  hat.line(
    cx - dir * halfWidth * 0.55,
    brimY - 2.5,
    cx - dir * halfWidth * 0.08,
    brimY - 9.2,
    white,
  );

  // Fluffy scalloped white fur brim
  for (let i = -3; i <= 3; i++) {
    const bx = cx + (i / 3) * (halfWidth * 0.85);
    const r = i % 2 === 0 ? 2.4 : 2.1;
    hat.circle(bx, brimY, r, white);
  }

  // Cute round white pom-pom hanging off tip
  hat.circle(cx + dir * (halfWidth * 1.15), brimY - 3.2, 2.7, white);
  hat.addOuterOutline(outline);
  target.blit(hat);
}
