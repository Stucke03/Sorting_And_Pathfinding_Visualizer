import React, { useEffect, useRef, useState } from 'react';
import { syncCanvasSize } from '../canvas/dpiCanvas';
import {
  PixelPoint,
  drawGraph,
  hitTestEdge,
  hitTestNode,
  pixelToNormalized,
} from '../canvas/drawGraph';
import { GraphData, GraphFrame, GraphTool } from '../types/visualizer';

interface GraphCanvasViewProps {
  graph: GraphData;
  frame: GraphFrame;
  tool: GraphTool;
  edgeWeight: number;
  onMoveNode: (nodeId: string, x: number, y: number) => void;
  onAddNode: (x: number, y: number) => void;
  onToggleOrUpdateEdge: (fromId: string, toId: string, weight: number) => void;
  onSetEndpoint: (kind: 'start' | 'goal', nodeId: string) => void;
  onDeleteNode: (nodeId: string) => void;
  onDeleteEdge: (edgeId: string) => void;
}

export const GraphCanvasView: React.FC<GraphCanvasViewProps> = ({
  graph,
  frame,
  tool,
  edgeWeight,
  onMoveNode,
  onAddNode,
  onToggleOrUpdateEdge,
  onSetEndpoint,
  onDeleteNode,
  onDeleteEdge,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingNodeIdRef = useRef<string | null>(null);
  const [pendingEdge, setPendingEdge] = useState<{
    fromId: string;
    cursor: PixelPoint;
  } | null>(null);

  useEffect(() => {
    if (tool !== 'addEdge' && pendingEdge) {
      setPendingEdge(null);
    }
  }, [tool, pendingEdge]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const render = () => {
      const rect = container.getBoundingClientRect();
      const ctx = syncCanvasSize(canvas, rect.width, rect.height);
      if (ctx) {
        drawGraph(ctx, rect.width, rect.height, graph, frame, pendingEdge);
      }
    };

    render();
    const observer = new ResizeObserver(render);
    observer.observe(container);
    return () => observer.disconnect();
  }, [graph, frame, pendingEdge]);

  function getLocalCoords(
    e: React.PointerEvent<HTMLCanvasElement>
  ): { x: number; y: number; width: number; height: number } | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      width: rect.width,
      height: rect.height,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>): void {
    const coords = getLocalCoords(e);
    if (!coords) return;
    const { x, y, width, height } = coords;
    const hitNode = hitTestNode(x, y, graph, width, height);

    if (tool === 'move') {
      if (hitNode) {
        draggingNodeIdRef.current = hitNode.id;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      return;
    }

    if (tool === 'addNode') {
      if (!hitNode) {
        const norm = pixelToNormalized(x, y, width, height);
        onAddNode(norm.x, norm.y);
      }
      return;
    }

    if (tool === 'addEdge') {
      if (!hitNode) {
        // Clicking an existing edge updates its weight to the active edgeWeight
        const hitEdge = hitTestEdge(x, y, graph, width, height);
        if (hitEdge && !pendingEdge) {
          onToggleOrUpdateEdge(hitEdge.from, hitEdge.to, edgeWeight);
        } else {
          setPendingEdge(null);
        }
        return;
      }

      if (!pendingEdge) {
        setPendingEdge({ fromId: hitNode.id, cursor: { x, y } });
      } else if (pendingEdge.fromId === hitNode.id) {
        setPendingEdge(null);
      } else {
        onToggleOrUpdateEdge(pendingEdge.fromId, hitNode.id, edgeWeight);
        setPendingEdge(null);
      }
      return;
    }

    if (tool === 'setStart') {
      if (hitNode) onSetEndpoint('start', hitNode.id);
      return;
    }

    if (tool === 'setGoal') {
      if (hitNode) onSetEndpoint('goal', hitNode.id);
      return;
    }

    if (tool === 'delete') {
      if (hitNode) {
        onDeleteNode(hitNode.id);
        return;
      }
      const hitEdge = hitTestEdge(x, y, graph, width, height);
      if (hitEdge) {
        onDeleteEdge(hitEdge.id);
      }
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>): void {
    const coords = getLocalCoords(e);
    if (!coords) return;
    const { x, y, width, height } = coords;

    if (draggingNodeIdRef.current) {
      const norm = pixelToNormalized(x, y, width, height);
      onMoveNode(draggingNodeIdRef.current, norm.x, norm.y);
      return;
    }

    if (pendingEdge) {
      setPendingEdge((prev) => (prev ? { ...prev, cursor: { x, y } } : null));
    }
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>): void {
    if (draggingNodeIdRef.current) {
      draggingNodeIdRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  }

  const cursorStyle =
    tool === 'move' ? 'grab' : tool === 'delete' ? 'not-allowed' : 'crosshair';

  return (
    <div ref={containerRef} className="canvas-stage">
      <canvas
        ref={canvasRef}
        id="graph-canvas"
        className="visualizer-canvas"
        style={{ cursor: cursorStyle }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />
    </div>
  );
};
