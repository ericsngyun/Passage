// Title and game-over overlay screens — canvas-drawn, no HTML
import type { GameState } from '../game/state';

export function drawTitleScreen(ctx: CanvasRenderingContext2D, canvasW: number, canvasH: number, time: number) {
  ctx.save();

  // Title
  ctx.font = 'bold 32px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const pulse = 0.7 + 0.15 * Math.sin(time * 2);
  ctx.fillStyle = `rgba(255,255,255,${pulse.toFixed(3)})`;
  ctx.fillText('PASSAGE', canvasW / 2, canvasH * 0.38);

  // Subtitle
  ctx.font = '11px "Space Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillText('the corridor is the text', canvasW / 2, canvasH * 0.38 + 36);

  // Instructions
  ctx.font = '11px "Space Mono", monospace';
  ctx.fillStyle = `rgba(255,255,255,${(0.3 + 0.15 * Math.sin(time * 3)).toFixed(3)})`;
  ctx.fillText('type to begin', canvasW / 2, canvasH * 0.62);

  ctx.font = '9px "Space Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillText('type words to destroy them — expand the passage', canvasW / 2, canvasH * 0.62 + 24);
  ctx.fillText('miss words — walls close in — you die', canvasW / 2, canvasH * 0.62 + 40);

  ctx.restore();
}

export function drawGameOverScreen(ctx: CanvasRenderingContext2D, gs: GameState, canvasW: number, canvasH: number, time: number) {
  ctx.save();

  // Dim overlay
  ctx.fillStyle = 'rgba(3,4,8,0.7)';
  ctx.fillRect(0, 0, canvasW, canvasH);

  // GAME OVER
  ctx.font = 'bold 28px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('PASSAGE CLOSED', canvasW / 2, canvasH * 0.35);

  // Stats
  ctx.font = '11px "Space Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillText(`SCORE  ${gs.score}`, canvasW / 2, canvasH * 0.48);
  ctx.fillText(`LEVEL  ${gs.level}`, canvasW / 2, canvasH * 0.48 + 20);
  ctx.fillText(`MAX COMBO  ${gs.maxCombo}`, canvasW / 2, canvasH * 0.48 + 40);
  ctx.fillText(`TIME  ${Math.floor(gs.playTime)}s`, canvasW / 2, canvasH * 0.48 + 60);

  // Restart prompt
  const pulse = 0.3 + 0.2 * Math.sin(time * 3);
  ctx.fillStyle = `rgba(255,255,255,${pulse.toFixed(3)})`;
  ctx.fillText('press any key to restart', canvasW / 2, canvasH * 0.72);

  ctx.restore();
}
