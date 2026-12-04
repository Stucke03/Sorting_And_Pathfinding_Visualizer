import { GraphData, GraphStep, GraphTraceResult } from '../../types/visualizer';
import { MinHeap } from '../structures/MinHeap';
import { buildAdjacency, emitGraphPath } from './helpers';

interface DijkstraGraphNode {
  nodeId: string;
  label: string;
  g: number;
  order: number;
}

export function runGraphDijkstra(graph: GraphData): GraphTraceResult {
  if (!graph.startId || !graph.goalId) {
    return { steps: [], found: false, visitedCount: 0, pathLength: 0, totalCost: 0 };
  }

  const { adj, nodeMap } = buildAdjacency(graph);
  const startNode = nodeMap.get(graph.startId);
  if (!startNode || !nodeMap.has(graph.goalId)) {
    return { steps: [], found: false, visitedCount: 0, pathLength: 0, totalCost: 0 };
  }

  const dist = new Map<string, number>([[graph.startId, 0]]);
  const closed = new Set<string>();
  const parent = new Map<string, { prevId: string; edgeId: string; weight: number }>();
  const steps: GraphStep[] = [];

  const heap = new MinHeap<DijkstraGraphNode>(
    (a, b) => a.g - b.g || a.label.localeCompare(b.label) || a.order - b.order
  );
  let pushOrder = 0;

  heap.push({
    nodeId: startNode.id,
    label: startNode.label,
    g: 0,
    order: pushOrder++,
  });

  let found = false;
  let visitedCount = 0;

  while (heap.size > 0) {
    const curr = heap.pop()!;
    if (closed.has(curr.nodeId)) continue;

    closed.add(curr.nodeId);
    visitedCount++;
    steps.push({ type: 'visit', nodeId: curr.nodeId, g: curr.g });

    if (curr.nodeId === graph.goalId) {
      found = true;
      break;
    }

    for (const next of adj.get(curr.nodeId) ?? []) {
      if (closed.has(next.nodeId)) continue;
      const newG = curr.g + next.weight;
      const prevBest = dist.get(next.nodeId) ?? Infinity;
      if (newG < prevBest) {
        dist.set(next.nodeId, newG);
        parent.set(next.nodeId, {
          prevId: curr.nodeId,
          edgeId: next.edgeId,
          weight: next.weight,
        });
        heap.push({
          nodeId: next.nodeId,
          label: next.label,
          g: newG,
          order: pushOrder++,
        });
        steps.push({
          type: 'enqueue',
          nodeId: next.nodeId,
          g: newG,
          f: newG,
          viaEdgeId: next.edgeId,
        });
      }
    }
  }

  if (!found) {
    return { steps, found: false, visitedCount, pathLength: 0, totalCost: 0 };
  }

  const { pathLength, totalCost } = emitGraphPath(
    graph.startId,
    graph.goalId,
    parent,
    steps
  );
  return { steps, found: true, visitedCount, pathLength, totalCost };
}
