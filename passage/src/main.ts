// PASSAGE — a typing game where the corridor width IS the pretext per-line maxWidth
import { prepareWallText } from './engine/layout';
import type { PreparedTextWithSegments } from './engine/layout';
import * as passage from './engine/passage';
import { drift, updateRipples, addRipple, addPulse, updatePulses } from './engine/physics';
import { createGameState, resetGameState, Phase } from './game/state';
import type { GameState } from './game/state';
import { spawnEnemy, updateEnemies, getEnemies, clearEnemies, getAliveCount } from './game/enemies';
import { processKey } from './game/typing';
import { burst, floatText, wordExplosion, directionalBurst, updateParticles, drawParticles, clearParticles } from './game/particles';
import { drawWalls, initWallCursors } from './render/walls';
import { drawPlayer, getPlayerRow } from './render/player';
import { drawHUD, updateHUD, triggerLevelFlash, resetHUD } from './render/hud';
import { drawTitleScreen, drawGameOverScreen } from './render/screens';
import { drawScanlines, drawVignette, drawDangerBorder, drawKillFlash } from './render/effects';
import { initBackground, drawBackground, addBgRipple, addBgFlash } from './render/background';
import { getCorpus } from './data/corpus';
import { ENEMY_TYPES } from './game/enemytypes';
import { getComboTier } from './game/enemytypes';
import { WaveManager } from './game/waves';

// --- Canvas setup ---
const canvas = document.createElement('canvas');
canvas.style.position = 'fixed';
canvas.style.top = '0';
canvas.style.left = '0';
canvas.style.width = '100%';
canvas.style.height = '100%';
canvas.style.background = '#030408';
document.body.style.margin = '0';
document.body.style.overflow = 'hidden';
document.body.style.background = '#030408';
document.body.appendChild(canvas);

const ctx = canvas.getContext('2d')!;
let canvasW = 0;
let canvasH = 0;

function resize() {
  const dpr = window.devicePixelRatio || 1;
  canvasW = window.innerWidth;
  canvasH = window.innerHeight;
  canvas.width = canvasW * dpr;
  canvas.height = canvasH * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  initBackground(canvasW, canvasH);
}
window.addEventListener('resize', resize);
resize();

// --- Load font, prepare text ---
let wallPrep: PreparedTextWithSegments | null = null;

async function loadFont() {
  const font = new FontFace('Space Mono', `url(https://fonts.gstatic.com/s/spacemono/v12/i7dPIFZifjKcF5UAWdDRYEF8RQ.woff2)`);
  await font.load();
  document.fonts.add(font);
  wallPrep = prepareWallText(getCorpus());
}

// --- Game state ---
const gs: GameState = createGameState();
let globalTime = 0;
let killFlashTimer = 0;
const KILL_FLASH_DURATION = 0.12;
// --- Wave manager ---
const waveManager = new WaveManager();

