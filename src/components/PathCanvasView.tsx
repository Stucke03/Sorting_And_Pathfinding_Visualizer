import React, { useEffect, useRef } from 'react';
import { syncCanvasSize } from '../canvas/dpiCanvas';
import { drawPathGrid, pixelToGridPos } from '../canvas/drawPathGrid';
import { BrushTool, CellType, GridBoard, GridPos, PathFrame } from '../types/visualizer';

interface PathCanvasViewProps {
  board: GridBoard;
  frame: PathFrame;
  brush: BrushTool;
  onPaintCell: (pos: GridPos, targetType: CellType) => void;
  onMoveEndpoint: (kind: 'start' | 'goal', pos: GridPos) => void;
}

type DragMode =
  | { kind: 'start' }
  | { kind: 'goal' }
  | { kind: 'paint'; targetType: CellType };

export const PathCanvasView: React.FC<PathCanvasViewProps> = ({
  board,
  frame,
  brush,
  onPaintCell,
  onMoveEndpoint,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef<{ width: number; height: number }>({ width: 800, height: 440 });
  const dragModeRef = useRef<DragMode | null>(null);
  const lastCellKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const render = () => {
      const rect = container.getBoundingClientRect();
      sizeRef.current = { width: rect.width, height: rect.height };
      const ctx = syncCanvasSize(canvas, rect.width, rect.height);
      if (ctx) {
        drawPathGrid(ctx, rect.width, rect.height, board, frame);
      }
    };

    render();
    const observer = new ResizeObserver(render);
    observer.observe(container);
    return () => observer.disconnect();
  }, [board, frame]);

  function getPosFromPointerEvent(e: React.PointerEvent<HTMLCanvasElement>): GridPos | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    return pixelToGridPos(x, y, rect.width, rect.height, board.rows, board.cols);
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>): void {
    const pos = getPosFromPointerEvent(e);
    if (!pos) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    lastCellKeyRef.current = `${pos.row}:${pos.col}`;

    if (pos.row === board.start.row && pos.col === board.start.col) {
      dragModeRef.current = { kind: 'start' };
      return;
    }
    if (pos.row === board.goal.row && pos.col === board.goal.col) {
      dragModeRef.current = { kind: 'goal' };
      return;
    }

    const desired: CellType =
      brush === 'erase' ? 'empty' : brush === 'weight' ? 'weight' : 'wall';
    const current = board.cells[pos.row][pos.col];
    const targetType: CellType = current === desired ? 'empty' : desired;

    dragModeRef.current = { kind: 'paint', targetType };
    onPaintCell(pos, targetType);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>): void {
    const mode = dragModeRef.current;
    if (!mode) return;

    const pos = getPosFromPointerEvent(e);
    if (!pos) return;

    const key = `${pos.row}:${pos.col}`;
    if (key === lastCellKeyRef.current) return;
    lastCellKeyRef.current = key;

    if (mode.kind === 'start') {
      if (pos.row === board.goal.row && pos.col === board.goal.col) return;
      onMoveEndpoint('start', pos);
    } else if (mode.kind === 'goal') {
      if (pos.row === board.start.row && pos.col === board.start.col) return;
      onMoveEndpoint('goal', pos);
    } else {
      if (
        (pos.row === board.start.row && pos.col === board.start.col) ||
        (pos.row === board.goal.row && pos.col === board.goal.col)
      ) {
        return;
      }
      onPaintCell(pos, mode.targetType);
    }
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>): void {
    if (dragModeRef.current) {
      dragModeRef.current = null;
      lastCellKeyRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  }

  return (
    <div ref={containerRef} className="canvas-stage">
      <canvas
        ref={canvasRef}
        id="pathfinding-canvas"
        className="visualizer-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />
    </div>
  );
};
