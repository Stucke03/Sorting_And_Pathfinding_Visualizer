import { SortStep, SortTraceResult } from '../../types/visualizer';

export function runMergeSort(input: number[]): SortTraceResult {
  const arr = input.slice();
  const aux = arr.slice();
  const steps: SortStep[] = [];
  let comparisons = 0;
  let writes = 0;

  function merge(low: number, mid: number, high: number): void {
    const range: [number, number] = [low, high];
    for (let idx = low; idx <= high; idx++) {
      aux[idx] = arr[idx];
    }

    let i = low;
    let j = mid + 1;
    let k = low;

    while (i <= mid && j <= high) {
      comparisons++;
      steps.push({
        type: 'compare',
        indices: [i, j],
        range,
      });

      if (aux[i] <= aux[j]) {
        arr[k] = aux[i];
        writes++;
        steps.push({ type: 'overwrite', index: k, value: aux[i], range });
        i++;
      } else {
        arr[k] = aux[j];
        writes++;
        steps.push({ type: 'overwrite', index: k, value: aux[j], range });
        j++;
      }
      k++;
    }

    while (i <= mid) {
      arr[k] = aux[i];
      writes++;
      steps.push({ type: 'overwrite', index: k, value: aux[i], range });
      i++;
      k++;
    }

    while (j <= high) {
      arr[k] = aux[j];
      writes++;
      steps.push({ type: 'overwrite', index: k, value: aux[j], range });
      j++;
      k++;
    }
  }

  function sort(low: number, high: number): void {
    if (low >= high) return;
    const mid = (low + high) >> 1;
    sort(low, mid);
    sort(mid + 1, high);
    merge(low, mid, high);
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
