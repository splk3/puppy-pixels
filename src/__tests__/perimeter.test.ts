import { describe, expect, it } from 'vitest';
import {
  computeInitialExposure,
  countExposedSides,
  findBestExposedTarget,
  isCellExposed,
  updateExposureAfterEat,
} from '../engine/perimeter';
import { GRID_SIZE, type GridCell } from '../types';

function makeSolidGrid(colorId = 0): GridCell[][] {
  const grid: GridCell[][] = [];
  for (let row = 0; row < GRID_SIZE; row++) {
    const r: GridCell[] = [];
    for (let col = 0; col < GRID_SIZE; col++) {
      r.push({
        row,
        col,
        colorId,
        active: true,
        exposed: false,
        reservedBy: null,
      });
    }
    grid.push(r);
  }
  return grid;
}

describe('360-degree perimeter logic', () => {
  it('exposes only the outer border of a solid 48x48 grid', () => {
    const grid = makeSolidGrid(0);
    const exposedColors = computeInitialExposure(grid);

    expect(exposedColors.has(0)).toBe(true);
    // Corners have 2 exposed sides
    expect(countExposedSides(grid, 0, 0)).toBe(2);
    expect(countExposedSides(grid, 47, 47)).toBe(2);
    // Edges are exposed
    expect(isCellExposed(grid, 0, 24)).toBe(true);
    expect(isCellExposed(grid, 47, 24)).toBe(true);
    expect(isCellExposed(grid, 24, 0)).toBe(true);
    expect(isCellExposed(grid, 24, 47)).toBe(true);
    // Interior is hidden
    expect(isCellExposed(grid, 1, 1)).toBe(false);
    expect(isCellExposed(grid, 24, 24)).toBe(false);

    let exposedCount = 0;
    for (const row of grid) {
      for (const cell of row) {
        if (cell.exposed) exposedCount++;
      }
    }
    expect(exposedCount).toBe(48 * 48 - 46 * 46);
  });

  it('reveals inner cardinal neighbors when a pixel is eaten', () => {
    const grid = makeSolidGrid(0);
    computeInitialExposure(grid);

    expect(grid[1][20].exposed).toBe(false);
    updateExposureAfterEat(grid, 0, 20);
    expect(grid[0][20].active).toBe(false);
    expect(grid[0][20].exposed).toBe(false);
    expect(grid[1][20].exposed).toBe(true);
  });

  it('treats transparent silhouettes as 360-degree exposed openings', () => {
    const grid = makeSolidGrid(1);
    grid[24][24].active = false;
    grid[24][24].colorId = null;
    computeInitialExposure(grid);

    expect(isCellExposed(grid, 23, 24)).toBe(true);
    expect(isCellExposed(grid, 25, 24)).toBe(true);
    expect(isCellExposed(grid, 24, 23)).toBe(true);
    expect(isCellExposed(grid, 24, 25)).toBe(true);
    // Diagonals remain unexposed
    expect(isCellExposed(grid, 23, 23)).toBe(false);
  });

  it('skips reserved pixels and finds targets on top/left/right/bottom edges', () => {
    const grid = makeSolidGrid(0);
    for (const row of grid) {
      for (const cell of row) {
        cell.colorId = 0;
      }
    }
    // Single colorId=2 pixel at the very top edge
    grid[0][10].colorId = 2;
    // Single colorId=3 pixel at the left edge
    grid[20][0].colorId = 3;
    // Single colorId=4 pixel at the right edge
    grid[15][47].colorId = 4;
    computeInitialExposure(grid);

    expect(findBestExposedTarget(grid, 2, 40)).toEqual({ row: 0, col: 10 });
    expect(findBestExposedTarget(grid, 3, 24)).toEqual({ row: 20, col: 0 });
    expect(findBestExposedTarget(grid, 4, 5)).toEqual({ row: 15, col: 47 });

    // Reserving prevents duplicate targeting by another puppy
    grid[0][10].reservedBy = 'pup-1';
    expect(findBestExposedTarget(grid, 2, 40)).toBeNull();
  });
});
