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
 * Prefers cells close to the floating puppy's current (anchorRow, anchorCol)
 * perimeter location while still favoring corner/outer-rim cells for clean peeling.
 */
export function findBestExposedTarget(
  grid: GridCell[][],
  colorId: number,
  anchorCol: number,
  anchorRow = GRID_SIZE - 1,
): { row: number; col: number } | null {
  let bestRow = -1;
  let bestCol = -1;
  let bestScore = -Infinity;

  const maxDist = GRID_SIZE * Math.SQRT2;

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
      const closeness = 1 - Math.sqrt(distSq) / maxDist;

      // Strongly favor nearest exposed pixels around the floating puppy, with gentle corner tie-break
      const score = sides * 0.35 + closeness * 3.0;

      if (score > bestScore) {
        bestScore = score;
        bestRow = row;
        bestCol = col;
      }
    }
  }

  return bestRow === -1 ? null : { row: bestRow, col: bestCol };
}

/**
 * Counts active, exposed, unreserved pixels matching colorId within a square
 * neighborhood around (centerRow, centerCol), excluding the center cell itself.
 */
export function countNearbyExposedMatches(
  grid: GridCell[][],
  colorId: number,
  centerRow: number,
  centerCol: number,
  radius = 4,
): number {
  const height = grid.length;
  const width = height > 0 ? grid[0].length : 0;
  const r0 = Math.max(0, centerRow - radius);
  const r1 = Math.min(height - 1, centerRow + radius);
  const c0 = Math.max(0, centerCol - radius);
  const c1 = Math.min(width - 1, centerCol + radius);

  let count = 0;
  for (let r = r0; r <= r1; r++) {
    const gridRow = grid[r];
    for (let c = c0; c <= c1; c++) {
      if (r === centerRow && c === centerCol) {
        continue;
      }
      const cell = gridRow[c];
      if (
        cell.active &&
        cell.exposed &&
        cell.colorId === colorId &&
        cell.reservedBy === null
      ) {
        count++;
      }
    }
  }
  return count;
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

/**
 * Returns the set of colorIds that currently have at least one active, exposed
 * pixel anywhere on the 360-degree outer perimeter.
 */
export function getExposedColorIds(grid: GridCell[][]): Set<number> {
  const exposed = new Set<number>();
  for (let row = 0; row < grid.length; row++) {
    const gridRow = grid[row];
    for (let col = 0; col < gridRow.length; col++) {
      const cell = gridRow[col];
      if (cell.active && cell.exposed && cell.colorId !== null) {
        exposed.add(cell.colorId);
      }
    }
  }
  return exposed;
}