// --- Input ---
document.addEventListener('keydown', (e) => {
  if (gs.phase === Phase.Title) {
    startGame();
    return;
  }

  if (gs.phase === Phase.Dead) {
    startGame();
    return;
  }

  if (gs.phase === Phase.Closing) return;

  if (gs.phase === Phase.Playing) {
    const { newBuffer, result } = processKey(e.key, gs.inputBuffer);
    gs.inputBuffer = newBuffer;

    if (result.destroyed) {
      const enemy = result.destroyed;
      const prevTier = getComboTier(gs.combo);
      gs.combo++;
      if (gs.combo > gs.maxCombo) gs.maxCombo = gs.combo;
      const newTier = getComboTier(gs.combo);

      const typeDef = enemy.typeDef || ENEMY_TYPES.normal;
      const expandAmt = (60 + gs.combo * 10) * typeDef.expandMultiplier;
      passage.expand(enemy.y, expandAmt);
      addRipple(Math.floor(enemy.y / passage.ROW_H) % passage.ROWS, expandAmt * 0.3);

      // Score with type multiplier
      gs.score += Math.floor(enemy.word.length * 10 * gs.combo * typeDef.scoreMultiplier);

      // Particles — type-colored burst + word explosion
      const color: [number, number, number] = typeDef.color as [number, number, number];
      burst(enemy.x, enemy.y, 15 + gs.combo * 3, color);
      wordExplosion(enemy.word, enemy.x, enemy.y, color);

      // Background ripple
      addBgRipple(enemy.x, enemy.y, color);

      // Kill flash
      killFlashTimer = KILL_FLASH_DURATION;

      // Combo text
      if (gs.combo > 1) {
        floatText(`×${gs.combo}`, enemy.x, enemy.y - 14, color, 1 + gs.combo * 0.05);
      }

      // Combo tier-up celebration
      if (newTier > prevTier && newTier > 0) {
        const tierLabels = ['', 'NICE!', 'BLAZING!', 'UNSTOPPABLE!'];
        const tierColors: [number, number, number][] = [
          [240, 200, 90],
          [90, 220, 255],
          [200, 120, 255],
          [255, 100, 100],
        ];
        floatText(tierLabels[newTier], canvasW / 2, canvasH * 0.4, tierColors[newTier], 1.8);
        addBgFlash(canvasW / 2, canvasH / 2, tierColors[newTier]);
        addPulse(Math.floor(enemy.y / passage.ROW_H) % passage.ROWS, expandAmt * 0.5);

        // Directional particle bursts
        for (let a = 0; a < Math.PI * 2; a += Math.PI / 3) {
          directionalBurst(canvasW / 2, canvasH * PLAYER_ROW_FRACTION, 8, a, 0.5, tierColors[newTier]);
        }

        gs.shakeTimer = 0.15;
        gs.shakeIntensity = 3;
      }
    }

    // Miss feedback
    if (result.missed) {
      gs.hitFlashTimer = 0.04;
    }
  }
});

const PLAYER_ROW_FRACTION = 0.68;

function startGame() {
  passage.init();
  initWallCursors();
  clearEnemies();
  clearParticles();
  resetGameState(gs);
  resetHUD();
  waveManager.reset(1);
  killFlashTimer = 0;
}

// --- Game loop ---
let lastTime = 0;

function gameLoop(timestamp: number) {
  requestAnimationFrame(gameLoop);

  const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;
  globalTime += dt;

  if (!wallPrep) {
    ctx.clearRect(0, 0, canvasW, canvasH);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.font = '11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('loading...', canvasW / 2, canvasH / 2);
    return;
  }

  update(dt);
  render();
}

function update(dt: number) {
  if (gs.phase === Phase.Playing) {
    gs.playTime += dt;
    gs.scrollY += gs.scrollSpeed * dt;
    gs.levelTimer += dt;

    // Level up every 18 seconds (slightly faster)
    if (gs.levelTimer >= 18) {
      gs.levelTimer -= 18;
      gs.level++;
      passage.levelTighten(10 + gs.level * 2.5);
      gs.spawnInterval = Math.max(0.4, gs.spawnInterval - 0.18);
      gs.scrollSpeed = Math.min(80, gs.scrollSpeed + 3);
      waveManager.setLevel(gs.level);
      triggerLevelFlash();
    }

    // Wave-based spawning
    waveManager.setAliveCount(getAliveCount());
    const commands = waveManager.tick(dt);
    for (const cmd of commands) {
      spawnEnemy(gs.level, canvasW, canvasH, cmd.type, cmd.fromLeft, cmd.rowFraction);
    }

    // Fallback: also do simple spawning if wave manager is quiet
    gs.spawnTimer -= dt;
    if (gs.spawnTimer <= 0 && getAliveCount() < 3) {
      gs.spawnTimer += gs.spawnInterval;
      spawnEnemy(gs.level, canvasW, canvasH);
    }

    // Update enemies
    const playerX = canvasW / 2;
    const reached = updateEnemies(dt, canvasW, playerX);

    for (const e of reached) {
      passage.tighten(40 + gs.level * 3);
      gs.combo = 0;
      gs.shakeTimer = 0.35;
      gs.shakeIntensity = 8 + gs.level;
      gs.hitFlashTimer = 0.1;
      burst(e.x, e.y, 10, [255, 60, 60]);
      addBgRipple(e.x, e.y, [255, 60, 60]);
    }

    // Physics
    const dangerLevel = passage.getDangerLevel(getPlayerRow(canvasH, gs.scrollY));
    drift(dt, dangerLevel);
    updateRipples(dt);
    updatePulses(dt);
    passage.tick(dt);

    // Death check
    const playerRow = getPlayerRow(canvasH, gs.scrollY);
    if (passage.isDead(playerRow)) {
      gs.phase = Phase.Closing;
      gs.closingTimer = 0;
      passage.collapse(playerRow);
    }

    if (gs.shakeTimer > 0) gs.shakeTimer -= dt;
    if (gs.hitFlashTimer > 0) gs.hitFlashTimer -= dt;
    if (killFlashTimer > 0) killFlashTimer -= dt;

  } else if (gs.phase === Phase.Closing) {
    gs.closingTimer += dt;
    passage.tick(dt);

    if (gs.closingTimer >= 1.8) {
      gs.phase = Phase.Dead;
    }
  } else if (gs.phase === Phase.Title) {
    gs.scrollY += 15 * dt;
    passage.tick(dt);
    drift(dt);
  }

  updateParticles(dt);
  updateHUD(dt, gs);
}

