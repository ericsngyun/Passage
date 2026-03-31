// Matrix-rain text background — reactive to gameplay events
import { ROW_H, current, ROWS } from '../engine/passage';

const CHAR_POOL = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789.:;!?|/\\<>{}[]()#$%&@*~^+-=_ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DANGER_CHARS = '▓▒░█▄▀■□▪▫◆◇○●◎☆★△▽◁▷♦♢⬡⬢';

const CHAR_W = 9;
const COLUMN_SPEED_MIN = 30;
const COLUMN_SPEED_MAX = 120;

interface RainColumn {
  x: number;
  y: number;
  speed: number;
  chars: string[];
  length: number;
  phase: number;
  brightness: number;
}

interface BgRipple {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  strength: number;
  color: [number, number, number];
}

let columns: RainColumn[] = [];
let ripples: BgRipple[] = [];
let initialized = false;
let lastCanvasW = 0;

function randomChar(danger: number): string {
  if (danger > 0.5 && Math.random() < danger * 0.4) {
    return DANGER_CHARS[Math.floor(Math.random() * DANGER_CHARS.length)];
  }
  return CHAR_POOL[Math.floor(Math.random() * CHAR_POOL.length)];
}

export function initBackground(canvasW: number, _canvasH: number) {
  const numCols = Math.ceil(canvasW / CHAR_W) + 4;
  columns = [];
  for (let i = 0; i < numCols; i++) {
    columns.push(createColumn(i * CHAR_W));
  }
  initialized = true;
  lastCanvasW = canvasW;
  ripples = [];
}

function createColumn(x: number): RainColumn {
  const length = 4 + Math.floor(Math.random() * 16);
  const chars: string[] = [];
  for (let i = 0; i < length; i++) {
    chars.push(randomChar(0));
  }
  return {
    x,
    y: -Math.random() * 600,
    speed: COLUMN_SPEED_MIN + Math.random() * (COLUMN_SPEED_MAX - COLUMN_SPEED_MIN),
    chars,
    length,
    phase: Math.random() * Math.PI * 2,
    brightness: 0.03 + Math.random() * 0.04,
  };
}

// Called when an enemy is destroyed — creates a ripple in the background
export function addBgRipple(x: number, y: number, color: [number, number, number] = [90, 180, 255]) {
  ripples.push({ x, y, age: 0, maxAge: 0.8, strength: 1.0, color });
}

// Called for combo tier-ups — big flash
export function addBgFlash(x: number, y: number, color: [number, number, number] = [240, 200, 90]) {
  ripples.push({ x, y, age: 0, maxAge: 1.2, strength: 2.5, color });
}

export function drawBackground(
  ctx: CanvasRenderingContext2D,
  scrollY: number,
  canvasW: number,
  canvasH: number,
  globalTime: number,
  dangerLevel: number,
) {
  if (!initialized || canvasW !== lastCanvasW) {
    initBackground(canvasW, canvasH);
  }

  const dt = 1 / 60; // approximate frame time

  // Update ripples
  for (let i = ripples.length - 1; i >= 0; i--) {
    ripples[i].age += dt;
    if (ripples[i].age >= ripples[i].maxAge) ripples.splice(i, 1);
  }

  ctx.save();
  ctx.font = '9px "Space Mono", monospace';
  ctx.textBaseline = 'top';

  // Speed up rain based on danger
  const speedMult = 1 + dangerLevel * 2;

  for (const col of columns) {
    // Update position
    col.y += col.speed * speedMult * dt;
    col.phase += dt * 2;

    // Randomly swap characters for flicker effect
    if (Math.random() < 0.03) {
      const idx = Math.floor(Math.random() * col.chars.length);
      col.chars[idx] = randomChar(dangerLevel);
    }

    // Reset column when it goes off screen
    if (col.y - col.length * ROW_H > canvasH) {
      col.y = -col.length * ROW_H - Math.random() * 200;
      col.speed = COLUMN_SPEED_MIN + Math.random() * (COLUMN_SPEED_MAX - COLUMN_SPEED_MIN);
      col.length = 4 + Math.floor(Math.random() * 16);
      col.chars.length = 0;
      for (let i = 0; i < col.length; i++) {
        col.chars.push(randomChar(dangerLevel));
      }
    }

    // Check if column is inside the passage
    const passageRow = Math.floor(Math.abs(col.y / ROW_H + scrollY / ROW_H)) % ROWS;
    const passageW = current[passageRow] || 260;
    const leftEdge = canvasW / 2 - passageW / 2;
    const rightEdge = canvasW / 2 + passageW / 2;
    const insidePassage = col.x > leftEdge - 10 && col.x < rightEdge + 10;

    // Draw each character in the column
    for (let i = 0; i < col.length; i++) {
      const charY = col.y + i * ROW_H;
      if (charY < -ROW_H || charY > canvasH + ROW_H) continue;

      // Base brightness — head of column is brightest
      const headDist = i / col.length;
      let brightness = col.brightness * (1 - headDist * 0.7);

      // Head character is extra bright
      if (i === 0) brightness = Math.min(0.25, brightness * 3);

      // Dim inside passage
      if (insidePassage) brightness *= 0.08;

      // Near-wall glow
      const distToLeft = Math.abs(col.x - leftEdge);
      const distToRight = Math.abs(col.x - rightEdge);
      const distToWall = Math.min(distToLeft, distToRight);
      if (distToWall < 30 && !insidePassage) {
        brightness += 0.06 * (1 - distToWall / 30);
      }

      // Flicker
      const flicker = Math.sin(globalTime * 2 + col.phase + i * 0.5) * 0.008;
      brightness = Math.max(0, brightness + flicker);

      // Ripple influence
      let rippleR = 0, rippleG = 0, rippleB = 0;
      for (const rip of ripples) {
        const dx = col.x - rip.x;
        const dy = charY - rip.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const rippleRadius = rip.age * 400 * rip.strength;
        const ringWidth = 60;
        const ringDist = Math.abs(dist - rippleRadius);
        if (ringDist < ringWidth) {
          const fade = (1 - rip.age / rip.maxAge);
          const ring = (1 - ringDist / ringWidth) * fade * rip.strength * 0.15;
          rippleR += rip.color[0] * ring;
          rippleG += rip.color[1] * ring;
          rippleB += rip.color[2] * ring;
          brightness += ring * 0.5;
        }
      }

      // Color
      let r = 90 + rippleR, g = 180 + rippleG, b = 255 + rippleB;

      // Danger: shift to red
      if (dangerLevel > 0.2) {
        const d = (dangerLevel - 0.2) / 0.8;
        r = r * (1 - d) + 255 * d;
        g = g * (1 - d * 0.8);
        b = b * (1 - d * 0.9);
      }

      r = Math.min(255, Math.floor(r));
      g = Math.min(255, Math.floor(g));
      b = Math.min(255, Math.floor(b));

      ctx.fillStyle = `rgba(${r},${g},${b},${brightness.toFixed(4)})`;
      ctx.fillText(col.chars[i], col.x, charY);
    }
  }

  ctx.restore();
}
