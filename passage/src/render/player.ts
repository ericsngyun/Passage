// Player rendering — pulsing ship with shields and aura
import { ROW_H, getDangerLevel } from '../engine/passage';

export const PLAYER_ROW_FRACTION = 0.68;

let pulsePhase = 0;
let shieldPhase = 0;

export function drawPlayer(ctx: CanvasRenderingContext2D, canvasW: number, canvasH: number, dt: number, combo: number = 0, playerRow: number = 0) {
  pulsePhase += dt * 3;
  shieldPhase += dt * 2;

  const playerY = canvasH * PLAYER_ROW_FRACTION;
  const cx = canvasW / 2;
  const danger = getDangerLevel(playerRow);

  ctx.save();

  // Aura glow — intensifies with combo
  if (combo > 0) {
    const auraSize = 20 + combo * 3;
    const auraAlpha = Math.min(0.15, 0.03 + combo * 0.01);
    const grad = ctx.createRadialGradient(cx, playerY, 0, cx, playerY, auraSize);
    if (combo >= 10) {
      grad.addColorStop(0, `rgba(255,100,100,${auraAlpha})`);
      grad.addColorStop(1, 'rgba(255,100,100,0)');
    } else if (combo >= 6) {
      grad.addColorStop(0, `rgba(200,120,255,${auraAlpha})`);
      grad.addColorStop(1, 'rgba(200,120,255,0)');
    } else if (combo >= 3) {
      grad.addColorStop(0, `rgba(90,220,255,${auraAlpha})`);
      grad.addColorStop(1, 'rgba(90,220,255,0)');
    } else {
      grad.addColorStop(0, `rgba(240,200,90,${auraAlpha})`);
      grad.addColorStop(1, 'rgba(240,200,90,0)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(cx - auraSize, playerY - auraSize, auraSize * 2, auraSize * 2);
  }

  // Orbiting shield characters when combo > 2
  if (combo > 2) {
    const shieldChars = '·○◇◆';
    const orbitRadius = 14 + combo;
    const numOrbs = Math.min(8, 3 + Math.floor(combo / 2));
    ctx.font = '8px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < numOrbs; i++) {
      const angle = shieldPhase + (i * Math.PI * 2) / numOrbs;
      const ox = cx + Math.cos(angle) * orbitRadius;
      const oy = playerY + Math.sin(angle) * orbitRadius * 0.5;
      const char = shieldChars[i % shieldChars.length];
      ctx.fillStyle = `rgba(90,180,255,${0.2 + 0.1 * Math.sin(shieldPhase + i)})`;
      ctx.fillText(char, ox, oy);
    }
  }

  // Player ship — multi-character
  const pulse = 0.75 + 0.15 * Math.sin(pulsePhase);

  // Danger shake
  let offsetX = 0;
  if (danger > 0.5) {
    offsetX = Math.sin(pulsePhase * 20) * danger * 2;
  }

  ctx.font = 'bold 16px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Ship glow
  const glowColor = danger > 0.5
    ? `rgba(255,${Math.floor(100 * (1 - danger))},${Math.floor(100 * (1 - danger))},${pulse * 0.3})`
    : `rgba(90,180,255,${pulse * 0.2})`;
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 10 + combo * 1.5;

  ctx.fillStyle = `rgba(255,255,255,${pulse.toFixed(3)})`;
  ctx.fillText('▲', cx + offsetX, playerY);

  // Wing accents
  ctx.font = '10px "Space Mono", monospace';
  ctx.fillStyle = `rgba(90,180,255,${(pulse * 0.5).toFixed(3)})`;
  ctx.fillText('‹', cx + offsetX - 12, playerY + 2);
  ctx.fillText('›', cx + offsetX + 12, playerY + 2);

  ctx.shadowBlur = 0;
  ctx.restore();
}

export function getPlayerY(canvasH: number): number {
  return canvasH * PLAYER_ROW_FRACTION;
}

export function getPlayerRow(canvasH: number, _scrollY: number): number {
  const playerY = canvasH * PLAYER_ROW_FRACTION;
  return Math.floor(playerY / ROW_H);
}
