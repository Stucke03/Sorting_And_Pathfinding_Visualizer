import {
  CellType,
  GRID_COLS,
  GRID_ROWS,
  GridBoard,
  GridPos,
} from '../types/visualizer';

export type GridPresetId = 'recursiveMaze' | 'weightedFrontier' | 'randomWalls';

function toOddCoord(val: number, min: number, max: number): number {
  const clamped = Math.max(min, Math.min(max, val));
  if (clamped % 2 !== 0) return clamped;
  return clamped + 1 <= max ? clamped + 1 : Math.max(min, clamped - 1);
}

export function getDefaultEndpoints(
  rows = GRID_ROWS,
  cols = GRID_COLS
): { start: GridPos; goal: GridPos } {
  const midRow = toOddCoord(Math.floor(rows / 2), 1, rows - 2);
  const startCol = toOddCoord(Math.floor(cols * 0.16), 1, cols - 2);
  const goalCol = toOddCoord(Math.floor(cols * 0.84), 1, cols - 2);
  return {
    start: { row: midRow, col: startCol },
    goal: { row: midRow, col: goalCol },
  };
}

export const DEFAULT_START: GridPos = getDefaultEndpoints(GRID_ROWS, GRID_COLS).start;
export const DEFAULT_GOAL: GridPos = getDefaultEndpoints(GRID_ROWS, GRID_COLS).goal;

export function createEmptyBoard(
  rows = GRID_ROWS,
  cols = GRID_COLS,
  start?: GridPos,
  goal?: GridPos
): GridBoard {
  const defaults = getDefaultEndpoints(rows, cols);
  const cells: CellType[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 'empty')
  );
  return {
    rows,
    cols,
    cells,
    start: start ? { ...start } : defaults.start,
    goal: goal ? { ...goal } : defaults.goal,
  };
}

function randomEvenInRange(min: number, max: number): number {
  const candidates: number[] = [];
  for (let v = min; v <= max; v++) {
    if (v % 2 === 0) candidates.push(v);
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function randomOddInRange(min: number, max: number): number {
  const candidates: number[] = [];
  for (let v = min; v <= max; v++) {
    if (v % 2 !== 0) candidates.push(v);
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function generateRecursiveDivisionMaze(
  rows = GRID_ROWS,
  cols = GRID_COLS,
  start?: GridPos,
  goal?: GridPos
): GridBoard {
  const board = createEmptyBoard(rows, cols, start, goal);
  const { cells } = board;

  for (let r = 0; r < rows; r++) {
    cells[r][0] = 'wall';
    cells[r][cols - 1] = 'wall';
  }
  for (let c = 0; c < cols; c++) {
    cells[0][c] = 'wall';
    cells[rows - 1][c] = 'wall';
  }

  function divide(rMin: number, rMax: number, cMin: number, cMax: number): void {
    const height = rMax - rMin;
    const width = cMax - cMin;
    if (height < 2 || width < 2) return;

    const horizontal =
      height > width ? true : width > height ? false : Math.random() < 0.5;

    if (horizontal) {
      const wallRow = randomEvenInRange(rMin + 1, rMax - 1);
      const passageCol = randomOddInRange(cMin, cMax);

      for (let c = cMin; c <= cMax; c++) {
        if (c !== passageCol) {
          cells[wallRow][c] = 'wall';
        }
      }

      divide(rMin, wallRow - 1, cMin, cMax);
      divide(wallRow + 1, rMax, cMin, cMax);
    } else {
      const wallCol = randomEvenInRange(cMin + 1, cMax - 1);
      const passageRow = randomOddInRange(rMin, rMax);

      for (let r = rMin; r <= rMax; r++) {
        if (r !== passageRow) {
          cells[r][wallCol] = 'wall';
        }
      }

      divide(rMin, rMax, cMin, wallCol - 1);
      divide(rMin, rMax, wallCol + 1, cMax);
    }
  }

  divide(1, rows - 2, 1, cols - 2);

  cells[board.start.row][board.start.col] = 'empty';
  cells[board.goal.row][board.goal.col] = 'empty';
  return board;
}

export function generateRandomWalls(
  rows = GRID_ROWS,
  cols = GRID_COLS,
  start?: GridPos,
  goal?: GridPos
): GridBoard {
  const board = createEmptyBoard(rows, cols, start, goal);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (Math.random() < 0.28) {
        board.cells[r][c] = 'wall';
      }
    }
  }
  board.cells[board.start.row][board.start.col] = 'empty';
  board.cells[board.goal.row][board.goal.col] = 'empty';
  return board;
}

export function generateWeightedScatter(
  rows = GRID_ROWS,
  cols = GRID_COLS,
  start?: GridPos,
  goal?: GridPos
): GridBoard {
  const board = createEmptyBoard(rows, cols, start, goal);
  const bandStart = Math.floor(cols * 0.3);
  const bandEnd = Math.floor(cols * 0.7);
  const rowMargin = rows >= 11 ? 2 : 1;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const inCenterBand = c >= bandStart && c <= bandEnd;
      const roll = Math.random();
      if (inCenterBand) {
        if (roll < 0.45 && r >= rowMargin && r <= rows - 1 - rowMargin) {
          board.cells[r][c] = 'weight';
        } else if (roll < 0.54) {
          board.cells[r][c] = 'wall';
        }
      } else if (roll < 0.1) {
        board.cells[r][c] = 'wall';
      } else if (roll < 0.18) {
        board.cells[r][c] = 'weight';
      }
    }
  }
  board.cells[board.start.row][board.start.col] = 'empty';
  board.cells[board.goal.row][board.goal.col] = 'empty';
  return board;
}

export function generateGridPreset(
  preset: GridPresetId,
  rows = GRID_ROWS,
  cols = GRID_COLS,
  start?: GridPos,
  goal?: GridPos
): GridBoard {
  switch (preset) {
    case 'recursiveMaze':
      return generateRecursiveDivisionMaze(rows, cols, start, goal);
    case 'weightedFrontier':
      return generateWeightedScatter(rows, cols, start, goal);
    case 'randomWalls':
      return generateRandomWalls(rows, cols, start, goal);
  }
}
