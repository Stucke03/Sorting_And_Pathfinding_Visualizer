import { AlgorithmMeta, SortAlgorithmId, SortTraceResult } from '../../types/visualizer';
import { runMergeSort } from './mergeSort';
import { runQuickSort } from './quickSort';

export const SORT_ALGORITHMS: Record<SortAlgorithmId, AlgorithmMeta> = {
  quicksort: {
    id: 'quicksort',
    name: 'QuickSort',
    timeComplexity: 'O(n log n) avg',
    spaceComplexity: 'O(log n)',
    weighted: false,
    optimal: false,
    summary:
      'Partitions subarrays around a Lomuto pivot in-place, locking each pivot into its final sorted position.',
  },
  mergesort: {
    id: 'mergesort',
    name: 'MergeSort',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    weighted: false,
    optimal: true,
    summary:
      'Recursively divides the array in half and stably merges sorted runs using an auxiliary buffer.',
  },
};

export function runSorting(
  algorithmId: SortAlgorithmId,
  input: number[]
): SortTraceResult {
  switch (algorithmId) {
    case 'quicksort':
      return runQuickSort(input);
    case 'mergesort':
      return runMergeSort(input);
  }
}
