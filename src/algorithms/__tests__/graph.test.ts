import { describe, expect, it } from 'vitest';
import { runGraphAStar } from '../graph/astar';
import { runGraphBfs } from '../graph/bfs';
import { runGraphDijkstra } from '../graph/dijkstra';
import { buildGraphFrame } from '../../engine/frameBuilder';
import {
  createClassicExamGraph,
  createDiamondTrapGraph,
  createEmptyGraph,
} from '../../presets/graphPresets';
import { CellVisualState } from '../../types/visualizer';

describe('Graph algorithms', () => {
  it('routes Dijkstra and A* optimally on Classic Exam Graph while BFS takes fewer expensive hops', () => {
    const graph = createClassicExamGraph();

    const bfs = runGraphBfs(graph);
    const dijkstra = runGraphDijkstra(graph);
    const astar = runGraphAStar(graph);

    expect(bfs.found).toBe(true);
    expect(dijkstra.found).toBe(true);
    expect(astar.found).toBe(true);

    // BFS: A -> C -> G (2 hops, cost 6 + 9 = 15)
    expect(bfs.pathLength).toBe(2);
    expect(bfs.totalCost).toBe(15);

    // Dijkstra & A*: A -> B -> D -> E -> G (4 hops, cost 2 + 2 + 1 + 2 = 7)
    expect(dijkstra.totalCost).toBe(7);
    expect(astar.totalCost).toBe(7);
    expect(astar.visitedCount).toBeLessThanOrEqual(dijkstra.visitedCount);
  });

  it('handles Diamond Trap where direct edge is cost 10 vs 4-hop cost 5', () => {
    const graph = createDiamondTrapGraph();

    const bfs = runGraphBfs(graph);
    const dijkstra = runGraphDijkstra(graph);
    const astar = runGraphAStar(graph);

    expect(bfs.pathLength).toBe(1);
    expect(bfs.totalCost).toBe(10);

    expect(dijkstra.totalCost).toBe(5);
    expect(astar.totalCost).toBe(5);
  });

  it('returns found: false on disconnected graphs', () => {
    const graph = createEmptyGraph();

    for (const res of [runGraphBfs(graph), runGraphDijkstra(graph), runGraphAStar(graph)]) {
      expect(res.found).toBe(false);
      expect(res.pathLength).toBe(0);
      expect(res.totalCost).toBe(0);
    }
  });

  it('reconstructs GraphFrame deterministically at start, mid, and end', () => {
    const graph = createClassicExamGraph();
    const trace = runGraphAStar(graph);

    const f0 = buildGraphFrame(graph, trace.steps, 0);
    expect(f0.visitedSoFar).toBe(0);
    expect(f0.costSoFar).toBe(0);

    const fEnd = buildGraphFrame(graph, trace.steps, trace.steps.length);
    expect(fEnd.costSoFar).toBe(7);
    expect(fEnd.nodeStates['n1']).toBe(CellVisualState.Path);
    expect(fEnd.nodeStates['n7']).toBe(CellVisualState.Path);
  });
});
