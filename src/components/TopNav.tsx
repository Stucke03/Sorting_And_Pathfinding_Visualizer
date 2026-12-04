import React from 'react';
import { PATH_ALGORITHMS } from '../algorithms/pathfinding';
import { SORT_ALGORITHMS } from '../algorithms/sorting';
import { ArrayPresetId } from '../presets/arrayPresets';
import { GraphPresetId } from '../presets/graphPresets';
import { GridPresetId } from '../presets/gridPresets';
import {
  BrushTool,
  GRID_SIZES,
  GraphTool,
  GridSizePresetId,
  PathAlgorithmId,
  PlaygroundMode,
  SortAlgorithmId,
} from '../types/visualizer';

interface TopNavProps {
  mode: PlaygroundMode;
  onModeChange: (mode: PlaygroundMode) => void;
  pathAlgo: PathAlgorithmId;
  onPathAlgoChange: (algo: PathAlgorithmId) => void;
  sortAlgo: SortAlgorithmId;
  onSortAlgoChange: (algo: SortAlgorithmId) => void;
  brush: BrushTool;
  onBrushChange: (brush: BrushTool) => void;
  gridSize: GridSizePresetId;
  onGridSizeChange: (size: GridSizePresetId) => void;
  onGridPreset: (preset: GridPresetId) => void;
  onClearPath: () => void;
  onResetBoard: () => void;
  graphTool: GraphTool;
  onGraphToolChange: (tool: GraphTool) => void;
  edgeWeight: number;
  onEdgeWeightChange: (weight: number) => void;
  onGraphPreset: (preset: GraphPresetId) => void;
  arraySize: number;
  onArraySizeChange: (size: number) => void;
  onArrayPreset: (preset: ArrayPresetId) => void;
}

const PATH_IDS: PathAlgorithmId[] = ['astar', 'dijkstra', 'bfs'];
const SORT_IDS: SortAlgorithmId[] = ['quicksort', 'mergesort'];
const GRID_SIZE_IDS: GridSizePresetId[] = ['exam', 'standard', 'large'];

const GRAPH_TOOLS: { id: GraphTool; label: string }[] = [
  { id: 'move', label: 'Move' },
  { id: 'addNode', label: '+ Node' },
  { id: 'addEdge', label: '+ Edge' },
  { id: 'setStart', label: 'Start' },
  { id: 'setGoal', label: 'Goal' },
  { id: 'delete', label: 'Delete' },
];

