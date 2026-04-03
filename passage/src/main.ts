// PASSAGE — a typing game where the corridor width IS the pretext per-line maxWidth
import { prepareWallText } from './engine/layout';
import type { PreparedTextWithSegments } from './engine/layout';
import * as passage from './engine/passage';
import { drift, updateRipples, addRipple } from './engine/physics';
import { createGameState, resetGameState, Phase } from './game/state';
import type { GameState } from './game/state';
import { spawnEnemy, updateEnemies, getEnemies, clearEnemies } from './game/enemies';
import { processKey } from './game/typing';
import { burst, floatText, updateParticles, drawParticles, clearParticles } from './game/particles';
import { drawWalls, initWallCursors } from './render/walls';
import { drawPlayer, getPlayerRow } from './render/player';
import { drawHUD } from './render/hud';
import { drawTitleScreen, drawGameOverScreen } from './render/screens';
import { getCorpus } from './data/corpus';

// --- Canvas setup ---
const canvas = document.createElement('canvas');
canvas.style.position = 'fixed';
canvas.style.top = '0';
canvas.style.left = '0';
canvas.style.width = '100%';
canvas.style.height = '100%';
canvas.style.background = '#0a0612';
document.body.style.margin = '0';
document.body.style.overflow = 'hidden';
document.body.style.background = '#0a0612';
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
      gs.combo++;
      if (gs.combo > gs.maxCombo) gs.maxCombo = gs.combo;
      const expandAmt = 60 + gs.combo * 10;
      passage.expand(enemy.y, expandAmt);
      addRipple(Math.floor(enemy.y / passage.ROW_H) % passage.ROWS, expandAmt * 0.3);
      gs.score += enemy.word.length * 10 * gs.combo;
      // Particle color cycles through cyan/green/magenta based on combo
      const burstColors: [number, number, number][] = [[0, 255, 200], [0, 220, 255], [255, 60, 180], [180, 120, 255]];
      const burstColor = burstColors[gs.combo % burstColors.length];
      burst(enemy.x, enemy.y, 14 + gs.combo * 4, burstColor);
      if (gs.combo > 1) {
        floatText(`×${gs.combo}`, enemy.x, enemy.y - 10);
      }
      // Combo surge — high combos temporarily boost scroll speed
      if (gs.combo >= 3) {
        gs.scrollSpeed = Math.min(80, gs.scrollSpeed + gs.combo * 0.5);
      }
    }
  }
});

function startGame() {
  passage.init();
  initWallCursors();
  clearEnemies();
  clearParticles();
  resetGameState(gs);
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

    // Level up every 20 seconds
    if (gs.levelTimer >= 20) {
      gs.levelTimer -= 20;
      gs.level++;
      passage.levelTighten(8 + gs.level * 2);
      gs.spawnInterval = Math.max(0.6, gs.spawnInterval - 0.15);
      gs.scrollSpeed = Math.min(60, gs.scrollSpeed + 2);
    }

    // Spawn enemies
    gs.spawnTimer -= dt;
    if (gs.spawnTimer <= 0) {
      gs.spawnTimer += gs.spawnInterval;
      spawnEnemy(gs.level, canvasW, canvasH);
    }

    // Update enemies
    const playerX = canvasW / 2;
    const reached = updateEnemies(dt, canvasW, playerX);

    for (const e of reached) {
      passage.tighten(40);
      gs.combo = 0;
      gs.shakeTimer = 0.3;
      gs.shakeIntensity = 8;
      gs.hitFlashTimer = 0.1;
      burst(e.x, e.y, 10, [255, 40, 80]);
    }

    // Physics
    drift(dt);
    updateRipples(dt);
    passage.tick(dt);

    // Death check
    const playerRow = getPlayerRow(canvasH, gs.scrollY);
    if (passage.isDead(playerRow)) {
      gs.phase = Phase.Closing;
      gs.closingTimer = 0;
      passage.collapse();
    }

    if (gs.shakeTimer > 0) gs.shakeTimer -= dt;
    if (gs.hitFlashTimer > 0) gs.hitFlashTimer -= dt;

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
}

