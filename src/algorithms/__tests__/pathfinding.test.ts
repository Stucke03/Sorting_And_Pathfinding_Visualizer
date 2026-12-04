import { describe, expect, it } from 'vitest';
import { MinHeap } from '../structures/MinHeap';
import { runAStar } from '../pathfinding/astar';
import { runBfs } from '../pathfinding/bfs';
import { runDijkstra } from '../pathfinding/dijkstra';
import {
  createEmptyBoard,
  generateRecursiveDivisionMaze,
  generateWeightedScatter,
} from '../../presets/gridPresets';
import { WEIGHT_COST } from '../../types/visualizer';

describe('MinHeap', () => {
  it('pops items in ascending order with tie-breaking', () => {
    const heap = new MinHeap<{ k: number; order: number }>(
      (a, b) => a.k - b.k || a.order - b.order
    );
    heap.push({ k: 5, order: 1 });
    heap.push({ k: 2, order: 2 });
    heap.push({ k: 5, order: 0 });
    heap.push({ k: 1, order: 3 });

    expect(heap.size).toBe(4);
    expect(heap.pop()).toEqual({ k: 1, order: 3 });
    expect(heap.pop()).toEqual({ k: 2, order: 2 });
    expect(heap.pop()).toEqual({ k: 5, order: 0 });
    expect(heap.pop()).toEqual({ k: 5, order: 1 });
    expect(heap.pop()).toBeUndefined();
    expect(heap.size).toBe(0);
  });
});

describe('Pathfinding algorithms', () => {
  it('finds exact Manhattan shortest path on an open unweighted grid', () => {
    const board = createEmptyBoard(7, 9, { row: 3, col: 1 }, { row: 3, col: 7 });

    const bfs = runBfs(board);
    const dijkstra = runDijkstra(board);
    const astar = runAStar(board);

    expect(bfs.found).toBe(true);
    expect(dijkstra.found).toBe(true);
    expect(astar.found).toBe(true);

    expect(bfs.pathLength).toBe(6);
    expect(dijkstra.pathLength).toBe(6);
    expect(astar.pathLength).toBe(6);

    expect(bfs.totalCost).toBe(6);
    expect(dijkstra.totalCost).toBe(6);
    expect(astar.totalCost).toBe(6);
  });

  it('returns found: false and pathLength: 0 when goal is completely walled off', () => {
    const board = createEmptyBoard(5, 5, { row: 2, col: 0 }, { row: 2, col: 4 });
    for (let r = 0; r < 5; r++) {
      board.cells[r][2] = 'wall';
    }

    for (const res of [runBfs(board), runDijkstra(board), runAStar(board)]) {
      expect(res.found).toBe(false);
      expect(res.pathLength).toBe(0);
      expect(res.totalCost).toBe(0);
    }
  });

  it('routes Dijkstra and A* around weighted terrain while BFS takes the expensive shortcut', () => {
    // 5x5 grid: start (2,0), goal (2,4)
    // Put a weight=5 barrier at (2,2) and (1,2), leaving (0,2) and (3,2) as cost=1 detours
    // Straight path through (2,2): 4 hops, cost = 1 + 5 + 1 + 1 = 8
    // Detour through (3,2): 6 hops, cost = 6 * 1 = 6
    const board = createEmptyBoard(5, 5, { row: 2, col: 0 }, { row: 2, col: 4 });
    board.cells[1][2] = 'weight';
    board.cells[2][2] = 'weight';
    board.cells[0][2] = 'wall';

    const bfs = runBfs(board);
    const dijkstra = runDijkstra(board);
    const astar = runAStar(board);

    expect(bfs.found).toBe(true);
    expect(dijkstra.found).toBe(true);
    expect(astar.found).toBe(true);

    expect(bfs.pathLength).toBe(4);
    expect(bfs.totalCost).toBe(3 + WEIGHT_COST);

    expect(dijkstra.totalCost).toBe(6);
    expect(astar.totalCost).toBe(6);
    expect(dijkstra.totalCost).toBeLessThan(bfs.totalCost);
    expect(astar.visitedCount).toBeLessThanOrEqual(dijkstra.visitedCount);
  });

  it('guarantees Recursive Division Maze keeps start and goal open and solvable', () => {
    const maze = generateRecursiveDivisionMaze();
    expect(maze.cells[maze.start.row][maze.start.col]).toBe('empty');
    expect(maze.cells[maze.goal.row][maze.goal.col]).toBe('empty');

    const res = runAStar(maze);
    expect(res.found).toBe(true);
    expect(res.pathLength).toBeGreaterThan(0);
  });

  it('guarantees A* totalCost equals Dijkstra totalCost across 50 Weighted Frontier boards', () => {
    for (let i = 0; i < 50; i++) {
      const board = generateWeightedScatter();
      const dijkstra = runDijkstra(board);
      const astar = runAStar(board);
      expect(astar.found).toBe(dijkstra.found);
      expect(astar.totalCost).toBe(dijkstra.totalCost);
    }
  });

  it('generates solvable Recursive Division Mazes for Exam (9x15), Mid (15x29), and Large (23x47)', () => {
    for (const [rows, cols] of [
      [9, 15],
      [15, 29],
      [23, 47],
    ]) {
      const maze = generateRecursiveDivisionMaze(rows, cols);
      const res = runAStar(maze);
      expect(res.found).toBe(true);
      expect(res.pathLength).toBeGreaterThan(0);
    }
  });
});
