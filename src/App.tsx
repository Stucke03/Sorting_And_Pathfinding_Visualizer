import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { runGraphAlgorithm } from './algorithms/graph';
import { PATH_ALGORITHMS, runPathfinding } from './algorithms/pathfinding';
import { SORT_ALGORITHMS, runSorting } from './algorithms/sorting';
import { GraphCanvasView } from './components/GraphCanvasView';
import { PathCanvasView } from './components/PathCanvasView';
import { SortCanvasView } from './components/SortCanvasView';
import { TelemetryStrip } from './components/TelemetryStrip';
import { TopNav } from './components/TopNav';
import { TransportBar } from './components/TransportBar';
import { buildGraphFrame, buildPathFrame, buildSortFrame } from './engine/frameBuilder';
import { PlaybackController, PlaybackSnapshot } from './engine/PlaybackController';
import { ArrayPresetId, generateArrayPreset } from './presets/arrayPresets';
import { GraphPresetId, generateGraphPreset } from './presets/graphPresets';
import {
  GridPresetId,
  createEmptyBoard,
  generateGridPreset,
  getDefaultEndpoints,
} from './presets/gridPresets';
import {
  BrushTool,
  CellType,
  GRID_SIZES,
  GraphData,
  GraphTool,
  GraphTraceResult,
  GridBoard,
  GridPos,
  GridSizePresetId,
  PathAlgorithmId,
  PathTraceResult,
  PlaygroundMode,
  SortAlgorithmId,
  SortTraceResult,
} from './types/visualizer';

function getNextNodeLabel(existingLabels: string[]): string {
  const used = new Set(existingLabels);
  for (let i = 0; i < 26; i++) {
    const ch = String.fromCharCode(65 + i);
    if (!used.has(ch)) return ch;
  }
  let suffix = 1;
  while (used.has(`N${suffix}`)) suffix++;
  return `N${suffix}`;
}

