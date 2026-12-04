import { BarVisualState, SortFrame } from '../types/visualizer';

const BAR_COLORS: Record<number, string> = {
  [BarVisualState.Default]: '#475569',
  [BarVisualState.Comparing]: '#38BDF8',
  [BarVisualState.Mutating]: '#F43F5E',
  [BarVisualState.Pivot]: '#F59E0B',
  [BarVisualState.Sorted]: '#10B981',
};

export function drawSortBars(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frame: SortFrame
): void {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#12151C';
  ctx.fillRect(0, 0, width, height);

  const n = frame.values.length;
  if (n === 0) return;

  const padX = 24;
  const padTop = 32;
  const padBottom = 26;
  const usableWidth = Math.max(40, width - padX * 2);
  const usableHeight = Math.max(40, height - padTop - padBottom);

  const gap = n > 80 ? 1 : 2;
  const barWidth = Math.max(1.5, (usableWidth - gap * (n - 1)) / n);
  const totalBarsWidth = barWidth * n + gap * (n - 1);
  const startX = Math.floor((width - totalBarsWidth) / 2);
  const baselineY = height - padBottom;

  let maxVal = 100;
  for (const v of frame.values) {
    if (v > maxVal) maxVal = v;
  }

  // Active subarray bracket [low .. high]
  if (frame.activeRange) {
    const [low, high] = frame.activeRange;
    const bx1 = startX + low * (barWidth + gap);
    const bx2 = startX + high * (barWidth + gap) + barWidth;
    const by = baselineY + 10;

    ctx.fillStyle = 'rgba(56, 189, 248, 0.06)';
    ctx.fillRect(bx1, padTop - 8, Math.max(2, bx2 - bx1), usableHeight + 12);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(bx1, by - 4);
    ctx.lineTo(bx1, by);
    ctx.lineTo(bx2, by);
    ctx.lineTo(bx2, by - 4);
    ctx.stroke();
  }

  const showLabels = n <= 32 && barWidth >= 14;
  if (showLabels) {
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
  }

  for (let i = 0; i < n; i++) {
    const val = frame.values[i];
    const ratio = val / maxVal;
    const barHeight = Math.max(4, ratio * usableHeight);
    const x = startX + i * (barWidth + gap);
    const y = baselineY - barHeight;
    const state = frame.barStates[i];

    ctx.fillStyle = BAR_COLORS[state] ?? BAR_COLORS[BarVisualState.Default];

    if (barWidth >= 5) {
      const r = Math.min(3, barWidth * 0.25);
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, barHeight, [r, r, 0, 0]);
      ctx.fill();
    } else {
      ctx.fillRect(x, y, barWidth, barHeight);
    }

    if (showLabels) {
      ctx.fillStyle = state === BarVisualState.Default ? '#94A3B8' : '#F1F5F9';
      ctx.fillText(String(val), x + barWidth / 2, y - 4);
    }
  }
}