function render() {
  ctx.save();

  // Screen shake
  if (gs.shakeTimer > 0) {
    const shake = gs.shakeIntensity * (gs.shakeTimer / 0.3);
    ctx.translate(
      (Math.random() - 0.5) * shake * 2,
      (Math.random() - 0.5) * shake * 2,
    );
  }

  // Clear
  ctx.fillStyle = '#0a0612';
  ctx.fillRect(-10, -10, canvasW + 20, canvasH + 20);

  // Passage glow
  const playerRow = getPlayerRow(canvasH, gs.scrollY);
  drawPassageGlow(ctx, canvasW, canvasH);

  // Wall text
  drawWalls(ctx, wallPrep!, gs.scrollY, canvasW, canvasH, playerRow);

  if (gs.phase === Phase.Playing || gs.phase === Phase.Closing) {
    drawEnemyWords(ctx);
    drawPlayer(ctx, canvasW, canvasH, 0.016);
    drawParticles(ctx);
    drawHUD(ctx, gs, canvasW, canvasH);
  }

  // Hit flash — deep magenta
  if (gs.hitFlashTimer > 0) {
    ctx.fillStyle = `rgba(180,0,80,${0.18 * (gs.hitFlashTimer / 0.08)})`;
    ctx.fillRect(0, 0, canvasW, canvasH);
  }

  // Danger pulse — walls glow red when passage is narrow
  const playerPassageW = passage.current[playerRow % passage.ROWS];
  if (playerPassageW < 100 && gs.phase === Phase.Playing) {
    const dangerAlpha = 0.06 * (1 - playerPassageW / 100) * (0.7 + 0.3 * Math.sin(globalTime * 8));
    ctx.fillStyle = `rgba(255,20,20,${dangerAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, canvasW, canvasH);
  }

  // Overlays
  if (gs.phase === Phase.Title) {
    drawTitleScreen(ctx, canvasW, canvasH, globalTime);
  } else if (gs.phase === Phase.Dead) {
    drawGameOverScreen(ctx, gs, canvasW, canvasH, globalTime);
  }

  ctx.restore();
}

function drawPassageGlow(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const grad = ctx.createLinearGradient(w / 2 - 120, 0, w / 2 + 120, 0);
  grad.addColorStop(0, 'rgba(0,255,140,0)');
  grad.addColorStop(0.3, 'rgba(0,255,140,0.025)');
  grad.addColorStop(0.5, 'rgba(0,255,180,0.05)');
  grad.addColorStop(0.7, 'rgba(0,255,140,0.025)');
  grad.addColorStop(1, 'rgba(0,255,140,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

function drawEnemyWords(ctx: CanvasRenderingContext2D) {
  ctx.save();
  const enemies = getEnemies();

  for (const e of enemies) {
    if (!e.alive) continue;

    ctx.font = 'bold 13px "Space Mono", monospace';
    ctx.textBaseline = 'middle';

    if (e.typed > 0) {
      const prefix = e.word.slice(0, e.typed);
      const rest = e.word.slice(e.typed);

      if (e.fromLeft) {
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(0,255,200,0.95)';
        ctx.fillText(prefix, e.x, e.y);
        const prefixW = ctx.measureText(prefix).width;
        ctx.fillStyle = 'rgba(255,60,180,0.9)';
        ctx.fillText(rest, e.x + prefixW, e.y);
      } else {
        ctx.textAlign = 'left';
        const fullW = ctx.measureText(e.word).width;
        const prefixW = ctx.measureText(prefix).width;
        ctx.fillStyle = 'rgba(0,255,200,0.95)';
        ctx.fillText(prefix, e.x - fullW, e.y);
        ctx.fillStyle = 'rgba(255,60,180,0.9)';
        ctx.fillText(rest, e.x - fullW + prefixW, e.y);
      }
    } else {
      ctx.fillStyle = 'rgba(255,60,180,0.9)';
      ctx.textAlign = e.fromLeft ? 'left' : 'right';
      ctx.fillText(e.word, e.x, e.y);
    }
  }

  ctx.restore();
}

// --- Boot ---
// Initialize passage for title screen
passage.init();

loadFont().then(() => {
  requestAnimationFrame(gameLoop);
}).catch(() => {
  // Fallback without custom font
  wallPrep = prepareWallText(getCorpus());
  requestAnimationFrame(gameLoop);
});