export const TopNav: React.FC<TopNavProps> = ({
  mode,
  onModeChange,
  pathAlgo,
  onPathAlgoChange,
  sortAlgo,
  onSortAlgoChange,
  brush,
  onBrushChange,
  gridSize,
  onGridSizeChange,
  onGridPreset,
  onClearPath,
  onResetBoard,
  graphTool,
  onGraphToolChange,
  edgeWeight,
  onEdgeWeightChange,
  onGraphPreset,
  arraySize,
  onArraySizeChange,
  onArrayPreset,
}) => {
  return (
    <header className="panel top-nav">
      <div className="top-nav-primary">
        <div className="brand-group">
          <h1 className="brand-title">Algorithm Playground</h1>
          <div className="segmented-control" role="tablist" aria-label="Playground mode">
            <button
              id="mode-pathfinding-btn"
              type="button"
              role="tab"
              aria-selected={mode === 'pathfinding'}
              className={`segment-btn ${mode === 'pathfinding' ? 'active' : ''}`}
              onClick={() => onModeChange('pathfinding')}
            >
              Grid
            </button>
            <button
              id="mode-graph-btn"
              type="button"
              role="tab"
              aria-selected={mode === 'graph'}
              className={`segment-btn ${mode === 'graph' ? 'active' : ''}`}
              onClick={() => onModeChange('graph')}
            >
              Graph
            </button>
            <button
              id="mode-sorting-btn"
              type="button"
              role="tab"
              aria-selected={mode === 'sorting'}
              className={`segment-btn ${mode === 'sorting' ? 'active' : ''}`}
              onClick={() => onModeChange('sorting')}
            >
              Sorting
            </button>
          </div>
        </div>

        <div className="algo-pills" role="group" aria-label="Algorithm selector">
          {mode === 'sorting'
            ? SORT_IDS.map((id) => (
                <button
                  key={id}
                  id={`algo-${id}-btn`}
                  type="button"
                  className={`pill-btn ${sortAlgo === id ? 'active' : ''}`}
                  onClick={() => onSortAlgoChange(id)}
                >
                  {SORT_ALGORITHMS[id].name}
                </button>
              ))
            : PATH_IDS.map((id) => (
                <button
                  key={id}
                  id={`algo-${id}-btn`}
                  type="button"
                  className={`pill-btn ${pathAlgo === id ? 'active' : ''}`}
                  onClick={() => onPathAlgoChange(id)}
                >
                  {PATH_ALGORITHMS[id].name}
                </button>
              ))}
        </div>
      </div>

      <div className="top-nav-secondary">
        {mode === 'pathfinding' ? (
          <>
            <div className="control-group">
              <span className="group-label">Brush</span>
              <button
                id="brush-wall-btn"
                type="button"
                className={`tool-btn brush-wall ${brush === 'wall' ? 'active' : ''}`}
                onClick={() => onBrushChange('wall')}
              >
                <span className="swatch swatch-wall" />
                Wall
              </button>
              <button
                id="brush-weight-btn"
                type="button"
                className={`tool-btn brush-weight ${brush === 'weight' ? 'active' : ''}`}
                onClick={() => onBrushChange('weight')}
              >
                <span className="swatch swatch-weight" />
                Weight (5x)
              </button>
              <button
                id="brush-erase-btn"
                type="button"
                className={`tool-btn brush-erase ${brush === 'erase' ? 'active' : ''}`}
                onClick={() => onBrushChange('erase')}
              >
                <span className="swatch swatch-erase" />
                Eraser
              </button>
            </div>

            <div className="control-group">
              <span className="group-label">Size</span>
              {GRID_SIZE_IDS.map((id) => (
                <button
                  key={id}
                  id={`grid-size-${id}-btn`}
                  type="button"
                  className={`tool-btn ${gridSize === id ? 'active' : ''}`}
                  onClick={() => onGridSizeChange(id)}
                >
                  {GRID_SIZES[id].label}
                </button>
              ))}
            </div>

            <div className="control-group">
              <span className="group-label">Presets</span>
              <button
                id="preset-maze-btn"
                type="button"
                className="tool-btn"
                onClick={() => onGridPreset('recursiveMaze')}
              >
                Recursive Maze
              </button>
              <button
                id="preset-weighted-btn"
                type="button"
                className="tool-btn"
                onClick={() => onGridPreset('weightedFrontier')}
              >
                Weighted Frontier
              </button>
              <button
                id="preset-random-walls-btn"
                type="button"
                className="tool-btn"
                onClick={() => onGridPreset('randomWalls')}
              >
                Random Walls
              </button>
              <button
                id="clear-path-btn"
                type="button"
                className="tool-btn"
                onClick={onClearPath}
              >
                Clear Path
              </button>
              <button
                id="reset-board-btn"
                type="button"
                className="tool-btn"
                onClick={onResetBoard}
              >
                Reset Board
              </button>
            </div>
          </>
        ) : mode === 'graph' ? (
          <>
            <div className="control-group">
              <span className="group-label">Tool</span>
              {GRAPH_TOOLS.map((t) => (
                <button
                  key={t.id}
                  id={`graph-tool-${t.id}-btn`}
                  type="button"
                  className={`tool-btn ${graphTool === t.id ? 'active' : ''}`}
                  onClick={() => onGraphToolChange(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="control-group">
              <span className="group-label">Edge Wt</span>
              <button
                id="graph-weight-dec-btn"
                type="button"
                className="tool-btn"
                onClick={() => onEdgeWeightChange(Math.max(1, edgeWeight - 1))}
                aria-label="Decrease edge weight"
              >
                -
              </button>
              <span
                className="mono-num"
                style={{ minWidth: 24, textAlign: 'center', fontSize: '0.82rem' }}
              >
                {edgeWeight}
              </span>
              <button
                id="graph-weight-inc-btn"
                type="button"
                className="tool-btn"
                onClick={() => onEdgeWeightChange(Math.min(20, edgeWeight + 1))}
                aria-label="Increase edge weight"
              >
                +
              </button>
            </div>

            <div className="control-group">
              <span className="group-label">Presets</span>
              <button
                id="preset-graph-exam-btn"
                type="button"
                className="tool-btn"
                onClick={() => onGraphPreset('classicExam')}
              >
                Exam Graph
              </button>
              <button
                id="preset-graph-diamond-btn"
                type="button"
                className="tool-btn"
                onClick={() => onGraphPreset('diamondTrap')}
              >
                Diamond Trap
              </button>
              <button
                id="clear-path-btn"
                type="button"
                className="tool-btn"
                onClick={onClearPath}
              >
                Clear Path
              </button>
              <button
                id="preset-graph-empty-btn"
                type="button"
                className="tool-btn"
                onClick={() => onGraphPreset('empty')}
              >
                New Graph
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="control-group">
              <label htmlFor="array-size-slider" className="size-control">
                <span className="group-label">Array Size</span>
                <input
                  id="array-size-slider"
                  type="range"
                  min={16}
                  max={128}
                  step={4}
                  value={arraySize}
                  onChange={(e) => onArraySizeChange(Number(e.target.value))}
                  className="range-slider"
                  style={{ width: 140 }}
                />
                <span className="mono-num" style={{ minWidth: 28 }}>
                  {arraySize}
                </span>
              </label>
            </div>

            <div className="control-group">
              <span className="group-label">Distribution</span>
              <button
                id="preset-array-random-btn"
                type="button"
                className="tool-btn"
                onClick={() => onArrayPreset('random')}
              >
                Random
              </button>
              <button
                id="preset-array-nearly-btn"
                type="button"
                className="tool-btn"
                onClick={() => onArrayPreset('nearlySorted')}
              >
                Nearly Sorted
              </button>
              <button
                id="preset-array-reversed-btn"
                type="button"
                className="tool-btn"
                onClick={() => onArrayPreset('reversed')}
              >
                Reversed
              </button>
              <button
                id="preset-array-unique-btn"
                type="button"
                className="tool-btn"
                onClick={() => onArrayPreset('fewUnique')}
              >
                Few Unique
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
};