function render() {
  ctx.save();

  // Screen shake
  if (gs.shakeTimer > 0) {
    const shake = gs.shakeIntensity * (gs.shakeTimer / 0.35);
    ctx.translate(
      (Math.random() - 0.5) * shake * 2,
      (Math.random() - 0.5) * shake * 2,
    );
  }

  // Clear
  ctx.fillStyle = '#030408';
  ctx.fillRect(-10, -10, canvasW + 20, canvasH + 20);

  // Animated background
  const playerRow = getPlayerRow(canvasH, gs.scrollY);
  const dangerLevel = passage.getDangerLevel(playerRow);
  drawBackground(ctx, gs.scrollY, canvasW, canvasH, globalTime, dangerLevel);

  // Passage glow
  drawPassageGlow(ctx, canvasW, canvasH, dangerLevel);

  // Wall text
  drawWalls(ctx, wallPrep!, gs.scrollY, canvasW, canvasH, playerRow);

  if (gs.phase === Phase.Playing || gs.phase === Phase.Closing) {
    drawEnemyWords(ctx, globalTime);
    drawPlayer(ctx, canvasW, canvasH, 0.016, gs.combo, playerRow);
    drawParticles(ctx);
    drawHUD(ctx, gs, canvasW, canvasH, globalTime);
  }

  // Post-processing effects
  drawKillFlash(ctx, canvasW, canvasH, killFlashTimer, KILL_FLASH_DURATION);

  if (gs.hitFlashTimer > 0) {
    ctx.fillStyle = `rgba(255,40,40,${0.18 * (gs.hitFlashTimer / 0.1)})`;
    ctx.fillRect(0, 0, canvasW, canvasH);
  }

  drawDangerBorder(ctx, canvasW, canvasH, dangerLevel, globalTime);
  drawVignette(ctx, canvasW, canvasH, 0.35 + dangerLevel * 0.2);
  drawScanlines(ctx, canvasW, canvasH, 0.03 + dangerLevel * 0.02);

  // Overlays
  if (gs.phase === Phase.Title) {
    drawTitleScreen(ctx, canvasW, canvasH, globalTime);
  } else if (gs.phase === Phase.Dead) {
    drawGameOverScreen(ctx, gs, canvasW, canvasH, globalTime);
  }

  ctx.restore();
}

