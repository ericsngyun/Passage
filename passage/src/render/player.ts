// Draw the player ship — simple ASCII ▲ centered horizontally
import { ROW_H } from '../engine/passage';

export const PLAYER_ROW_FRACTION = 0.68; // 68% down the screen

let pulsePhase = 0;

export function drawPlayer(ctx: CanvasRenderingContext2D, canvasW: number, canvasH: number, dt: number) {
  pulsePhase += dt * 4;
  const pulse = 0.7 + 0.2 * Math.sin(pulsePhase);

  const playerY = canvasH * PLAYER_ROW_FRACTION;
  const cx = canvasW / 2;

  ctx.save();
  // Neon glow ring
  const glowAlpha = 0.08 + 0.04 * Math.sin(pulsePhase * 1.5);
  ctx.beginPath();
  ctx.arc(cx, playerY, 12, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(0,255,180,${glowAlpha.toFixed(3)})`;
  ctx.fill();

  // Player symbol
  ctx.fillStyle = `rgba(0,255,200,${pulse.toFixed(3)})`;
  ctx.font = 'bold 16px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('◆', cx, playerY);
  ctx.restore();
}

export function getPlayerY(canvasH: number): number {
  return canvasH * PLAYER_ROW_FRACTION;
}

export function getPlayerRow(canvasH: number, _scrollY: number): number {
  const playerY = canvasH * PLAYER_ROW_FRACTION;
  return Math.floor(playerY / ROW_H);
}