export const App: React.FC = () => {
  const [mode, setMode] = useState<PlaygroundMode>('pathfinding');
  const [pathAlgo, setPathAlgo] = useState<PathAlgorithmId>('astar');
  const [sortAlgo, setSortAlgo] = useState<SortAlgorithmId>('quicksort');
  const [brush, setBrush] = useState<BrushTool>('wall');
  const [gridSize, setGridSize] = useState<GridSizePresetId>('exam');
  const [lastPreset, setLastPreset] = useState<GridPresetId>('weightedFrontier');

  const [board, setBoard] = useState<GridBoard>(() => {
    const { rows, cols } = GRID_SIZES.exam;
    const { start, goal } = getDefaultEndpoints(rows, cols);
    return generateGridPreset('weightedFrontier', rows, cols, start, goal);
  });

  const [graphTool, setGraphTool] = useState<GraphTool>('move');
  const [edgeWeight, setEdgeWeight] = useState<number>(4);
  const [graph, setGraph] = useState<GraphData>(() => generateGraphPreset('classicExam'));

  const [arraySize, setArraySize] = useState<number>(64);
  const [sortValues, setSortValues] = useState<number[]>(() =>
    generateArrayPreset('random', 64)
  );

  const [pathTrace, setPathTrace] = useState<PathTraceResult | null>(null);
  const [graphTrace, setGraphTrace] = useState<GraphTraceResult | null>(null);
  const [sortTrace, setSortTrace] = useState<SortTraceResult | null>(null);

  const controllerRef = useRef<PlaybackController | null>(null);
  if (!controllerRef.current) {
    controllerRef.current = new PlaybackController(120);
  }
  const controller = controllerRef.current;

  const [playback, setPlayback] = useState<PlaybackSnapshot>(() =>
    controller.getSnapshot()
  );

  useEffect(() => {
    const unsub = controller.subscribe(() => {
      setPlayback(controller.getSnapshot());
    });
    return () => {
      unsub();
      controller.destroy();
    };
  }, [controller]);

  const activePathSteps = pathTrace?.steps ?? [];
  const activeGraphSteps = graphTrace?.steps ?? [];
  const activeSortSteps = sortTrace?.steps ?? [];

  const pathFrame = useMemo(
    () => buildPathFrame(board, activePathSteps, mode === 'pathfinding' ? playback.stepIndex : 0),
    [board, activePathSteps, mode, playback.stepIndex]
  );

  const graphFrame = useMemo(
    () => buildGraphFrame(graph, activeGraphSteps, mode === 'graph' ? playback.stepIndex : 0),
    [graph, activeGraphSteps, mode, playback.stepIndex]
  );

  const sortFrame = useMemo(
    () => buildSortFrame(sortValues, activeSortSteps, mode === 'sorting' ? playback.stepIndex : 0),
    [sortValues, activeSortSteps, mode, playback.stepIndex]
  );

  const clearTrace = useCallback(() => {
    setPathTrace(null);
    setGraphTrace(null);
    setSortTrace(null);
    controller.loadTrace(0, false);
  }, [controller]);

  const handleModeChange = useCallback(
    (nextMode: PlaygroundMode) => {
      if (nextMode === mode) return;
      clearTrace();
      setMode(nextMode);
      // Use a comfortable default step speed for Graph mode (8 st/s) vs Grid/Sorting (120 st/s)
      if (nextMode === 'graph' && playback.stepsPerSecond > 30) {
        controller.setSpeed(8);
      } else if (nextMode !== 'graph' && playback.stepsPerSecond < 30) {
        controller.setSpeed(120);
      }
    },
    [mode, clearTrace, playback.stepsPerSecond, controller]
  );

  const handlePathAlgoChange = useCallback(
    (nextAlgo: PathAlgorithmId) => {
      if (nextAlgo === pathAlgo) return;
      clearTrace();
      setPathAlgo(nextAlgo);
    },
    [pathAlgo, clearTrace]
  );

  const handleSortAlgoChange = useCallback(
    (nextAlgo: SortAlgorithmId) => {
      if (nextAlgo === sortAlgo) return;
      clearTrace();
      setSortAlgo(nextAlgo);
    },
    [sortAlgo, clearTrace]
  );

  const handlePaintCell = useCallback(
    (pos: GridPos, targetType: CellType) => {
      if (pathTrace) {
        clearTrace();
      }
      setBoard((prev) => {
        if (prev.cells[pos.row][pos.col] === targetType) return prev;
        const nextCells = prev.cells.map((r, rIdx) =>
          rIdx === pos.row ? r.map((c, cIdx) => (cIdx === pos.col ? targetType : c)) : r
        );
        return { ...prev, cells: nextCells };
      });
    },
    [pathTrace, clearTrace]
  );

  const handleMoveEndpoint = useCallback(
    (kind: 'start' | 'goal', pos: GridPos) => {
      const shouldLiveRecompute =
        pathTrace !== null && !playback.isPlaying && playback.stepIndex > 0;

      setBoard((prev) => {
        const nextCells = prev.cells.map((r, rIdx) =>
          rIdx === pos.row && prev.cells[rIdx][pos.col] === 'wall'
            ? r.map((c, cIdx) => (cIdx === pos.col ? 'empty' : c))
            : r
        );
        const nextBoard: GridBoard = {
          ...prev,
          cells: nextCells,
          start: kind === 'start' ? pos : prev.start,
          goal: kind === 'goal' ? pos : prev.goal,
        };

        if (shouldLiveRecompute) {
          const recomputed = runPathfinding(pathAlgo, nextBoard);
          setPathTrace(recomputed);
          controller.loadTrace(recomputed.steps.length, false);
          controller.seek(recomputed.steps.length);
        } else if (pathTrace) {
          setPathTrace(null);
          controller.loadTrace(0, false);
        }

        return nextBoard;
      });
    },
    [pathTrace, playback.isPlaying, playback.stepIndex, pathAlgo, controller]
  );

  const handleGridPreset = useCallback(
    (preset: GridPresetId) => {
      clearTrace();
      setLastPreset(preset);
      setBoard((prev) =>
        generateGridPreset(preset, prev.rows, prev.cols, prev.start, prev.goal)
      );
    },
    [clearTrace]
  );

  const handleGridSizeChange = useCallback(
    (nextSize: GridSizePresetId) => {
      if (nextSize === gridSize) return;
      clearTrace();
      setGridSize(nextSize);
      const { rows, cols } = GRID_SIZES[nextSize];
      const { start, goal } = getDefaultEndpoints(rows, cols);
      setBoard(generateGridPreset(lastPreset, rows, cols, start, goal));
    },
    [gridSize, clearTrace, lastPreset]
  );

  const handleResetBoard = useCallback(() => {
    clearTrace();
    const { rows, cols } = GRID_SIZES[gridSize];
    const { start, goal } = getDefaultEndpoints(rows, cols);
    setBoard(createEmptyBoard(rows, cols, start, goal));
  }, [clearTrace, gridSize]);

  // Graph builder handlers
  const handleMoveGraphNode = useCallback(
    (nodeId: string, x: number, y: number) => {
      if (graphTrace) clearTrace();
      setGraph((prev) => ({
        ...prev,
        nodes: prev.nodes.map((n) => (n.id === nodeId ? { ...n, x, y } : n)),
      }));
    },
    [graphTrace, clearTrace]
  );

  const handleAddGraphNode = useCallback(
    (x: number, y: number) => {
      if (graphTrace) clearTrace();
      setGraph((prev) => {
        const label = getNextNodeLabel(prev.nodes.map((n) => n.label));
        const id = `n_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        const nextNodes = [...prev.nodes, { id, label, x, y }];
        return {
          ...prev,
          nodes: nextNodes,
          startId: prev.startId ?? id,
          goalId: prev.goalId ?? (nextNodes.length > 1 ? id : null),
        };
      });
    },
    [graphTrace, clearTrace]
  );

  const handleToggleOrUpdateEdge = useCallback(
    (fromId: string, toId: string, weight: number) => {
      if (graphTrace) clearTrace();
      setGraph((prev) => {
        const existingIdx = prev.edges.findIndex(
          (e) =>
            (e.from === fromId && e.to === toId) ||
            (e.from === toId && e.to === fromId)
        );
        if (existingIdx >= 0) {
          const nextEdges = prev.edges.map((e, idx) =>
            idx === existingIdx ? { ...e, weight } : e
          );
          return { ...prev, edges: nextEdges };
        }
        const id = `e_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        return {
          ...prev,
          edges: [...prev.edges, { id, from: fromId, to: toId, weight }],
        };
      });
    },
    [graphTrace, clearTrace]
  );

  const handleSetGraphEndpoint = useCallback(
    (kind: 'start' | 'goal', nodeId: string) => {
      if (graphTrace) clearTrace();
      setGraph((prev) => ({
        ...prev,
        startId: kind === 'start' ? nodeId : prev.startId,
        goalId: kind === 'goal' ? nodeId : prev.goalId,
      }));
    },
    [graphTrace, clearTrace]
  );

  const handleDeleteGraphNode = useCallback(
    (nodeId: string) => {
      if (graphTrace) clearTrace();
      setGraph((prev) => {
        const nextNodes = prev.nodes.filter((n) => n.id !== nodeId);
        const nextEdges = prev.edges.filter(
          (e) => e.from !== nodeId && e.to !== nodeId
        );
        return {
          nodes: nextNodes,
          edges: nextEdges,
          startId: prev.startId === nodeId ? nextNodes[0]?.id ?? null : prev.startId,
          goalId:
            prev.goalId === nodeId
              ? nextNodes[nextNodes.length - 1]?.id ?? null
              : prev.goalId,
        };
      });
    },
    [graphTrace, clearTrace]
  );

  const handleDeleteGraphEdge = useCallback(
    (edgeId: string) => {
      if (graphTrace) clearTrace();
      setGraph((prev) => ({
        ...prev,
        edges: prev.edges.filter((e) => e.id !== edgeId),
      }));
    },
    [graphTrace, clearTrace]
  );

  const handleGraphPreset = useCallback(
    (preset: GraphPresetId) => {
      clearTrace();
      setGraph(generateGraphPreset(preset));
    },
    [clearTrace]
  );

  const handleArraySizeChange = useCallback(
    (nextSize: number) => {
      clearTrace();
      setArraySize(nextSize);
      setSortValues(generateArrayPreset('random', nextSize));
    },
    [clearTrace]
  );

  const handleArrayPreset = useCallback(
    (preset: ArrayPresetId) => {
      clearTrace();
      setSortValues(generateArrayPreset(preset, arraySize));
    },
    [clearTrace, arraySize]
  );

  const ensureTraceLoaded = useCallback(
    (autoPlay: boolean) => {
      if (mode === 'pathfinding') {
        if (!pathTrace) {
          const trace = runPathfinding(pathAlgo, board);
          setPathTrace(trace);
          controller.loadTrace(trace.steps.length, autoPlay);
          return trace.steps.length;
        }
        return pathTrace.steps.length;
      } else if (mode === 'graph') {
        if (!graphTrace) {
          const trace = runGraphAlgorithm(pathAlgo, graph);
          setGraphTrace(trace);
          controller.loadTrace(trace.steps.length, autoPlay);
          return trace.steps.length;
        }
        return graphTrace.steps.length;
      } else {
        if (!sortTrace) {
          const trace = runSorting(sortAlgo, sortValues);
          setSortTrace(trace);
          controller.loadTrace(trace.steps.length, autoPlay);
          return trace.steps.length;
        }
        return sortTrace.steps.length;
      }
    },
    [
      mode,
      pathTrace,
      pathAlgo,
      board,
      graphTrace,
      graph,
      sortTrace,
      sortAlgo,
      sortValues,
      controller,
    ]
  );

  const hasLoadedTrace =
    mode === 'pathfinding'
      ? pathTrace !== null
      : mode === 'graph'
        ? graphTrace !== null
        : sortTrace !== null;

  const handlePlayPause = useCallback(() => {
    if (!hasLoadedTrace) {
      ensureTraceLoaded(true);
    } else {
      controller.togglePlay();
    }
  }, [hasLoadedTrace, ensureTraceLoaded, controller]);

  const handleStepForward = useCallback(() => {
    if (!hasLoadedTrace) {
      ensureTraceLoaded(false);
      controller.stepForward();
    } else {
      controller.stepForward();
    }
  }, [hasLoadedTrace, ensureTraceLoaded, controller]);

  const handleJumpEnd = useCallback(() => {
    if (!hasLoadedTrace) {
      const len = ensureTraceLoaded(false);
      controller.seek(len);
    } else {
      controller.seek(playback.totalSteps);
    }
  }, [hasLoadedTrace, ensureTraceLoaded, controller, playback.totalSteps]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent): void {
      const target = e.target;
      if (
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        (target instanceof HTMLInputElement && target.type !== 'range')
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        handlePlayPause();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        controller.stepBackward();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleStepForward();
      } else if (e.key === 'r' || e.key === 'R') {
        clearTrace();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePlayPause, handleStepForward, controller, clearTrace]);

  const activeMeta =
    mode === 'sorting' ? SORT_ALGORITHMS[sortAlgo] : PATH_ALGORITHMS[pathAlgo];

  return (
    <div className="studio-shell">
      <TopNav
        mode={mode}
        onModeChange={handleModeChange}
        pathAlgo={pathAlgo}
        onPathAlgoChange={handlePathAlgoChange}
        sortAlgo={sortAlgo}
        onSortAlgoChange={handleSortAlgoChange}
        brush={brush}
        onBrushChange={setBrush}
        gridSize={gridSize}
        onGridSizeChange={handleGridSizeChange}
        onGridPreset={handleGridPreset}
        onClearPath={clearTrace}
        onResetBoard={handleResetBoard}
        graphTool={graphTool}
        onGraphToolChange={setGraphTool}
        edgeWeight={edgeWeight}
        onEdgeWeightChange={setEdgeWeight}
        onGraphPreset={handleGraphPreset}
        arraySize={arraySize}
        onArraySizeChange={handleArraySizeChange}
        onArrayPreset={handleArrayPreset}
      />

      <TransportBar
        stepIndex={playback.stepIndex}
        totalSteps={playback.totalSteps}
        isPlaying={playback.isPlaying}
        stepsPerSecond={playback.stepsPerSecond}
        onPlayPause={handlePlayPause}
        onStepBackward={() => controller.stepBackward()}
        onStepForward={handleStepForward}
        onJumpStart={() => controller.reset()}
        onJumpEnd={handleJumpEnd}
        onSeek={(idx) => controller.seek(idx)}
        onSpeedChange={(spd) => controller.setSpeed(spd)}
      />

      <main className="panel canvas-frame">
        {mode === 'pathfinding' ? (
          <PathCanvasView
            board={board}
            frame={pathFrame}
            brush={brush}
            onPaintCell={handlePaintCell}
            onMoveEndpoint={handleMoveEndpoint}
          />
        ) : mode === 'graph' ? (
          <GraphCanvasView
            graph={graph}
            frame={graphFrame}
            tool={graphTool}
            edgeWeight={edgeWeight}
            onMoveNode={handleMoveGraphNode}
            onAddNode={handleAddGraphNode}
            onToggleOrUpdateEdge={handleToggleOrUpdateEdge}
            onSetEndpoint={handleSetGraphEndpoint}
            onDeleteNode={handleDeleteGraphNode}
            onDeleteEdge={handleDeleteGraphEdge}
          />
        ) : (
          <SortCanvasView frame={sortFrame} />
        )}
      </main>

      <TelemetryStrip
        mode={mode}
        meta={activeMeta}
        stepIndex={playback.stepIndex}
        totalSteps={playback.totalSteps}
        pathFrame={pathFrame}
        pathTrace={pathTrace}
        graphFrame={graphFrame}
        graphTrace={graphTrace}
        sortFrame={sortFrame}
      />
    </div>
  );
};

export default App;
