import {
  GraphData,
  GraphNode,
  GraphStep,
} from '../../types/visualizer';

export interface GraphNeighbor {
  nodeId: string;
  label: string;
  edgeId: string;
  weight: number;
}

export function buildAdjacency(
  graph: GraphData
): {
  adj: Map<string, GraphNeighbor[]>;
  nodeMap: Map<string, GraphNode>;
} {
  const nodeMap = new Map<string, GraphNode>();
  const adj = new Map<string, GraphNeighbor[]>();

  for (const node of graph.nodes) {
    nodeMap.set(node.id, node);
    adj.set(node.id, []);
  }

  for (const edge of graph.edges) {
    const u = nodeMap.get(edge.from);
    const v = nodeMap.get(edge.to);
    if (!u || !v) continue;

    adj.get(u.id)!.push({
      nodeId: v.id,
      label: v.label,
      edgeId: edge.id,
      weight: edge.weight,
    });
    if (u.id !== v.id) {
      adj.get(v.id)!.push({
        nodeId: u.id,
        label: u.label,
        edgeId: edge.id,
        weight: edge.weight,
      });
    }
  }

  for (const list of adj.values()) {
    list.sort((a, b) => a.label.localeCompare(b.label));
  }

  return { adj, nodeMap };
}

export function emitGraphPath(
  startId: string,
  goalId: string,
  parent: Map<string, { prevId: string; edgeId: string; weight: number }>,
  steps: GraphStep[]
): { pathLength: number; totalCost: number } {
  const chain: { nodeId: string; edgeId?: string; weight: number }[] = [];
  let curr: string | undefined = goalId;

  while (curr !== undefined) {
    if (curr === startId) {
      chain.push({ nodeId: curr, weight: 0 });
      break;
    }
    const link = parent.get(curr);
    if (!link) break;
    chain.push({ nodeId: curr, edgeId: link.edgeId, weight: link.weight });
    curr = link.prevId;
  }

  chain.reverse();

  let costSoFar = 0;
  for (let i = 0; i < chain.length; i++) {
    costSoFar += chain[i].weight;
    steps.push({
      type: 'path',
      nodeId: chain[i].nodeId,
      edgeId: chain[i].edgeId,
      costSoFar,
    });
  }

  return {
    pathLength: Math.max(0, chain.length - 1),
    totalCost: costSoFar,
  };
}
