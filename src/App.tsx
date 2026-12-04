import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PATH_ALGORITHMS, runPathfinding } from './algorithms/pathfinding';
import { SORT_ALGORITHMS, runSorting } from './algorithms/sorting';
import { PathCanvasView } from './components/PathCanvasView';
import { SortCanvasView } from './components/SortCanvasView';
import { TelemetryStrip } from './components/TelemetryStrip';
import { TopNav } from './components/TopNav';
import { TransportBar } from './components/TransportBar';
import { buildPathFrame, buildSortFrame } from './engine/frameBuilder';
import { PlaybackController, PlaybackSnapshot } from './engine/PlaybackController';
import { ArrayPresetId, generateArrayPreset } from './presets/arrayPresets';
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
  GridBoard,
  GridPos,
  GridSizePresetId,
  PathAlgorithmId,
  PathTraceResult,
  PlaygroundMode,
  SortAlgorithmId,
  SortTraceResult,
} from './types/visualizer';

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
  const [arraySize, setArraySize] = useState<number>(64);
  const [sortValues, setSortValues] = useState<number[]>(() =>
    generateArrayPreset('random', 64)
  );

  const [pathTrace, setPathTrace] = useState<PathTraceResult | null>(null);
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
  const activeSortSteps = sortTrace?.steps ?? [];

  const pathFrame = useMemo(
    () => buildPathFrame(board, activePathSteps, mode === 'pathfinding' ? playback.stepIndex : 0),
    [board, activePathSteps, mode, playback.stepIndex]
  );

  const sortFrame = useMemo(
    () => buildSortFrame(sortValues, activeSortSteps, mode === 'sorting' ? playback.stepIndex : 0),
    [sortValues, activeSortSteps, mode, playback.stepIndex]
  );

  const clearTrace = useCallback(() => {
    setPathTrace(null);
    setSortTrace(null);
    controller.loadTrace(0, false);
  }, [controller]);

  const handleModeChange = useCallback(
    (nextMode: PlaygroundMode) => {
      if (nextMode === mode) return;
      clearTrace();
      setMode(nextMode);
    },
    [mode, clearTrace]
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
    [mode, pathTrace, pathAlgo, board, sortTrace, sortAlgo, sortValues, controller]
  );

  const handlePlayPause = useCallback(() => {
    const hasActiveTrace = mode === 'pathfinding' ? pathTrace !== null : sortTrace !== null;
    if (!hasActiveTrace) {
      ensureTraceLoaded(true);
    } else {
      controller.togglePlay();
    }
  }, [mode, pathTrace, sortTrace, ensureTraceLoaded, controller]);

  const handleStepForward = useCallback(() => {
    const hasActiveTrace = mode === 'pathfinding' ? pathTrace !== null : sortTrace !== null;
    if (!hasActiveTrace) {
      ensureTraceLoaded(false);
      controller.stepForward();
    } else {
      controller.stepForward();
    }
  }, [mode, pathTrace, sortTrace, ensureTraceLoaded, controller]);

  const handleJumpEnd = useCallback(() => {
    const hasActiveTrace = mode === 'pathfinding' ? pathTrace !== null : sortTrace !== null;
    if (!hasActiveTrace) {
      const len = ensureTraceLoaded(false);
      controller.seek(len);
    } else {
      controller.seek(playback.totalSteps);
    }
  }, [mode, pathTrace, sortTrace, ensureTraceLoaded, controller, playback.totalSteps]);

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
    mode === 'pathfinding' ? PATH_ALGORITHMS[pathAlgo] : SORT_ALGORITHMS[sortAlgo];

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
        sortFrame={sortFrame}
      />
    </div>
  );
};

export default App;
