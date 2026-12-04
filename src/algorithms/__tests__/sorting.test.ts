import { describe, expect, it } from 'vitest';
import { runMergeSort } from '../sorting/mergeSort';
import { runQuickSort } from '../sorting/quickSort';
import { SortStep } from '../../types/visualizer';

function replaySortSteps(initial: number[], steps: SortStep[]): number[] {
  const arr = initial.slice();
  for (const step of steps) {
    if (step.type === 'swap') {
      const [i, j] = step.indices;
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    } else if (step.type === 'overwrite') {
      arr[step.index] = step.value;
    }
  }
  return arr;
}

const TEST_CASES: { name: string; input: number[] }[] = [
  { name: 'random', input: [42, 17, 93, 8, 55, 29, 71, 12, 64, 38] },
  { name: 'reversed', input: [100, 90, 80, 70, 60, 50, 40, 30, 20, 10] },
  { name: 'already sorted', input: [10, 20, 30, 40, 50, 60] },
  { name: 'duplicates', input: [40, 20, 40, 10, 20, 40, 10, 30] },
  { name: 'single element', input: [54] },
];

describe('Sorting algorithms', () => {
  for (const tc of TEST_CASES) {
    it(`QuickSort sorts ${tc.name} accurately via step replay without mutating input`, () => {
      const snapshot = tc.input.slice();
      const trace = runQuickSort(tc.input);
      expect(tc.input).toEqual(snapshot);

      const replayed = replaySortSteps(tc.input, trace.steps);
      const expected = tc.input.slice().sort((a, b) => a - b);
      expect(replayed).toEqual(expected);
    });

    it(`MergeSort sorts ${tc.name} accurately via step replay without mutating input`, () => {
      const snapshot = tc.input.slice();
      const trace = runMergeSort(tc.input);
      expect(tc.input).toEqual(snapshot);

      const replayed = replaySortSteps(tc.input, trace.steps);
      const expected = tc.input.slice().sort((a, b) => a - b);
      expect(replayed).toEqual(expected);
    });
  }
});
