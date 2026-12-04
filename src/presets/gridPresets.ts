import {
  CellType,
  GRID_COLS,
  GRID_ROWS,
  GridBoard,
  GridPos,
} from '../types/visualizer';

export type GridPresetId = 'recursiveMaze' | 'weightedFrontier' | 'randomWalls';

export const DEFAULT_START: GridPos = { row: 11, col: 7 };
export const DEFAULT_GOAL: GridPos = { row: 11, col: 39 };

export function createEmptyBoard(
  rows = GRID_ROWS,
  cols = GRID_COLS,
  start: GridPos = { ...DEFAULT_START },
  goal: GridPos = { ...DEFAULT_GOAL }
): GridBoard {
  const cells: CellType[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 'empty')
  );
  return {
    rows,
    cols,
    cells,
    start: { ...start },
    goal: { ...goal },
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
  start: GridPos = { ...DEFAULT_START },
  goal: GridPos = { ...DEFAULT_GOAL }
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
  start: GridPos = { ...DEFAULT_START },
  goal: GridPos = { ...DEFAULT_GOAL }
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
  start: GridPos = { ...DEFAULT_START },
  goal: GridPos = { ...DEFAULT_GOAL }
): GridBoard {
  const board = createEmptyBoard(rows, cols, start, goal);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const inCenterBand = c >= 14 && c <= 32;
      const roll = Math.random();
      if (inCenterBand) {
        if (roll < 0.45 && r >= 2 && r <= rows - 3) {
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
  start: GridPos = { ...DEFAULT_START },
  goal: GridPos = { ...DEFAULT_GOAL }
): GridBoard {
  switch (preset) {
    case 'recursiveMaze':
      return generateRecursiveDivisionMaze(GRID_ROWS, GRID_COLS, start, goal);
    case 'weightedFrontier':
      return generateWeightedScatter(GRID_ROWS, GRID_COLS, start, goal);
    case 'randomWalls':
      return generateRandomWalls(GRID_ROWS, GRID_COLS, start, goal);
  }
}
