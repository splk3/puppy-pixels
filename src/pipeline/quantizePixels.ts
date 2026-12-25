import { computeInitialExposure } from '../engine/perimeter';
import {
  MIN_COLOR_CLUSTER_PIXELS,
  type GridCell,
  type PaletteColor,
} from '../types';
import { buildPaletteColor, colorDistanceSq } from './colorUtils';

export interface RawRgb {
  r: number;
  g: number;
  b: number;
}

export interface QuantizedGridResult {
  grid: GridCell[][];
  palette: PaletteColor[];
  totalActivePixels: number;
}

/**
 * Pure quantization pipeline operating directly on an RGBA Uint8ClampedArray.
 * 1. Treats pixels with alpha < 128 as transparent/empty.
 * 2. Maps each opaque pixel to its nearest rawPalette color using Euclidean RGB distance.
 * 3. Iteratively merges any tiny color cluster (< minClusterPixels) into its nearest
 *    remaining palette neighbor (while > 1 color exists).
 * 4. Compacts colorIds to contiguous 0..(k-1) and computes initial 360° exposure.
 */
export function quantizeRgbaBufferToGrid(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  rawPalette: RawRgb[],
  minClusterPixels = MIN_COLOR_CLUSTER_PIXELS,
): QuantizedGridResult {
  if (rawPalette.length === 0) {
    throw new Error('Cannot quantize image with an empty palette.');
  }

  const workingPalette = rawPalette.map((c, idx) => ({
    id: idx,
    r: c.r,
    g: c.g,
    b: c.b,
    active: true,
    count: 0,
  }));

  const grid: GridCell[][] = [];
  let totalActivePixels = 0;

  for (let row = 0; row < height; row++) {
    const gridRow: GridCell[] = [];
    for (let col = 0; col < width; col++) {
      const offset = (row * width + col) * 4;
      const a = rgba[offset + 3];

      if (a < 128) {
        gridRow.push({
          row,
          col,
          colorId: null,
          active: false,
          exposed: false,
          reservedBy: null,
        });
        continue;
      }

      const r = rgba[offset];
      const g = rgba[offset + 1];
      const b = rgba[offset + 2];

      let bestIdx = 0;
      let bestDist = Infinity;
      for (let p = 0; p < workingPalette.length; p++) {
        const pal = workingPalette[p];
        const dist = colorDistanceSq(r, g, b, pal.r, pal.g, pal.b);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = p;
        }
      }

      workingPalette[bestIdx].count++;
      totalActivePixels++;
      gridRow.push({
        row,
        col,
        colorId: bestIdx,
        active: true,
        exposed: false,
        reservedBy: null,
      });
    }
    grid.push(gridRow);
  }

  // Drop completely unused palette slots first
  for (const pal of workingPalette) {
    if (pal.count === 0) {
      pal.active = false;
    }
  }

  // Iteratively merge the smallest color cluster with < minClusterPixels into its nearest neighbor
  while (true) {
    const activeEntries = workingPalette.filter((p) => p.active);
    if (activeEntries.length <= 1) {
      break;
    }

    let smallest = activeEntries[0];
    for (let i = 1; i < activeEntries.length; i++) {
      if (activeEntries[i].count < smallest.count) {
        smallest = activeEntries[i];
      }
    }

    if (smallest.count >= minClusterPixels) {
      break;
    }

    let nearest =
      activeEntries[0].id === smallest.id ? activeEntries[1] : activeEntries[0];
    let bestDist = Infinity;
    for (const candidate of activeEntries) {
      if (candidate.id === smallest.id) {
        continue;
      }
      const d = colorDistanceSq(
        smallest.r,
        smallest.g,
        smallest.b,
        candidate.r,
        candidate.g,
        candidate.b,
      );
      if (d < bestDist) {
        bestDist = d;
        nearest = candidate;
      }
    }

    for (let row = 0; row < height; row++) {
      const gridRow = grid[row];
      for (let col = 0; col < width; col++) {
        const cell = gridRow[col];
        if (cell.active && cell.colorId === smallest.id) {
          cell.colorId = nearest.id;
        }
      }
    }

    nearest.count += smallest.count;
    smallest.count = 0;
    smallest.active = false;
  }

  // Compact active palette entries to contiguous 0..(k-1) sorted by descending pixel count
  const compacted = workingPalette
    .filter((p) => p.active && p.count > 0)
    .sort((a, b) => b.count - a.count);

  const remap = new Map<number, number>();
  const palette: PaletteColor[] = compacted.map((entry, newId) => {
    remap.set(entry.id, newId);
    return buildPaletteColor(newId, entry.r, entry.g, entry.b, entry.count);
  });

  for (let row = 0; row < height; row++) {
    const gridRow = grid[row];
    for (let col = 0; col < width; col++) {
      const cell = gridRow[col];
      if (cell.active && cell.colorId !== null) {
        cell.colorId = remap.get(cell.colorId) ?? 0;
      }
    }
  }

  computeInitialExposure(grid);

  return {
    grid,
    palette,
    totalActivePixels,
  };
}
