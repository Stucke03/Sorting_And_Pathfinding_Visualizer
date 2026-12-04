import { GridBoard, PathStep, PathTraceResult } from '../../types/visualizer';
import { MinHeap } from '../structures/MinHeap';
import { CARDINAL_DIRS, emitReconstructedPath, getCellCost, toIndex, toPos } from './helpers';

interface DijkstraNode {
  idx: number;
  g: number;
  order: number;
}

export function runDijkstra(board: GridBoard): PathTraceResult {
  const { rows, cols, start, goal, cells } = board;
  const totalCells = rows * cols;
  const startIdx = toIndex(start.row, start.col, cols);
  const goalIdx = toIndex(goal.row, goal.col, cols);

  const dist = new Float64Array(totalCells).fill(Infinity);
  const closed = new Uint8Array(totalCells);
  const parent = new Int32Array(totalCells).fill(-1);
  const steps: PathStep[] = [];

  const heap = new MinHeap<DijkstraNode>((a, b) => a.g - b.g || a.order - b.order);
  let pushOrder = 0;

  dist[startIdx] = 0;
  heap.push({ idx: startIdx, g: 0, order: pushOrder++ });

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
        heap.push({ idx: nextIdx, g: newG, order: pushOrder++ });
        steps.push({
          type: 'enqueue',
          pos: { row: nr, col: nc },
          g: newG,
          f: newG,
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
