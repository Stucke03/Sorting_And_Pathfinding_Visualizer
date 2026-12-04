import React from 'react';
import {
  AlgorithmMeta,
  GraphFrame,
  GraphTraceResult,
  PathFrame,
  PathTraceResult,
  PlaygroundMode,
  SortFrame,
} from '../types/visualizer';

interface TelemetryStripProps {
  mode: PlaygroundMode;
  meta: AlgorithmMeta;
  stepIndex: number;
  totalSteps: number;
  pathFrame: PathFrame;
  pathTrace: PathTraceResult | null;
  graphFrame: GraphFrame;
  graphTrace: GraphTraceResult | null;
  sortFrame: SortFrame;
}

export const TelemetryStrip: React.FC<TelemetryStripProps> = ({
  mode,
  meta,
  stepIndex,
  totalSteps,
  pathFrame,
  pathTrace,
  graphFrame,
  graphTrace,
  sortFrame,
}) => {
  const isComplete = totalSteps > 0 && stepIndex >= totalSteps;

  const activeFrame = mode === 'graph' ? graphFrame : pathFrame;
  const activeTrace = mode === 'graph' ? graphTrace : pathTrace;

  let pathStatusLabel = 'Ready';
  let pathStatusClass = 'status-badge';
  if (mode === 'pathfinding' || mode === 'graph') {
    if (stepIndex === 0) {
      pathStatusLabel =
        mode === 'graph'
          ? 'Ready — Build graph or press Visualize'
          : 'Ready — Draw walls or press Visualize';
    } else if (!isComplete) {
      pathStatusLabel = 'Stepping…';
    } else if (activeTrace && !activeTrace.found) {
      pathStatusLabel = 'Target Unreachable';
      pathStatusClass = 'status-badge unreachable';
    } else if (
      meta.id === 'bfs' &&
      activeTrace &&
      activeTrace.totalCost > activeTrace.pathLength
    ) {
      pathStatusLabel = 'Suboptimal Weighted Path (BFS ignores weights)';
      pathStatusClass = 'status-badge suboptimal';
    } else {
      pathStatusLabel = meta.weighted ? 'Optimal Weighted Path Found' : 'Shortest Path Found';
      pathStatusClass = 'status-badge optimal';
    }
  }

  return (
    <footer className="panel telemetry-strip">
      <div className="telemetry-metrics">
        {mode === 'pathfinding' || mode === 'graph' ? (
          <>
            <div className="metric-cards">
              <div className="metric-item">
                <span className="metric-label">Visited Nodes</span>
                <span className="metric-value mono-num">{activeFrame.visitedSoFar}</span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Frontier Size</span>
                <span className="metric-value mono-num">{activeFrame.frontierCount}</span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Path Length (Hops)</span>
                <span className="metric-value mono-num">{activeFrame.pathLengthSoFar}</span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Total Cost (Weights)</span>
                <span className="metric-value mono-num">{activeFrame.costSoFar}</span>
              </div>
            </div>
            <span className={pathStatusClass}>{pathStatusLabel}</span>
          </>
        ) : (
          <>
            <div className="metric-cards">
              <div className="metric-item">
                <span className="metric-label">Comparisons</span>
                <span className="metric-value mono-num">{sortFrame.comparisonsSoFar}</span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Array Writes</span>
                <span className="metric-value mono-num">{sortFrame.writesSoFar}</span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Array Size</span>
                <span className="metric-value mono-num">{sortFrame.values.length}</span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Active Subarray</span>
                <span className="metric-value mono-num">
                  {sortFrame.activeRange
                    ? `[${sortFrame.activeRange[0]}..${sortFrame.activeRange[1]}]`
                    : '—'}
                </span>
              </div>
            </div>
            <span className={`status-badge ${isComplete ? 'optimal' : ''}`}>
              {stepIndex === 0
                ? 'Ready — Press Visualize'
                : isComplete
                  ? 'Array Sorted'
                  : 'Sorting…'}
            </span>
          </>
        )}
      </div>

      <div className="telemetry-meta">
        <div className="algo-summary-wrap">
          <span className="complexity-badge mono-num">Time: {meta.timeComplexity}</span>
          <span className="complexity-badge mono-num">Space: {meta.spaceComplexity}</span>
          <span>{meta.summary}</span>
        </div>

        <div className="legend-list" aria-label="Color key">
          {mode === 'pathfinding' || mode === 'graph' ? (
            <>
              <span className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: '#10B981' }} />
                Start
              </span>
              <span className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: '#F43F5E' }} />
                Goal
              </span>
              <span className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: '#38BDF8' }} />
                Frontier
              </span>
              <span className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: '#14B8A6' }} />
                Visited
              </span>
              <span className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: '#F59E0B' }} />
                {mode === 'graph' ? 'Optimal Path' : 'Path / Weight (5x)'}
              </span>
            </>
          ) : (
            <>
              <span className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: '#38BDF8' }} />
                Comparing
              </span>
              <span className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: '#F43F5E' }} />
                Swap / Write
              </span>
              <span className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: '#F59E0B' }} />
                Pivot
              </span>
              <span className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: '#10B981' }} />
                Sorted
              </span>
            </>
          )}
        </div>
      </div>
    </footer>
  );
};
