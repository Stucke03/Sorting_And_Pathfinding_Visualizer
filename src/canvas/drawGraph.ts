import {
  CellVisualState,
  GraphData,
  GraphEdge,
  GraphFrame,
  GraphNode,
} from '../types/visualizer';

export const NODE_RADIUS = 22;

export interface PixelPoint {
  x: number;
  y: number;
}

export function nodeToPixel(
  node: GraphNode,
  width: number,
  height: number
): PixelPoint {
  const padX = Math.max(36, Math.min(64, width * 0.06));
  const padY = Math.max(38, Math.min(56, height * 0.1));
  const usableW = Math.max(40, width - padX * 2);
  const usableH = Math.max(40, height - padY * 2);
  return {
    x: padX + node.x * usableW,
    y: padY + node.y * usableH,
  };
}

export function pixelToNormalized(
  x: number,
  y: number,
  width: number,
  height: number
): { x: number; y: number } {
  const padX = Math.max(36, Math.min(64, width * 0.06));
  const padY = Math.max(38, Math.min(56, height * 0.1));
  const usableW = Math.max(40, width - padX * 2);
  const usableH = Math.max(40, height - padY * 2);
  return {
    x: Math.max(0, Math.min(1, (x - padX) / usableW)),
    y: Math.max(0, Math.min(1, (y - padY) / usableH)),
  };
}

export function hitTestNode(
  px: number,
  py: number,
  graph: GraphData,
  width: number,
  height: number
): GraphNode | null {
  for (let i = graph.nodes.length - 1; i >= 0; i--) {
    const node = graph.nodes[i];
    const pos = nodeToPixel(node, width, height);
    if (Math.hypot(px - pos.x, py - pos.y) <= NODE_RADIUS + 4) {
      return node;
    }
  }
  return null;
}

function pointToSegmentDistance(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export function hitTestEdge(
  px: number,
  py: number,
  graph: GraphData,
  width: number,
  height: number
): GraphEdge | null {
  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
  for (let i = graph.edges.length - 1; i >= 0; i--) {
    const edge = graph.edges[i];
    const u = nodeMap.get(edge.from);
    const v = nodeMap.get(edge.to);
    if (!u || !v) continue;
    const p1 = nodeToPixel(u, width, height);
    const p2 = nodeToPixel(v, width, height);
    if (pointToSegmentDistance(px, py, p1.x, p1.y, p2.x, p2.y) <= 12) {
      return edge;
    }
  }
  return null;
}

export function drawGraph(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  graph: GraphData,
  frame: GraphFrame,
  pendingEdge: { fromId: string; cursor: PixelPoint } | null
): void {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#12151C';
  ctx.fillRect(0, 0, width, height);

  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));

  // 1. Draw edges
  for (const edge of graph.edges) {
    const u = nodeMap.get(edge.from);
    const v = nodeMap.get(edge.to);
    if (!u || !v) continue;

    const p1 = nodeToPixel(u, width, height);
    const p2 = nodeToPixel(v, width, height);

    const isPathEdge = frame.pathEdgeIds.has(edge.id);
    const isActiveEdge = frame.activeEdgeIds.has(edge.id);

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);

    if (isPathEdge) {
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 4;
    } else if (isActiveEdge) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 2.5;
    } else {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.36)';
      ctx.lineWidth = 2;
    }
    ctx.stroke();

    // Weight pill at midpoint
    const mx = (p1.x + p2.x) / 2;
    const my = (p1.y + p2.y) / 2;
    const weightText = String(edge.weight);
    ctx.font = '600 12px "JetBrains Mono", monospace';
    const textW = ctx.measureText(weightText).width;
    const pillW = Math.max(22, textW + 10);
    const pillH = 20;

    ctx.beginPath();
    ctx.roundRect(mx - pillW / 2, my - pillH / 2, pillW, pillH, 6);
    ctx.fillStyle = isPathEdge ? '#2B200B' : '#0B0D12';
    ctx.fill();
    ctx.strokeStyle = isPathEdge
      ? '#F59E0B'
      : isActiveEdge
        ? 'rgba(56, 189, 248, 0.55)'
        : 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = isPathEdge ? '#FCD34D' : '#E2E8F0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(weightText, mx, my + 0.5);
  }

  // 2. Pending rubber-band edge preview
  if (pendingEdge) {
    const fromNode = nodeMap.get(pendingEdge.fromId);
    if (fromNode) {
      const p1 = nodeToPixel(fromNode, width, height);
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(pendingEdge.cursor.x, pendingEdge.cursor.y);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }

  // 3. Draw nodes
  for (const node of graph.nodes) {
    const pos = nodeToPixel(node, width, height);
    const state = frame.nodeStates[node.id] ?? CellVisualState.Unvisited;
    const isStart = node.id === graph.startId;
    const isGoal = node.id === graph.goalId;
    const isActive = node.id === frame.activeNodeId;
    const isPendingSource = pendingEdge?.fromId === node.id;

    let fill = '#191E2B';
    let stroke = 'rgba(255, 255, 255, 0.28)';
    let lineWidth = 2;

    if (state === CellVisualState.Path) {
      fill = 'rgba(245, 158, 11, 0.28)';
      stroke = '#F59E0B';
      lineWidth = 2.5;
    } else if (state === CellVisualState.Visited) {
      fill = 'rgba(20, 184, 166, 0.26)';
      stroke = '#14B8A6';
      lineWidth = 2.2;
    } else if (state === CellVisualState.Frontier) {
      fill = 'rgba(56, 189, 248, 0.24)';
      stroke = '#38BDF8';
      lineWidth = 2.2;
    }

    if (isStart) {
      stroke = '#10B981';
      lineWidth = 3;
    } else if (isGoal) {
      stroke = '#F43F5E';
      lineWidth = 3;
    }

    if (isActive || isPendingSource) {
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, NODE_RADIUS + 5, 0, Math.PI * 2);
      ctx.strokeStyle = isPendingSource ? '#38BDF8' : 'rgba(241, 245, 249, 0.85)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(pos.x, pos.y, NODE_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();

    // Node letter label
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.fillStyle = '#F8FAFC';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(node.label, pos.x, pos.y + 0.5);

    // START / GOAL pill above node
    if (isStart || isGoal) {
      const tag = isStart ? 'START' : 'GOAL';
      ctx.font = '600 9px "Inter", sans-serif';
      const tw = ctx.measureText(tag).width + 10;
      const ty = pos.y - NODE_RADIUS - 13;
      ctx.beginPath();
      ctx.roundRect(pos.x - tw / 2, ty - 7, tw, 14, 4);
      ctx.fillStyle = isStart ? '#10B981' : '#F43F5E';
      ctx.fill();
      ctx.fillStyle = isStart ? '#052E22' : '#FFF1F2';
      ctx.fillText(tag, pos.x, ty + 0.5);
    }

    // Distance badge d=X below node
    const distVal = frame.nodeDistances[node.id];
    if (distVal !== undefined) {
      const distText = `g=${distVal}`;
      ctx.font = '500 10px "JetBrains Mono", monospace';
      const dw = ctx.measureText(distText).width + 8;
      const dy = pos.y + NODE_RADIUS + 12;
      ctx.beginPath();
      ctx.roundRect(pos.x - dw / 2, dy - 7, dw, 14, 4);
      ctx.fillStyle = '#0B0D12';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText(distText, pos.x, dy + 0.5);
    }
  }
}
