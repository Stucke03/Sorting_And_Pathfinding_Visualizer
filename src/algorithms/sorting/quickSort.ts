import { SortStep, SortTraceResult } from '../../types/visualizer';

export function runQuickSort(input: number[]): SortTraceResult {
  const arr = input.slice();
  const steps: SortStep[] = [];
  let comparisons = 0;
  let writes = 0;

  function swap(i: number, j: number, pivotIndex: number, range: [number, number]): void {
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
    writes += 2;
    steps.push({ type: 'swap', indices: [i, j], pivotIndex, range });
  }

  function partition(low: number, high: number): number {
    const pivotValue = arr[high];
    const pivotIndex = high;
    const range: [number, number] = [low, high];
    let i = low;

    for (let j = low; j < high; j++) {
      comparisons++;
      steps.push({
        type: 'compare',
        indices: [j, pivotIndex],
        pivotIndex,
        range,
      });

      if (arr[j] <= pivotValue) {
        if (i !== j) {
          swap(i, j, pivotIndex, range);
        }
        i++;
      }
    }

    if (i !== high) {
      swap(i, high, i, range);
    }

    steps.push({ type: 'markSorted', indices: [i] });
    return i;
  }

  function sort(low: number, high: number): void {
    if (low > high) return;
    if (low === high) {
      steps.push({ type: 'markSorted', indices: [low] });
      return;
    }

    const p = partition(low, high);
    sort(low, p - 1);
    sort(p + 1, high);
  }

  if (arr.length > 0) {
    sort(0, arr.length - 1);
    steps.push({
      type: 'markSorted',
      indices: Array.from({ length: arr.length }, (_, idx) => idx),
    });
  }

  return { steps, comparisons, writes };
}
