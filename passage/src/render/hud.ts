// HUD: score, combo, level, input buffer, danger warnings
import type { GameState } from '../game/state';
import { getPlayerY } from './player';
import { SmoothCounter, drawGlowText } from './effects';
import { getComboTier } from '../game/enemytypes';

const scoreCounter = new SmoothCounter(0, 6);
let lastComboTier = 0;
let comboFlash = 0;
let levelFlash = 0;

const COMBO_TIER_COLORS: [number, number, number][] = [
  [240, 200, 90],   // tier 0: gold
  [90, 220, 255],   // tier 1: cyan
  [200, 120, 255],  // tier 2: purple
  [255, 100, 100],  // tier 3: red-hot
];

const COMBO_TIER_LABELS = ['', 'NICE', 'BLAZING', 'UNSTOPPABLE'];

export function updateHUD(dt: number, gs: GameState) {
  scoreCounter.set(gs.score);
  scoreCounter.tick(dt);

  const tier = getComboTier(gs.combo);
  if (tier > lastComboTier && tier > 0) {
    comboFlash = 1.0;
  }
  lastComboTier = tier;

  if (comboFlash > 0) comboFlash -= dt * 2;
  if (levelFlash > 0) levelFlash -= dt * 2;
}

export function triggerLevelFlash() {
  levelFlash = 1.0;
}

export function resetHUD() {
  scoreCounter.set(0);
  scoreCounter.current = 0;
  lastComboTier = 0;
  comboFlash = 0;
  levelFlash = 0;
}

export function drawHUD(ctx: CanvasRenderingContext2D, gs: GameState, canvasW: number, canvasH: number, globalTime: number) {
  ctx.save();

  // Score — top left with smooth counter
  ctx.font = '10px "Space Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillText('SCORE', 16, 16);
  ctx.font = 'bold 16px "Space Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillText(`${scoreCounter.value}`, 16, 30);

  // Level — top right
  ctx.textAlign = 'right';
  ctx.font = '10px "Space Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillText('LEVEL', canvasW - 16, 16);
  ctx.font = 'bold 16px "Space Mono", monospace';
  const levelAlpha = levelFlash > 0 ? 0.7 + levelFlash * 0.3 : 0.7;
  ctx.fillStyle = `rgba(255,255,255,${levelAlpha})`;
  ctx.fillText(`${gs.level}`, canvasW - 16, 30);

  if (levelFlash > 0) {
    ctx.font = '10px "Space Mono", monospace';
    ctx.fillStyle = `rgba(90,220,255,${levelFlash * 0.7})`;
    ctx.fillText('LEVEL UP', canvasW - 16, 50);
  }

  // Combo display
  if (gs.combo > 1) {
    const tier = getComboTier(gs.combo);
    const color = COMBO_TIER_COLORS[Math.min(tier, COMBO_TIER_COLORS.length - 1)];
    const label = COMBO_TIER_LABELS[Math.min(tier, COMBO_TIER_LABELS.length - 1)];

    ctx.textAlign = 'left';

    // Combo number
    const pulse = comboFlash > 0 ? 1 + comboFlash * 0.3 : 1;
    const fontSize = Math.round(13 * pulse);
    ctx.font = `bold ${fontSize}px "Space Mono", monospace`;

    const comboAlpha = 0.7 + 0.2 * Math.sin(globalTime * 4);
    ctx.fillStyle = `rgba(${color[0]},${color[1]},${color[2]},${comboAlpha})`;

    if (tier > 0) {
      drawGlowText(ctx, `×${gs.combo} COMBO`, 16, 54, `rgba(${color[0]},${color[1]},${color[2]},${comboAlpha})`, 4 + tier * 2);
    } else {
      ctx.fillText(`×${gs.combo} COMBO`, 16, 54);
    }

    // Tier label
    if (label) {
      ctx.font = 'bold 9px "Space Mono", monospace';
      const labelAlpha = comboFlash > 0 ? comboFlash : 0.4 + 0.1 * Math.sin(globalTime * 6);
      ctx.fillStyle = `rgba(${color[0]},${color[1]},${color[2]},${labelAlpha})`;
      ctx.fillText(label, 16, 70);
    }
  }

  // Input buffer — below player
  if (gs.inputBuffer.length > 0) {
    const playerY = getPlayerY(canvasH);
    ctx.font = 'bold 14px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Glow behind text
    ctx.shadowColor = 'rgba(90,180,255,0.4)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillText(gs.inputBuffer, canvasW / 2, playerY + 30);
    ctx.shadowBlur = 0;

    // Underline with gradient
    const tw = ctx.measureText(gs.inputBuffer).width;
    const grad = ctx.createLinearGradient(canvasW / 2 - tw / 2, 0, canvasW / 2 + tw / 2, 0);
    grad.addColorStop(0, 'rgba(90,180,255,0.1)');
    grad.addColorStop(0.5, 'rgba(90,180,255,0.5)');
    grad.addColorStop(1, 'rgba(90,180,255,0.1)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(canvasW / 2 - tw / 2 - 4, playerY + 39);
    ctx.lineTo(canvasW / 2 + tw / 2 + 4, playerY + 39);
    ctx.stroke();
  }

  ctx.restore();
}
