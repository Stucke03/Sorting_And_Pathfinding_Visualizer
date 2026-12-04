import React, { useEffect, useRef } from 'react';
import { syncCanvasSize } from '../canvas/dpiCanvas';
import { drawSortBars } from '../canvas/drawSortBars';
import { SortFrame } from '../types/visualizer';

interface SortCanvasViewProps {
  frame: SortFrame;
}

export const SortCanvasView: React.FC<SortCanvasViewProps> = ({ frame }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const render = () => {
      const rect = container.getBoundingClientRect();
      const ctx = syncCanvasSize(canvas, rect.width, rect.height);
      if (ctx) {
        drawSortBars(ctx, rect.width, rect.height, frame);
      }
    };

    render();
    const observer = new ResizeObserver(render);
    observer.observe(container);
    return () => observer.disconnect();
  }, [frame]);

  return (
    <div ref={containerRef} className="canvas-stage">
      <canvas
        ref={canvasRef}
        id="sorting-canvas"
        className="visualizer-canvas"
        style={{ cursor: 'default' }}
      />
    </div>
  );
};
