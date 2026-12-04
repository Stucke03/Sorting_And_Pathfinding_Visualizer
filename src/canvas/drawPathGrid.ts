import { CellVisualState, GridBoard, GridPos, PathFrame } from '../types/visualizer';

export interface GridMetrics {
  cellSize: number;
  offsetX: number;
  offsetY: number;
  gridWidth: number;
  gridHeight: number;
}

export function computeGridMetrics(
  width: number,
  height: number,
  rows: number,
  cols: number
): GridMetrics {
  const cellSize = Math.max(
    4,
    Math.floor(Math.min((width - 16) / cols, (height - 16) / rows))
  );
  const gridWidth = cellSize * cols;
  const gridHeight = cellSize * rows;
  const offsetX = Math.floor((width - gridWidth) / 2);
  const offsetY = Math.floor((height - gridHeight) / 2);

  return { cellSize, offsetX, offsetY, gridWidth, gridHeight };
}

export function pixelToGridPos(
  x: number,
  y: number,
  width: number,
  height: number,
  rows: number,
  cols: number
): GridPos | null {
  const { cellSize, offsetX, offsetY } = computeGridMetrics(width, height, rows, cols);
  const col = Math.floor((x - offsetX) / cellSize);
  const row = Math.floor((y - offsetY) / cellSize);

  if (row < 0 || row >= rows || col < 0 || col >= cols) {
    return null;
  }
  return { row, col };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
}

export function drawPathGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  board: GridBoard,
  frame: PathFrame
): void {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#12151C';
  ctx.fillRect(0, 0, width, height);

  const { rows, cols, cells, start, goal } = board;
  const { cellSize, offsetX, offsetY, gridWidth, gridHeight } = computeGridMetrics(
    width,
    height,
    rows,
    cols
  );

  // Subtle grid hairlines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let r = 0; r <= rows; r++) {
    const y = offsetY + r * cellSize + 0.5;
    ctx.moveTo(offsetX, y);
    ctx.lineTo(offsetX + gridWidth, y);
  }
  for (let c = 0; c <= cols; c++) {
    const x = offsetX + c * cellSize + 0.5;
    ctx.moveTo(x, offsetY);
    ctx.lineTo(x, offsetY + gridHeight);
  }
  ctx.stroke();

  const pad = Math.min(1.5, cellSize * 0.12);
  const innerSize = Math.max(2, cellSize - pad * 2);
  const cornerRadius = Math.min(3.5, innerSize * 0.22);

  // Draw cells (terrain + search states)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cellType = cells[r][c];
      const visual = frame.visualStates[r * cols + c];
      const x = offsetX + c * cellSize + pad;
      const y = offsetY + r * cellSize + pad;

      if (cellType === 'wall') {
        drawRoundedRect(ctx, x, y, innerSize, innerSize, cornerRadius);
        ctx.fillStyle = '#2A3140';
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(x + 1, y, Math.max(0, innerSize - 2), 1.5);
        continue;
      }

      if (cellType === 'weight') {
        drawRoundedRect(ctx, x, y, innerSize, innerSize, cornerRadius);
        ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
        ctx.fill();
      }

      if (visual === CellVisualState.Visited) {
        drawRoundedRect(ctx, x, y, innerSize, innerSize, cornerRadius);
        ctx.fillStyle = 'rgba(20, 184, 166, 0.24)';
        ctx.fill();
      } else if (visual === CellVisualState.Frontier) {
        drawRoundedRect(ctx, x, y, innerSize, innerSize, cornerRadius);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.fill();
      } else if (visual === CellVisualState.Path) {
        drawRoundedRect(ctx, x, y, innerSize, innerSize, cornerRadius);
        ctx.fillStyle = 'rgba(245, 158, 11, 0.34)';
        ctx.fill();
      }

      // Keep weight terrain diamond visible on top of search overlays
      if (cellType === 'weight') {
        const cx = offsetX + (c + 0.5) * cellSize;
        const cy = offsetY + (r + 0.5) * cellSize;
        const d = Math.max(2.5, cellSize * 0.22);
        ctx.beginPath();
        ctx.moveTo(cx, cy - d);
        ctx.lineTo(cx + d, cy);
        ctx.lineTo(cx, cy + d);
        ctx.lineTo(cx - d, cy);
        ctx.closePath();
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }
  }

  // Continuous directional path polyline
  if (frame.pathNodes.length > 1) {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < frame.pathNodes.length; i++) {
      const node = frame.pathNodes[i];
      const cx = offsetX + (node.col + 0.5) * cellSize;
      const cy = offsetY + (node.row + 0.5) * cellSize;
      if (i === 0) {
        ctx.moveTo(cx, cy);
      } else {
        ctx.lineTo(cx, cy);
      }
    }
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = Math.max(2.5, Math.min(4, cellSize * 0.16));
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  // Active head ring
  if (frame.activePos) {
    const ax = offsetX + (frame.activePos.col + 0.5) * cellSize;
    const ay = offsetY + (frame.activePos.row + 0.5) * cellSize;
    ctx.beginPath();
    ctx.arc(ax, ay, Math.max(3, cellSize * 0.34), 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.9)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  // Start node badge (#10B981 emerald with right chevron)
  {
    const sx = offsetX + start.col * cellSize + pad;
    const sy = offsetY + start.row * cellSize + pad;
    drawRoundedRect(ctx, sx, sy, innerSize, innerSize, cornerRadius);
    ctx.fillStyle = '#10B981';
    ctx.fill();

    const cx = offsetX + (start.col + 0.5) * cellSize;
    const cy = offsetY + (start.row + 0.5) * cellSize;
    const chev = Math.max(2.5, cellSize * 0.22);
    ctx.beginPath();
    ctx.moveTo(cx - chev * 0.55, cy - chev);
    ctx.lineTo(cx + chev * 0.75, cy);
    ctx.lineTo(cx - chev * 0.55, cy + chev);
    ctx.strokeStyle = '#06281E';
    ctx.lineWidth = Math.max(1.8, cellSize * 0.11);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  // Goal node badge (#F43F5E coral-crimson target bullseye)
  {
    const gx = offsetX + goal.col * cellSize + pad;
    const gy = offsetY + goal.row * cellSize + pad;
    drawRoundedRect(ctx, gx, gy, innerSize, innerSize, cornerRadius);
    ctx.fillStyle = '#F43F5E';
    ctx.fill();

    const cx = offsetX + (goal.col + 0.5) * cellSize;
    const cy = offsetY + (goal.row + 0.5) * cellSize;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(2.5, cellSize * 0.25), 0, Math.PI * 2);
    ctx.strokeStyle = '#FFF1F2';
    ctx.lineWidth = Math.max(1.5, cellSize * 0.09);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(1.2, cellSize * 0.09), 0, Math.PI * 2);
    ctx.fillStyle = '#FFF1F2';
    ctx.fill();
  }
}
