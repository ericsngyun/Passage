// HUD: score, combo, level, input buffer — all canvas-drawn
import type { GameState } from '../game/state';
import { getPlayerY } from './player';

export function drawHUD(ctx: CanvasRenderingContext2D, gs: GameState, canvasW: number, canvasH: number) {
  ctx.save();
  ctx.font = '9px "Space Mono", monospace';

  // Score — top left
  ctx.fillStyle = 'rgba(0,255,200,0.5)';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${gs.score}`, 16, 24);

  // Level — top right
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(180,120,255,0.5)';
  ctx.fillText(`LEVEL ${gs.level}`, canvasW - 16, 24);

  // Combo — below score if active
  if (gs.combo > 1) {
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,60,180,0.8)';
    ctx.fillText(`×${gs.combo} COMBO`, 16, 40);
  }

  // Input buffer — below player
  if (gs.inputBuffer.length > 0) {
    const playerY = getPlayerY(canvasH);
    ctx.font = 'bold 13px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,255,200,0.85)';
    ctx.fillText(gs.inputBuffer, canvasW / 2, playerY + 28);

    // Underline
    const tw = ctx.measureText(gs.inputBuffer).width;
    ctx.strokeStyle = 'rgba(255,60,180,0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(canvasW / 2 - tw / 2, playerY + 32);
    ctx.lineTo(canvasW / 2 + tw / 2, playerY + 32);
    ctx.stroke();
  }

  ctx.restore();
}
