import { GRID_SIZE, type GridCell } from '../types';

const CARDINAL_DIRS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export function isInBounds(
  row: number,
  col: number,
  height = GRID_SIZE,
  width = GRID_SIZE,
): boolean {
  return row >= 0 && row < height && col >= 0 && col < width;
}

/**
 * 360-degree outer perimeter exposure rule:
 * An active pixel is exposed if at least one of its 4 cardinal neighbors
 * is empty/eaten OR lies outside the grid boundary.
 */
export function isCellExposed(
  grid: GridCell[][],
  row: number,
  col: number,
): boolean {
  const height = grid.length;
  const width = height > 0 ? grid[0].length : 0;
  if (!isInBounds(row, col, height, width)) {
    return false;
  }
  const cell = grid[row][col];
  if (!cell.active) {
    return false;
  }
  for (const [dr, dc] of CARDINAL_DIRS) {
    const nr = row + dr;
    const nc = col + dc;
    if (!isInBounds(nr, nc, height, width) || !grid[nr][nc].active) {
      return true;
    }
  }
  return false;
}

export function countExposedSides(
  grid: GridCell[][],
  row: number,
  col: number,
): number {
  const height = grid.length;
  const width = height > 0 ? grid[0].length : 0;
  if (!isInBounds(row, col, height, width) || !grid[row][col].active) {
    return 0;
  }
  let sides = 0;
  for (const [dr, dc] of CARDINAL_DIRS) {
    const nr = row + dr;
    const nc = col + dc;
    if (!isInBounds(nr, nc, height, width) || !grid[nr][nc].active) {
      sides++;
    }
  }
  return sides;
}

/**
 * Computes exposure across the entire 48x48 grid and returns the set of
 * colorIds that currently have at least one exposed perimeter pixel.
 */
export function computeInitialExposure(grid: GridCell[][]): Set<number> {
  const exposedColors = new Set<number>();
  for (let row = 0; row < grid.length; row++) {
    const gridRow = grid[row];
    for (let col = 0; col < gridRow.length; col++) {
      const cell = gridRow[col];
      const exposed = isCellExposed(grid, row, col);
      cell.exposed = exposed;
      if (exposed && cell.colorId !== null) {
        exposedColors.add(cell.colorId);
      }
    }
  }
  return exposedColors;
}

/**
 * Clears an eaten cell and immediately reveals its active cardinal neighbors
 * so inner layers peel away naturally from all 4 sides.
 */
export function updateExposureAfterEat(
  grid: GridCell[][],
  row: number,
  col: number,
): void {
  const height = grid.length;
  const width = height > 0 ? grid[0].length : 0;
  if (!isInBounds(row, col, height, width)) {
    return;
  }
  const eaten = grid[row][col];
  eaten.active = false;
  eaten.colorId = null;
  eaten.exposed = false;
  eaten.reservedBy = null;

  for (const [dr, dc] of CARDINAL_DIRS) {
    const nr = row + dr;
    const nc = col + dc;
    if (isInBounds(nr, nc, height, width) && grid[nr][nc].active) {
      grid[nr][nc].exposed = true;
    }
  }
}

/**
 * Selects the best currently exposed, unreserved perimeter pixel matching colorId.
 * Prefers cells with more exposed cardinal sides (corners/outer rim peel cleanly),
 * breaking ties by closest distance to the puppy's anchor column on the bottom edge
 * (with subtle radial outer-edge bias so peeling wraps organically around 360°).
 */
export function findBestExposedTarget(
  grid: GridCell[][],
  colorId: number,
  anchorCol: number,
): { row: number; col: number } | null {
  let bestRow = -1;
  let bestCol = -1;
  let bestScore = -Infinity;

  const anchorRow = GRID_SIZE - 1;
  const maxDistSq = GRID_SIZE * GRID_SIZE * 2;

  for (let row = 0; row < grid.length; row++) {
    const gridRow = grid[row];
    for (let col = 0; col < gridRow.length; col++) {
      const cell = gridRow[col];
      if (
        !cell.active ||
        !cell.exposed ||
        cell.colorId !== colorId ||
        cell.reservedBy !== null
      ) {
        continue;
      }

      const sides = countExposedSides(grid, row, col);
      const dr = row - anchorRow;
      const dc = col - anchorCol;
      const distSq = dr * dr + dc * dc;
      const closeness = 1 - distSq / maxDistSq;

      // Strongly favor corner/outer-rim cells first, then closest to the active puppy
      const score = sides * 2.2 + closeness;

      if (score > bestScore) {
        bestScore = score;
        bestRow = row;
        bestCol = col;
      }
    }
  }

  return bestRow === -1 ? null : { row: bestRow, col: bestCol };
}

export function cloneGrid(grid: GridCell[][]): GridCell[][] {
  return grid.map((row) =>
    row.map((cell) => ({
      row: cell.row,
      col: cell.col,
      colorId: cell.colorId,
      active: cell.active,
      exposed: cell.exposed,
      reservedBy: null,
    })),
  );
}
