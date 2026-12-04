import {
  AlgorithmMeta,
  GridBoard,
  PathAlgorithmId,
  PathTraceResult,
} from '../../types/visualizer';
import { runAStar } from './astar';
import { runBfs } from './bfs';
import { runDijkstra } from './dijkstra';

export const PATH_ALGORITHMS: Record<PathAlgorithmId, AlgorithmMeta> = {
  astar: {
    id: 'astar',
    name: 'A* Search',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    weighted: true,
    optimal: true,
    summary:
      'Combines exact path cost g(n) with an admissible Manhattan heuristic h(n) to steer directly toward the goal.',
  },
  dijkstra: {
    id: 'dijkstra',
    name: 'Dijkstra',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    weighted: true,
    optimal: true,
    summary:
      'Expands nodes in order of lowest cumulative terrain cost g(n), guaranteeing the optimal weighted path.',
  },
  bfs: {
    id: 'bfs',
    name: 'Breadth-First Search',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    weighted: false,
    optimal: false,
    summary:
      'Explores layer by layer to minimize hop count, ignoring weighted terrain costs.',
  },
};

export function runPathfinding(
  algorithmId: PathAlgorithmId,
  board: GridBoard
): PathTraceResult {
  switch (algorithmId) {
    case 'astar':
      return runAStar(board);
    case 'dijkstra':
      return runDijkstra(board);
    case 'bfs':
      return runBfs(board);
  }
}
