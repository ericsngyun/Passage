// Shared visual effect utilities + screen-wide post-processing

export function drawGlowText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  glowRadius: number = 6,
) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = glowRadius;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.shadowBlur = 0;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function shakeOffset(timer: number, intensity: number): { dx: number; dy: number } {
  if (timer <= 0) return { dx: 0, dy: 0 };
  const t = timer * 40;
  return {
    dx: Math.sin(t * 7.3) * intensity * timer * 3,
    dy: Math.cos(t * 5.1) * intensity * timer * 3,
  };
}

export function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function easeInCubic(t: number): number {
  return t * t * t;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export class SmoothCounter {
  current: number;
  target: number;
  speed: number;

  constructor(initial: number = 0, speed: number = 8) {
    this.current = initial;
    this.target = initial;
    this.speed = speed;
  }

  set(value: number) {
    this.target = value;
  }

  tick(dt: number) {
    this.current += (this.target - this.current) * Math.min(1, this.speed * dt);
  }

  get value(): number {
    return Math.round(this.current);
  }
}

// --- Screen-wide post-processing effects ---

// Scanlines overlay
export function drawScanlines(ctx: CanvasRenderingContext2D, canvasW: number, canvasH: number, intensity: number = 0.04) {
  if (intensity <= 0) return;
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${intensity})`;
  for (let y = 0; y < canvasH; y += 3) {
    ctx.fillRect(0, y, canvasW, 1);
  }
  ctx.restore();
}

// Vignette — darkens screen edges
export function drawVignette(ctx: CanvasRenderingContext2D, canvasW: number, canvasH: number, strength: number = 0.4) {
  const cx = canvasW / 2;
  const cy = canvasH / 2;
  const radius = Math.max(canvasW, canvasH) * 0.7;
  const grad = ctx.createRadialGradient(cx, cy, radius * 0.3, cx, cy, radius);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvasW, canvasH);
}

// Danger border — red pulsing edges when in danger
export function drawDangerBorder(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  dangerLevel: number,
  time: number,
) {
  if (dangerLevel <= 0.1) return;

  const pulse = 0.5 + 0.5 * Math.sin(time * (4 + dangerLevel * 8));
  const alpha = dangerLevel * 0.3 * pulse;

  // Top/bottom
  let grad = ctx.createLinearGradient(0, 0, 0, 80);
  grad.addColorStop(0, `rgba(255,30,30,${alpha})`);
  grad.addColorStop(1, 'rgba(255,30,30,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvasW, 80);

  grad = ctx.createLinearGradient(0, canvasH, 0, canvasH - 80);
  grad.addColorStop(0, `rgba(255,30,30,${alpha})`);
  grad.addColorStop(1, 'rgba(255,30,30,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, canvasH - 80, canvasW, 80);

  // Left/right
  grad = ctx.createLinearGradient(0, 0, 60, 0);
  grad.addColorStop(0, `rgba(255,30,30,${alpha * 0.5})`);
  grad.addColorStop(1, 'rgba(255,30,30,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 60, canvasH);

  grad = ctx.createLinearGradient(canvasW, 0, canvasW - 60, 0);
  grad.addColorStop(0, `rgba(255,30,30,${alpha * 0.5})`);
  grad.addColorStop(1, 'rgba(255,30,30,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(canvasW - 60, 0, 60, canvasH);
}

// Kill flash — white flash that fades
export function drawKillFlash(ctx: CanvasRenderingContext2D, canvasW: number, canvasH: number, timer: number, maxTime: number) {
  if (timer <= 0) return;
  const alpha = 0.08 * (timer / maxTime);
  ctx.fillStyle = `rgba(200,220,255,${alpha})`;
  ctx.fillRect(0, 0, canvasW, canvasH);
}
