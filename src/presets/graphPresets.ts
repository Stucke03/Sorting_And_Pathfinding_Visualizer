import { GraphData } from '../types/visualizer';

export type GraphPresetId = 'classicExam' | 'diamondTrap' | 'empty';

/**
 * Classic 7-node university exam graph (A -> G):
 * BFS takes A -> C -> G (2 hops, cost = 15).
 * Dijkstra & A* take A -> B -> D -> E -> G (4 hops, cost = 7).
 */
export function createClassicExamGraph(): GraphData {
  return {
    nodes: [
      { id: 'n1', label: 'A', x: 0.14, y: 0.5 },
      { id: 'n2', label: 'B', x: 0.34, y: 0.24 },
      { id: 'n3', label: 'C', x: 0.38, y: 0.76 },
      { id: 'n4', label: 'D', x: 0.56, y: 0.22 },
      { id: 'n5', label: 'E', x: 0.62, y: 0.52 },
      { id: 'n6', label: 'F', x: 0.68, y: 0.8 },
      { id: 'n7', label: 'G', x: 0.86, y: 0.5 },
    ],
    edges: [
      { id: 'e1', from: 'n1', to: 'n2', weight: 2 },
      { id: 'e2', from: 'n1', to: 'n3', weight: 6 },
      { id: 'e3', from: 'n2', to: 'n4', weight: 2 },
      { id: 'e4', from: 'n2', to: 'n5', weight: 5 },
      { id: 'e5', from: 'n3', to: 'n5', weight: 3 },
      { id: 'e6', from: 'n3', to: 'n6', weight: 4 },
      { id: 'e7', from: 'n3', to: 'n7', weight: 9 },
      { id: 'e8', from: 'n4', to: 'n5', weight: 1 },
      { id: 'e9', from: 'n4', to: 'n7', weight: 6 },
      { id: 'e10', from: 'n5', to: 'n7', weight: 2 },
      { id: 'e11', from: 'n6', to: 'n7', weight: 3 },
    ],
    startId: 'n1',
    goalId: 'n7',
  };
}

/**
 * Classic 5-node weighted diamond trap:
 * Direct A -> E (cost 10, 1 hop) vs A -> B -> C -> D -> E (cost 5, 4 hops).
 */
export function createDiamondTrapGraph(): GraphData {
  return {
    nodes: [
      { id: 'n1', label: 'A', x: 0.16, y: 0.52 },
      { id: 'n2', label: 'B', x: 0.36, y: 0.22 },
      { id: 'n3', label: 'C', x: 0.52, y: 0.22 },
      { id: 'n4', label: 'D', x: 0.68, y: 0.22 },
      { id: 'n5', label: 'E', x: 0.84, y: 0.52 },
    ],
    edges: [
      { id: 'e1', from: 'n1', to: 'n5', weight: 10 },
      { id: 'e2', from: 'n1', to: 'n2', weight: 1 },
      { id: 'e3', from: 'n2', to: 'n3', weight: 1 },
      { id: 'e4', from: 'n3', to: 'n4', weight: 2 },
      { id: 'e5', from: 'n4', to: 'n5', weight: 1 },
      { id: 'e6', from: 'n2', to: 'n5', weight: 8 },
    ],
    startId: 'n1',
    goalId: 'n5',
  };
}

export function createEmptyGraph(): GraphData {
  return {
    nodes: [
      { id: 'n1', label: 'A', x: 0.22, y: 0.5 },
      { id: 'n2', label: 'B', x: 0.78, y: 0.5 },
    ],
    edges: [],
    startId: 'n1',
    goalId: 'n2',
  };
}

export function generateGraphPreset(preset: GraphPresetId): GraphData {
  switch (preset) {
    case 'classicExam':
      return createClassicExamGraph();
    case 'diamondTrap':
      return createDiamondTrapGraph();
    case 'empty':
      return createEmptyGraph();
  }
}
