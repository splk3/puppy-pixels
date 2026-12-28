import {
  GRID_SIZE,
  type Difficulty,
  type GridCell,
  type GridEdge,
} from '../types';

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
 * Returns the outer grid edges that have a completely unobstructed orthogonal
 * line of sight (no active blocks in between, no diagonals) to (row, col).
 */
export function getClearEdges(
  grid: GridCell[][],
  row: number,
  col: number,
): GridEdge[] {
  const height = grid.length;
  const width = height > 0 ? grid[0].length : 0;
  if (!isInBounds(row, col, height, width) || !grid[row][col].active) {
    return [];
  }

  const edges: GridEdge[] = [];

  let clearTop = true;
  for (let r = 0; r < row; r++) {
    if (grid[r][col].active) {
      clearTop = false;
      break;
    }
  }
  if (clearTop) edges.push('top');

  let clearRight = true;
  for (let c = col + 1; c < width; c++) {
    if (grid[row][c].active) {
      clearRight = false;
      break;
    }
  }
  if (clearRight) edges.push('right');

  let clearBottom = true;
  for (let r = row + 1; r < height; r++) {
    if (grid[r][col].active) {
      clearBottom = false;
      break;
    }
  }
  if (clearBottom) edges.push('bottom');

  let clearLeft = true;
  for (let c = 0; c < col; c++) {
    if (grid[row][c].active) {
      clearLeft = false;
      break;
    }
  }
  if (clearLeft) edges.push('left');

  return edges;
}

/**
 * Exposure rule:
 * - Normal: active pixel is exposed if at least one cardinal neighbor is empty
 *   or out of bounds (360-degree perimeter).
 * - Hard: active pixel is exposed only if at least one cardinal ray reaches an
 *   outer grid edge without passing through another active block.
 */
export function isCellExposed(
  grid: GridCell[][],
  row: number,
  col: number,
  difficulty: Difficulty = 'normal',
): boolean {
  if (difficulty === 'hard') {
    return getClearEdges(grid, row, col).length > 0;
  }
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
 * colorIds that currently have at least one exposed pixel for the difficulty.
 */
export function computeInitialExposure(
  grid: GridCell[][],
  difficulty: Difficulty = 'normal',
): Set<number> {
  const exposedColors = new Set<number>();
  const height = grid.length;
  const width = height > 0 ? grid[0].length : 0;

  if (difficulty === 'hard') {
    for (let row = 0; row < height; row++) {
      const gridRow = grid[row];
      for (let col = 0; col < gridRow.length; col++) {
        gridRow[col].exposed = false;
      }
    }
    for (let row = 0; row < height; row++) {
      const gridRow = grid[row];
      for (let col = 0; col < gridRow.length; col++) {
        const cell = gridRow[col];
        if (cell.active) {
          cell.exposed = true;
          if (cell.colorId !== null) {
            exposedColors.add(cell.colorId);
          }
          break;
        }
      }
      for (let col = gridRow.length - 1; col >= 0; col--) {
        const cell = gridRow[col];
        if (cell.active) {
          cell.exposed = true;
          if (cell.colorId !== null) {
            exposedColors.add(cell.colorId);
          }
          break;
        }
      }
    }
    for (let col = 0; col < width; col++) {
      for (let row = 0; row < height; row++) {
        const cell = grid[row][col];
        if (cell.active) {
          cell.exposed = true;
          if (cell.colorId !== null) {
            exposedColors.add(cell.colorId);
          }
          break;
        }
      }
      for (let row = height - 1; row >= 0; row--) {
        const cell = grid[row][col];
        if (cell.active) {
          cell.exposed = true;
          if (cell.colorId !== null) {
            exposedColors.add(cell.colorId);
          }
          break;
        }
      }
    }
    return exposedColors;
  }

  for (let row = 0; row < height; row++) {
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
 * Clears an eaten cell and immediately reveals newly exposed cells.
 * In Normal mode, active cardinal neighbors become exposed.
 * In Hard mode, the first active cell along each ray in the eaten row/column
 * becomes exposed.
 */
export function updateExposureAfterEat(
  grid: GridCell[][],
  row: number,
  col: number,
  difficulty: Difficulty = 'normal',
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

  if (difficulty === 'hard') {
    const gridRow = grid[row];
    for (let c = 0; c < width; c++) {
      if (gridRow[c].active) {
        gridRow[c].exposed = true;
        break;
      }
    }
    for (let c = width - 1; c >= 0; c--) {
      if (gridRow[c].active) {
        gridRow[c].exposed = true;
        break;
      }
    }
    for (let r = 0; r < height; r++) {
      if (grid[r][col].active) {
        grid[r][col].exposed = true;
        break;
      }
    }
    for (let r = height - 1; r >= 0; r--) {
      if (grid[r][col].active) {
        grid[r][col].exposed = true;
        break;
      }
    }
    return;
  }

  for (const [dr, dc] of CARDINAL_DIRS) {
    const nr = row + dr;
    const nc = col + dc;
    if (isInBounds(nr, nc, height, width) && grid[nr][nc].active) {
      grid[nr][nc].exposed = true;
    }
  }
}

/**
 * Hard mode targeting: picks the best active, exposed, unreserved matching
 * cell along with an unobstructed outer edge ray to shoot straight from.
 */
export function findBestLineOfSightTarget(
  grid: GridCell[][],
  colorId: number,
  currentOrbitPos: number,
  edgeToOrbitPos: (row: number, col: number, edge: GridEdge) => number,
  shortestDelta: (from: number, to: number) => number,
): { row: number; col: number; edge: GridEdge; orbitPos: number } | null {
  const height = grid.length;
  const width = height > 0 ? grid[0].length : 0;

  let bestRow = -1;
  let bestCol = -1;
  let bestEdge: GridEdge = 'top';
  let bestOrbitPos = 0;
  let bestScore = -Infinity;

  for (let row = 0; row < height; row++) {
    const gridRow = grid[row];
    for (let col = 0; col < width; col++) {
      const cell = gridRow[col];
      if (
        !cell.active ||
        !cell.exposed ||
        cell.colorId !== colorId ||
        cell.reservedBy !== null
      ) {
        continue;
      }

      const clearEdges = getClearEdges(grid, row, col);
      if (clearEdges.length === 0) {
        continue;
      }

      for (const edge of clearEdges) {
        const goalOrbit = edgeToOrbitPos(row, col, edge);
        const orbitDist = Math.abs(shortestDelta(currentOrbitPos, goalOrbit));
        const rayDepth =
          edge === 'top'
            ? row
            : edge === 'bottom'
              ? height - 1 - row
              : edge === 'left'
                ? col
                : width - 1 - col;

        const score =
          (0.5 - orbitDist) * 10 +
          (1 - rayDepth / GRID_SIZE) * 0.5 +
          clearEdges.length * 0.25;

        if (score > bestScore) {
          bestScore = score;
          bestRow = row;
          bestCol = col;
          bestEdge = edge;
          bestOrbitPos = goalOrbit;
        }
      }
    }
  }

  return bestRow === -1
    ? null
    : {
        row: bestRow,
        col: bestCol,
        edge: bestEdge,
        orbitPos: bestOrbitPos,
      };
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
