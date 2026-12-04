export type PlaygroundMode = 'pathfinding' | 'graph' | 'sorting';
export type PathAlgorithmId = 'astar' | 'dijkstra' | 'bfs';
export type SortAlgorithmId = 'quicksort' | 'mergesort';
export type GraphTool = 'move' | 'addNode' | 'addEdge' | 'setStart' | 'setGoal' | 'delete';

export type CellType = 'empty' | 'wall' | 'weight';
export type BrushTool = 'wall' | 'weight' | 'erase';

export type GridSizePresetId = 'exam' | 'standard' | 'large';

export const GRID_SIZES: Record<
  GridSizePresetId,
  { label: string; rows: number; cols: number }
> = {
  exam: { label: 'Exam 9×15', rows: 9, cols: 15 },
  standard: { label: 'Mid 15×29', rows: 15, cols: 29 },
  large: { label: 'Large 23×47', rows: 23, cols: 47 },
};

export const GRID_ROWS = GRID_SIZES.exam.rows;
export const GRID_COLS = GRID_SIZES.exam.cols;
export const EMPTY_COST = 1;
export const WEIGHT_COST = 5;

export interface GridPos {
  row: number;
  col: number;
}

export interface GridBoard {
  rows: number;
  cols: number;
  cells: CellType[][];
  start: GridPos;
  goal: GridPos;
}

export type PathStep =
  | { type: 'enqueue'; pos: GridPos; g: number; f: number }
  | { type: 'visit'; pos: GridPos; g: number }
  | { type: 'path'; pos: GridPos; costSoFar: number };

export interface PathTraceResult {
  steps: PathStep[];
  found: boolean;
  visitedCount: number;
  pathLength: number; // Number of edges in final path (0 if not found)
  totalCost: number; // Sum of edge traversal costs (0 if not found)
}

export const enum CellVisualState {
  Unvisited = 0,
  Frontier = 1,
  Visited = 2,
  Path = 3,
}

export interface PathFrame {
  visualStates: Uint8Array; // Length = rows * cols; indexed by row * cols + col
  pathNodes: GridPos[]; // Ordered path coordinates revealed up to current step
  activePos: GridPos | null;
  visitedSoFar: number;
  frontierCount: number;
  pathLengthSoFar: number;
  costSoFar: number;
}

export type SortStep =
  | { type: 'compare'; indices: [number, number]; pivotIndex?: number; range?: [number, number] }
  | { type: 'swap'; indices: [number, number]; pivotIndex?: number; range?: [number, number] }
  | {
      type: 'overwrite';
      index: number;
      value: number;
      compareIndices?: [number, number];
      range?: [number, number];
    }
  | { type: 'markSorted'; indices: number[] };

export interface SortTraceResult {
  steps: SortStep[];
  comparisons: number;
  writes: number;
}

export const enum BarVisualState {
  Default = 0,
  Comparing = 1,
  Mutating = 2,
  Pivot = 3,
  Sorted = 4,
}

export interface SortFrame {
  values: number[];
  barStates: Uint8Array;
  activeRange: [number, number] | null;
  comparisonsSoFar: number;
  writesSoFar: number;
}

export interface AlgorithmMeta {
  id: PathAlgorithmId | SortAlgorithmId;
  name: string;
  timeComplexity: string;
  spaceComplexity: string;
  weighted: boolean;
  optimal: boolean;
  summary: string;
}

export interface GraphNode {
  id: string;
  label: string;
  /** Normalized coordinates in [0, 1] relative to canvas stage */
  x: number;
  y: number;
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  weight: number;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
  startId: string | null;
  goalId: string | null;
}

export type GraphStep =
  | { type: 'enqueue'; nodeId: string; g: number; f: number; viaEdgeId?: string }
  | { type: 'visit'; nodeId: string; g: number }
  | { type: 'path'; nodeId: string; edgeId?: string; costSoFar: number };

export interface GraphTraceResult {
  steps: GraphStep[];
  found: boolean;
  visitedCount: number;
  pathLength: number;
  totalCost: number;
}

export interface GraphFrame {
  nodeStates: Record<string, CellVisualState>;
  nodeDistances: Record<string, number>;
  activeNodeId: string | null;
  activeEdgeIds: Set<string>;
  pathNodeIds: string[];
  pathEdgeIds: Set<string>;
  visitedSoFar: number;
  frontierCount: number;
  pathLengthSoFar: number;
  costSoFar: number;
}
