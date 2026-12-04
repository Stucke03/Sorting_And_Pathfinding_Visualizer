import { GraphData, GraphStep, GraphTraceResult } from '../../types/visualizer';
import { buildAdjacency, emitGraphPath } from './helpers';

export function runGraphBfs(graph: GraphData): GraphTraceResult {
  if (!graph.startId || !graph.goalId) {
    return { steps: [], found: false, visitedCount: 0, pathLength: 0, totalCost: 0 };
  }

  const { adj, nodeMap } = buildAdjacency(graph);
  if (!nodeMap.has(graph.startId) || !nodeMap.has(graph.goalId)) {
    return { steps: [], found: false, visitedCount: 0, pathLength: 0, totalCost: 0 };
  }

  const discovered = new Set<string>([graph.startId]);
  const distHops = new Map<string, number>([[graph.startId, 0]]);
  const parent = new Map<string, { prevId: string; edgeId: string; weight: number }>();
  const steps: GraphStep[] = [];

  const queue: string[] = [graph.startId];
  let head = 0;
  let found = false;
  let visitedCount = 0;

  while (head < queue.length) {
    const currId = queue[head++];
    const currHops = distHops.get(currId) ?? 0;

    visitedCount++;
    steps.push({ type: 'visit', nodeId: currId, g: currHops });

    if (currId === graph.goalId) {
      found = true;
      break;
    }

    for (const next of adj.get(currId) ?? []) {
      if (discovered.has(next.nodeId)) continue;
      discovered.add(next.nodeId);
      distHops.set(next.nodeId, currHops + 1);
      parent.set(next.nodeId, {
        prevId: currId,
        edgeId: next.edgeId,
        weight: next.weight,
      });
      queue.push(next.nodeId);
      steps.push({
        type: 'enqueue',
        nodeId: next.nodeId,
        g: currHops + 1,
        f: currHops + 1,
        viaEdgeId: next.edgeId,
      });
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
