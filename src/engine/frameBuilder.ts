import {
  BarVisualState,
  CellVisualState,
  GridBoard,
  GridPos,
  PathFrame,
  PathStep,
  SortFrame,
  SortStep,
} from '../types/visualizer';

export function buildPathFrame(
  board: GridBoard,
  steps: PathStep[],
  stepCount: number
): PathFrame {
  const count = Math.max(0, Math.min(stepCount, steps.length));
  const visualStates = new Uint8Array(board.rows * board.cols);
  const pathNodes: GridPos[] = [];
  let activePos: GridPos | null = null;
  let visitedSoFar = 0;
  let frontierCount = 0;
  let pathLengthSoFar = 0;
  let costSoFar = 0;

  for (let i = 0; i < count; i++) {
    const step = steps[i];
    const idx = step.pos.row * board.cols + step.pos.col;

    if (step.type === 'enqueue') {
      if (visualStates[idx] === CellVisualState.Unvisited) {
        visualStates[idx] = CellVisualState.Frontier;
        frontierCount++;
      }
    } else if (step.type === 'visit') {
      const prev = visualStates[idx];
      if (prev === CellVisualState.Frontier) {
        frontierCount = Math.max(0, frontierCount - 1);
      }
      if (prev !== CellVisualState.Visited && prev !== CellVisualState.Path) {
        visitedSoFar++;
      }
      visualStates[idx] = CellVisualState.Visited;
      activePos = step.pos;
    } else {
      visualStates[idx] = CellVisualState.Path;
      pathNodes.push(step.pos);
      pathLengthSoFar = Math.max(0, pathNodes.length - 1);
      costSoFar = step.costSoFar;
      activePos = step.pos;
    }
  }

  return {
    visualStates,
    pathNodes,
    activePos,
    visitedSoFar,
    frontierCount,
    pathLengthSoFar,
    costSoFar,
  };
}

export function buildSortFrame(
  initialValues: number[],
  steps: SortStep[],
  stepCount: number
): SortFrame {
  const count = Math.max(0, Math.min(stepCount, steps.length));
  const values = initialValues.slice();
  const barStates = new Uint8Array(values.length);
  let comparisonsSoFar = 0;
  let writesSoFar = 0;

  for (let i = 0; i < count; i++) {
    const step = steps[i];
    if (step.type === 'compare') {
      comparisonsSoFar++;
    } else if (step.type === 'swap') {
      const [a, b] = step.indices;
      const tmp = values[a];
      values[a] = values[b];
      values[b] = tmp;
      writesSoFar += 2;
    } else if (step.type === 'overwrite') {
      values[step.index] = step.value;
      writesSoFar++;
    } else {
      for (const idx of step.indices) {
        barStates[idx] = BarVisualState.Sorted;
      }
    }
  }

  let activeRange: [number, number] | null = null;
  if (count > 0) {
    const last = steps[count - 1];
    if (last.type !== 'markSorted') {
      activeRange = last.range ?? null;
    }

    if (last.type === 'compare') {
      if (last.pivotIndex !== undefined) {
        barStates[last.pivotIndex] = BarVisualState.Pivot;
      }
      for (const idx of last.indices) {
        if (barStates[idx] !== BarVisualState.Sorted && idx !== last.pivotIndex) {
          barStates[idx] = BarVisualState.Comparing;
        }
      }
    } else if (last.type === 'swap') {
      if (last.pivotIndex !== undefined) {
        barStates[last.pivotIndex] = BarVisualState.Pivot;
      }
      for (const idx of last.indices) {
        barStates[idx] = BarVisualState.Mutating;
      }
    } else if (last.type === 'overwrite') {
      barStates[last.index] = BarVisualState.Mutating;
      if (last.compareIndices) {
        for (const idx of last.compareIndices) {
          if (idx !== last.index && barStates[idx] !== BarVisualState.Sorted) {
            barStates[idx] = BarVisualState.Comparing;
          }
        }
      }
    }
  }

  return {
    values,
    barStates,
    activeRange,
    comparisonsSoFar,
    writesSoFar,
  };
}
