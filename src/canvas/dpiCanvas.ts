export function syncCanvasSize(
  canvas: HTMLCanvasElement,
  widthCss: number,
  heightCss: number
): CanvasRenderingContext2D | null {
  const safeWidth = Math.max(1, Math.floor(widthCss));
  const safeHeight = Math.max(1, Math.floor(heightCss));
  const dpr = window.devicePixelRatio || 1;
  const targetWidth = Math.round(safeWidth * dpr);
  const targetHeight = Math.round(safeHeight * dpr);

  if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
    canvas.width = targetWidth;
    canvas.height = targetHeight;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}
