import { describe, expect, it } from 'vitest';
import { runAStar } from '../../algorithms/pathfinding/astar';
import { runQuickSort } from '../../algorithms/sorting/quickSort';
import { createEmptyBoard } from '../../presets/gridPresets';
import { BarVisualState, CellVisualState } from '../../types/visualizer';
import { buildPathFrame, buildSortFrame } from '../frameBuilder';

describe('frameBuilder determinism', () => {
  it('reconstructs PathFrame accurately at step 0, mid-trace, and end', () => {
    const board = createEmptyBoard(5, 5, { row: 2, col: 0 }, { row: 2, col: 4 });
    const trace = runAStar(board);

    const f0 = buildPathFrame(board, trace.steps, 0);
    expect(f0.visitedSoFar).toBe(0);
    expect(f0.frontierCount).toBe(0);
    expect(f0.pathNodes).toHaveLength(0);
    expect(f0.activePos).toBeNull();

    const mid = Math.floor(trace.steps.length / 2);
    const fMid1 = buildPathFrame(board, trace.steps, mid);
    const fMid2 = buildPathFrame(board, trace.steps, mid);
    expect(fMid1.visitedSoFar).toBe(fMid2.visitedSoFar);
    expect(Array.from(fMid1.visualStates)).toEqual(Array.from(fMid2.visualStates));

    const fEnd = buildPathFrame(board, trace.steps, trace.steps.length);
    expect(fEnd.visitedSoFar).toBe(trace.visitedCount);
    expect(fEnd.pathLengthSoFar).toBe(trace.pathLength);
    expect(fEnd.costSoFar).toBe(trace.totalCost);
    expect(fEnd.pathNodes[0]).toEqual(board.start);
    expect(fEnd.pathNodes[fEnd.pathNodes.length - 1]).toEqual(board.goal);

    const goalIdx = board.goal.row * board.cols + board.goal.col;
    expect(fEnd.visualStates[goalIdx]).toBe(CellVisualState.Path);
  });

  it('reconstructs SortFrame deterministically without stale transient highlights', () => {
    const initial = [50, 20, 40, 10, 30];
    const trace = runQuickSort(initial);

    const f0 = buildSortFrame(initial, trace.steps, 0);
    expect(f0.values).toEqual(initial);
    expect(f0.comparisonsSoFar).toBe(0);
    expect(f0.writesSoFar).toBe(0);

    const mid = Math.floor(trace.steps.length / 2);
    const fMid = buildSortFrame(initial, trace.steps, mid);
    expect(fMid.comparisonsSoFar + fMid.writesSoFar).toBeGreaterThan(0);

    const fEnd = buildSortFrame(initial, trace.steps, trace.steps.length);
    expect(fEnd.values).toEqual([10, 20, 30, 40, 50]);
    for (const state of fEnd.barStates) {
      expect(state).toBe(BarVisualState.Sorted);
    }
    expect(fEnd.activeRange).toBeNull();
  });
});
