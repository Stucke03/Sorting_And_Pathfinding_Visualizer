import { EMPTY_COST, GridBoard, GridPos, PathStep, WEIGHT_COST } from '../../types/visualizer';

// Cardinal directions: Up, Right, Down, Left
export const CARDINAL_DIRS: readonly [number, number][] = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

export function toIndex(row: number, col: number, cols: number): number {
  return row * cols + col;
}

export function toPos(idx: number, cols: number): GridPos {
  return {
    row: Math.floor(idx / cols),
    col: idx % cols,
  };
}

export function getCellCost(board: GridBoard, row: number, col: number): number {
  if (
    (row === board.start.row && col === board.start.col) ||
    (row === board.goal.row && col === board.goal.col)
  ) {
    return EMPTY_COST;
  }
  return board.cells[row][col] === 'weight' ? WEIGHT_COST : EMPTY_COST;
}

export function emitReconstructedPath(
  board: GridBoard,
  parent: Int32Array,
  startIdx: number,
  goalIdx: number,
  steps: PathStep[]
): { pathLength: number; totalCost: number } {
  const reversedIndices: number[] = [];
  let curr = goalIdx;
  while (curr !== -1) {
    reversedIndices.push(curr);
    if (curr === startIdx) break;
    curr = parent[curr];
  }
  reversedIndices.reverse();

  let costSoFar = 0;
  for (let i = 0; i < reversedIndices.length; i++) {
    const idx = reversedIndices[i];
    const pos = toPos(idx, board.cols);
    if (i > 0) {
      costSoFar += getCellCost(board, pos.row, pos.col);
    }
    steps.push({
      type: 'path',
      pos,
      costSoFar,
    });
  }

  return {
    pathLength: Math.max(0, reversedIndices.length - 1),
    totalCost: costSoFar,
  };
}
