import { GridBoard, PathStep, PathTraceResult } from '../../types/visualizer';
import { MinHeap } from '../structures/MinHeap';
import { CARDINAL_DIRS, emitReconstructedPath, getCellCost, toIndex, toPos } from './helpers';

interface AStarNode {
  idx: number;
  g: number;
  f: number;
  h: number;
  order: number;
}

function manhattan(r1: number, c1: number, r2: number, c2: number): number {
  return Math.abs(r1 - r2) + Math.abs(c1 - c2);
}

export function runAStar(board: GridBoard): PathTraceResult {
  const { rows, cols, start, goal, cells } = board;
  const totalCells = rows * cols;
  const startIdx = toIndex(start.row, start.col, cols);
  const goalIdx = toIndex(goal.row, goal.col, cols);

  const dist = new Float64Array(totalCells).fill(Infinity);
  const closed = new Uint8Array(totalCells);
  const parent = new Int32Array(totalCells).fill(-1);
  const steps: PathStep[] = [];

  const heap = new MinHeap<AStarNode>(
    (a, b) => a.f - b.f || a.h - b.h || a.order - b.order
  );
  let pushOrder = 0;

  const startH = manhattan(start.row, start.col, goal.row, goal.col);
  dist[startIdx] = 0;
  heap.push({ idx: startIdx, g: 0, f: startH, h: startH, order: pushOrder++ });

  let found = false;
  let visitedCount = 0;

  while (heap.size > 0) {
    const curr = heap.pop()!;
    if (closed[curr.idx] === 1) continue;

    closed[curr.idx] = 1;
    const currPos = toPos(curr.idx, cols);
    visitedCount++;
    steps.push({ type: 'visit', pos: currPos, g: curr.g });

    if (curr.idx === goalIdx) {
      found = true;
      break;
    }

    for (const [dr, dc] of CARDINAL_DIRS) {
      const nr = currPos.row + dr;
      const nc = currPos.col + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (cells[nr][nc] === 'wall') continue;

      const nextIdx = toIndex(nr, nc, cols);
      if (closed[nextIdx] === 1) continue;

      const newG = curr.g + getCellCost(board, nr, nc);
      if (newG < dist[nextIdx]) {
        dist[nextIdx] = newG;
        parent[nextIdx] = curr.idx;
        const h = manhattan(nr, nc, goal.row, goal.col);
        const f = newG + h;
        heap.push({ idx: nextIdx, g: newG, f, h, order: pushOrder++ });
        steps.push({
          type: 'enqueue',
          pos: { row: nr, col: nc },
          g: newG,
          f,
        });
      }
    }
  }

  if (!found) {
    return {
      steps,
      found: false,
      visitedCount,
      pathLength: 0,
      totalCost: 0,
    };
  }

  const { pathLength, totalCost } = emitReconstructedPath(
    board,
    parent,
    startIdx,
    goalIdx,
    steps
  );

  return {
    steps,
    found: true,
    visitedCount,
    pathLength,
    totalCost,
  };
}
