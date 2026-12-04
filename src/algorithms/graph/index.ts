import { GraphData, GraphTraceResult, PathAlgorithmId } from '../../types/visualizer';
import { runGraphAStar } from './astar';
import { runGraphBfs } from './bfs';
import { runGraphDijkstra } from './dijkstra';

export function runGraphAlgorithm(
  algorithmId: PathAlgorithmId,
  graph: GraphData
): GraphTraceResult {
  switch (algorithmId) {
    case 'astar':
      return runGraphAStar(graph);
    case 'dijkstra':
      return runGraphDijkstra(graph);
    case 'bfs':
      return runGraphBfs(graph);
  }
}
