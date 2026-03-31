// Title and game-over overlay screens — canvas-drawn, no HTML
import type { GameState } from '../game/state';
import { drawGlowText } from './effects';

export function drawTitleScreen(ctx: CanvasRenderingContext2D, canvasW: number, canvasH: number, time: number) {
  ctx.save();

  // Dim overlay
  ctx.fillStyle = 'rgba(3,4,8,0.4)';
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Title with glow
  ctx.font = 'bold 36px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const pulse = 0.7 + 0.2 * Math.sin(time * 2);

  // Multiple glow layers
  ctx.shadowColor = `rgba(90,180,255,${pulse * 0.4})`;
  ctx.shadowBlur = 20;
  ctx.fillStyle = `rgba(255,255,255,${pulse.toFixed(3)})`;
  ctx.fillText('PASSAGE', canvasW / 2, canvasH * 0.36);
  ctx.shadowBlur = 0;

  // Decorative lines
  const lineW = 120;
  const lineY = canvasH * 0.36 + 24;
  const lineAlpha = 0.15 + 0.05 * Math.sin(time * 1.5);
  ctx.strokeStyle = `rgba(90,180,255,${lineAlpha})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(canvasW / 2 - lineW, lineY);
  ctx.lineTo(canvasW / 2 + lineW, lineY);
  ctx.stroke();

  // Subtitle
  ctx.font = '11px "Space Mono", monospace';
  ctx.fillStyle = 'rgba(90,180,255,0.4)';
  ctx.fillText('the corridor is the text', canvasW / 2, canvasH * 0.36 + 42);

  // Instructions — animated typing cursor
  const cursorBlink = Math.sin(time * 4) > 0 ? '|' : ' ';
  ctx.font = '12px "Space Mono", monospace';
  ctx.fillStyle = `rgba(255,255,255,${(0.35 + 0.2 * Math.sin(time * 3)).toFixed(3)})`;
  ctx.fillText(`type to begin${cursorBlink}`, canvasW / 2, canvasH * 0.58);

  // Gameplay rules — staggered fade
  ctx.font = '9px "Space Mono", monospace';
  const rules = [
    'type words to destroy them',
    'each kill widens the passage',
    'miss and the walls close in',
    'survive as long as you can',
  ];
  for (let i = 0; i < rules.length; i++) {
    const ruleAlpha = 0.18 + 0.06 * Math.sin(time * 1.2 + i * 0.8);
    ctx.fillStyle = `rgba(255,255,255,${ruleAlpha})`;
    ctx.fillText(rules[i], canvasW / 2, canvasH * 0.64 + i * 18);
  }

  // Version / credits
  ctx.font = '8px "Space Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillText('v2.0', canvasW / 2, canvasH * 0.92);

  ctx.restore();
}

export function drawGameOverScreen(ctx: CanvasRenderingContext2D, gs: GameState, canvasW: number, canvasH: number, time: number) {
  ctx.save();

  // Dim overlay with vignette
  ctx.fillStyle = 'rgba(3,4,8,0.75)';
  ctx.fillRect(0, 0, canvasW, canvasH);

  // GAME OVER with red glow
  ctx.font = 'bold 30px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawGlowText(ctx, 'PASSAGE CLOSED', canvasW / 2, canvasH * 0.32, 'rgba(255,80,80,0.8)', 12);

  // Decorative line
  ctx.strokeStyle = 'rgba(255,80,80,0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(canvasW / 2 - 100, canvasH * 0.32 + 22);
  ctx.lineTo(canvasW / 2 + 100, canvasH * 0.32 + 22);
  ctx.stroke();

  // Stats — clean grid
  ctx.font = '10px "Space Mono", monospace';
  const statsY = canvasH * 0.44;
  const stats = [
    ['SCORE', `${gs.score}`],
    ['LEVEL', `${gs.level}`],
    ['MAX COMBO', `${gs.maxCombo}`],
    ['TIME', `${Math.floor(gs.playTime)}s`],
  ];

  for (let i = 0; i < stats.length; i++) {
    const y = statsY + i * 24;
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillText(stats[i][0], canvasW / 2 - 10, y);

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillText(stats[i][1], canvasW / 2 + 10, y);
  }

  // High score hint
  if (gs.score > 0) {
    ctx.textAlign = 'center';
    ctx.font = '9px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(240,200,90,0.3)';
    const wpm = gs.playTime > 0 ? Math.round((gs.score / (gs.playTime / 60)) / 100) : 0;
    ctx.fillText(`~${wpm} effective WPM`, canvasW / 2, statsY + stats.length * 24 + 16);
  }

  // Restart prompt
  const pulse = 0.3 + 0.25 * Math.sin(time * 3);
  ctx.font = '11px "Space Mono", monospace';
  ctx.fillStyle = `rgba(255,255,255,${pulse.toFixed(3)})`;
  ctx.fillText('press any key to restart', canvasW / 2, canvasH * 0.75);

  ctx.restore();
}
