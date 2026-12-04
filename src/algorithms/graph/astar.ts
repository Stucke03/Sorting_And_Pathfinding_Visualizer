import { GraphData, GraphNode, GraphStep, GraphTraceResult } from '../../types/visualizer';
import { MinHeap } from '../structures/MinHeap';
import { buildAdjacency, emitGraphPath } from './helpers';

interface AStarGraphNode {
  nodeId: string;
  label: string;
  g: number;
  f: number;
  h: number;
  order: number;
}

function euclidean(a: GraphNode, b: GraphNode): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Compute an admissible and consistent Euclidean heuristic scale:
 * scale = max_{(u,v) in E} (euclidean(u, v) / weight(u, v)).
 * Then for every edge (u, v), euclidean(u, v) / scale <= weight(u, v),
 * so by the triangle inequality h(u) = euclidean(u, goal) / scale is consistent.
 */
function computeConsistentScale(
  graph: GraphData,
  nodeMap: Map<string, GraphNode>
): number {
  let maxRatio = 0;
  for (const edge of graph.edges) {
    if (edge.weight <= 0) continue;
    const u = nodeMap.get(edge.from);
    const v = nodeMap.get(edge.to);
    if (!u || !v) continue;
    const ratio = euclidean(u, v) / edge.weight;
    if (ratio > maxRatio) {
      maxRatio = ratio;
    }
  }
  return maxRatio > 0 ? maxRatio : 1;
}

export function runGraphAStar(graph: GraphData): GraphTraceResult {
  if (!graph.startId || !graph.goalId) {
    return { steps: [], found: false, visitedCount: 0, pathLength: 0, totalCost: 0 };
  }

  const { adj, nodeMap } = buildAdjacency(graph);
  const startNode = nodeMap.get(graph.startId);
  const goalNode = nodeMap.get(graph.goalId);
  if (!startNode || !goalNode) {
    return { steps: [], found: false, visitedCount: 0, pathLength: 0, totalCost: 0 };
  }

  const scale = computeConsistentScale(graph, nodeMap);
  const heuristic = (node: GraphNode): number => euclidean(node, goalNode) / scale;

  const dist = new Map<string, number>([[graph.startId, 0]]);
  const closed = new Set<string>();
  const parent = new Map<string, { prevId: string; edgeId: string; weight: number }>();
  const steps: GraphStep[] = [];

  const heap = new MinHeap<AStarGraphNode>(
    (a, b) =>
      a.f - b.f || a.h - b.h || a.label.localeCompare(b.label) || a.order - b.order
  );
  let pushOrder = 0;

  const startH = heuristic(startNode);
  heap.push({
    nodeId: startNode.id,
    label: startNode.label,
    g: 0,
    f: startH,
    h: startH,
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
        const nextNode = nodeMap.get(next.nodeId)!;
        const h = heuristic(nextNode);
        const f = newG + h;
        heap.push({
          nodeId: next.nodeId,
          label: next.label,
          g: newG,
          f,
          h,
          order: pushOrder++,
        });
        steps.push({
          type: 'enqueue',
          nodeId: next.nodeId,
          g: newG,
          f,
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
