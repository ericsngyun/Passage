// Enemy words that fly across the passage
import { pickWord } from '../data/wordpool';
import { ROWS, ROW_H, current } from '../engine/passage';

export interface Enemy {
  word: string;
  x: number;       // current x position (px, canvas coords)
  y: number;       // current y position (px, canvas coords)
  speed: number;   // px/s horizontal speed toward center
  fromLeft: boolean;
  alive: boolean;
  typed: number;   // number of characters typed so far
  age: number;     // time alive (s) — used for zigzag
  zigFreq: number; // zigzag frequency
  zigAmp: number;  // zigzag amplitude (px)
}

const enemies: Enemy[] = [];

export function getEnemies(): Enemy[] {
  return enemies;
}

export function clearEnemies() {
  enemies.length = 0;
}

export function spawnEnemy(level: number, canvasW: number, canvasH: number) {
  const word = pickWord(level);
  const fromLeft = Math.random() < 0.5;
  // Spawn at a random row in the visible area
  const row = Math.floor(Math.random() * Math.ceil(canvasH / ROW_H));
  const r = row % ROWS;
  const passageW = current[r];
  const centerX = canvasW / 2;
  const wallEdge = fromLeft
    ? centerX - passageW / 2
    : centerX + passageW / 2;

  enemies.push({
    word,
    x: wallEdge,
    y: row * ROW_H + ROW_H / 2,
    speed: 30 + level * 5 + Math.random() * 15,
    fromLeft,
    alive: true,
    typed: 0,
    age: 0,
    zigFreq: 2 + Math.random() * 3,
    zigAmp: 10 + Math.random() * 20,
  });
}

export function updateEnemies(dt: number, _canvasW: number, playerX: number): Enemy[] {
  const reached: Enemy[] = [];

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if (!e.alive) {
      enemies.splice(i, 1);
      continue;
    }

    e.age += dt;

    // Move toward center
    if (e.fromLeft) {
      e.x += e.speed * dt;
    } else {
      e.x -= e.speed * dt;
    }

    // Zigzag drift — enemies weave vertically as they approach
    e.y += 8 * dt + Math.cos(e.age * e.zigFreq) * e.zigAmp * dt;

    // Check if reached player center
    if (e.fromLeft && e.x >= playerX) {
      reached.push(e);
      e.alive = false;
    } else if (!e.fromLeft && e.x <= playerX) {
      reached.push(e);
      e.alive = false;
    }

    // Remove if off-screen vertically
    if (e.y > 2000) {
      e.alive = false;
    }
  }

  // Clean up dead
  for (let i = enemies.length - 1; i >= 0; i--) {
    if (!enemies[i].alive) enemies.splice(i, 1);
  }

  return reached;
}