function drawPassageGlow(ctx: CanvasRenderingContext2D, w: number, h: number, danger: number) {
  const r = danger > 0.3 ? Math.floor(90 + 165 * ((danger - 0.3) / 0.7)) : 90;
  const g = danger > 0.3 ? Math.floor(180 * (1 - (danger - 0.3) / 0.7)) : 180;
  const b = danger > 0.3 ? Math.floor(255 * (1 - (danger - 0.3) / 0.7)) : 255;

  const grad = ctx.createLinearGradient(w / 2 - 120, 0, w / 2 + 120, 0);
  grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
  grad.addColorStop(0.35, `rgba(${r},${g},${b},0.03)`);
  grad.addColorStop(0.5, `rgba(${r},${g},${b},0.05)`);
  grad.addColorStop(0.65, `rgba(${r},${g},${b},0.03)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

function drawEnemyWords(ctx: CanvasRenderingContext2D, time: number) {
  ctx.save();
  const enemies = getEnemies();

  for (const e of enemies) {
    if (!e.alive) continue;

    const typeDef = e.typeDef || ENEMY_TYPES.normal;
    const color = typeDef.color;

    // Urgency pulse — enemies close to center pulse faster and glow
    const urgency = e.warningPulse;
    const urgencyPulse = urgency > 0.5
      ? 1 + 0.15 * Math.sin(time * (8 + urgency * 20))
      : 1;
    const fontSize = Math.round(13 * urgencyPulse);

    ctx.font = `bold ${fontSize}px "Space Mono", monospace`;
    ctx.textBaseline = 'middle';

    // Glow for non-normal types or high urgency
    if (e.type !== 'normal' || urgency > 0.6) {
      ctx.shadowColor = `rgba(${color[0]},${color[1]},${color[2]},${0.3 + urgency * 0.4})`;
      ctx.shadowBlur = 4 + urgency * 8;
    }

    if (e.typed > 0) {
      const prefix = e.word.slice(0, e.typed);
      const rest = e.word.slice(e.typed);

      if (e.fromLeft) {
        ctx.textAlign = 'left';
        // Typed portion — bright white
        ctx.fillStyle = `rgba(255,255,255,0.95)`;
        ctx.fillText(prefix, e.x, e.y);
        const prefixW = ctx.measureText(prefix).width;
        // Remaining — enemy type color
        ctx.fillStyle = `rgba(${color[0]},${color[1]},${color[2]},0.9)`;
        ctx.fillText(rest, e.x + prefixW, e.y);
      } else {
        ctx.textAlign = 'left';
        const fullW = ctx.measureText(e.word).width;
        const prefixW = ctx.measureText(prefix).width;
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.fillText(prefix, e.x - fullW, e.y);
        ctx.fillStyle = `rgba(${color[0]},${color[1]},${color[2]},0.9)`;
        ctx.fillText(rest, e.x - fullW + prefixW, e.y);
      }
    } else {
      ctx.fillStyle = `rgba(${color[0]},${color[1]},${color[2]},0.9)`;
      ctx.textAlign = e.fromLeft ? 'left' : 'right';
      ctx.fillText(e.word, e.x, e.y);
    }

    // Type indicator for special enemies
    if (e.type === 'fast') {
      ctx.font = '8px "Space Mono", monospace';
      ctx.fillStyle = `rgba(${color[0]},${color[1]},${color[2]},0.5)`;
      const indicatorX = e.fromLeft ? e.x - 12 : e.x + 12;
      ctx.textAlign = 'center';
      ctx.fillText('»', indicatorX, e.y);
    } else if (e.type === 'heavy') {
      ctx.font = '8px "Space Mono", monospace';
      ctx.fillStyle = `rgba(${color[0]},${color[1]},${color[2]},0.5)`;
      const indicatorX = e.fromLeft ? e.x - 12 : e.x + 12;
      ctx.textAlign = 'center';
      ctx.fillText('■', indicatorX, e.y);
    } else if (e.type === 'splitter') {
      ctx.font = '8px "Space Mono", monospace';
      ctx.fillStyle = `rgba(${color[0]},${color[1]},${color[2]},0.5)`;
      const indicatorX = e.fromLeft ? e.x - 12 : e.x + 12;
      ctx.textAlign = 'center';
      ctx.fillText('◆', indicatorX, e.y);
    }

    ctx.shadowBlur = 0;
  }

  ctx.restore();
}

// --- Boot ---
passage.init();

loadFont().then(() => {
  requestAnimationFrame(gameLoop);
}).catch(() => {
  wallPrep = prepareWallText(getCorpus());
  requestAnimationFrame(gameLoop);
});
