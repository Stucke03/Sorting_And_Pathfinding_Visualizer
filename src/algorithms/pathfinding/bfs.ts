import { GridBoard, PathStep, PathTraceResult } from '../../types/visualizer';
import { CARDINAL_DIRS, emitReconstructedPath, toIndex, toPos } from './helpers';

export function runBfs(board: GridBoard): PathTraceResult {
  const { rows, cols, start, goal, cells } = board;
  const totalCells = rows * cols;
  const startIdx = toIndex(start.row, start.col, cols);
  const goalIdx = toIndex(goal.row, goal.col, cols);

  const discovered = new Uint8Array(totalCells);
  const parent = new Int32Array(totalCells).fill(-1);
  const distHops = new Int32Array(totalCells);
  const steps: PathStep[] = [];

  const queue: number[] = [startIdx];
  let head = 0;
  discovered[startIdx] = 1;
  distHops[startIdx] = 0;

  let found = false;
  let visitedCount = 0;

  while (head < queue.length) {
    const currIdx = queue[head++];
    const currPos = toPos(currIdx, cols);
    const currG = distHops[currIdx];

    visitedCount++;
    steps.push({ type: 'visit', pos: currPos, g: currG });

    if (currIdx === goalIdx) {
      found = true;
      break;
    }

    for (const [dr, dc] of CARDINAL_DIRS) {
      const nr = currPos.row + dr;
      const nc = currPos.col + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (cells[nr][nc] === 'wall') continue;

      const nextIdx = toIndex(nr, nc, cols);
      if (discovered[nextIdx] === 1) continue;

      discovered[nextIdx] = 1;
      parent[nextIdx] = currIdx;
      distHops[nextIdx] = currG + 1;
      queue.push(nextIdx);
      steps.push({
        type: 'enqueue',
        pos: { row: nr, col: nc },
        g: currG + 1,
        f: currG + 1,
      });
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
