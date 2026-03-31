// Enemy words that fly across the passage — now with types!
import { pickWord } from '../data/wordpool';
import { ROWS, ROW_H, current } from '../engine/passage';
import type { EnemyType, EnemyTypeDef } from './enemytypes';
import { ENEMY_TYPES } from './enemytypes';

export interface Enemy {
  word: string;
  x: number;
  y: number;
  speed: number;
  fromLeft: boolean;
  alive: boolean;
  typed: number;
  type: EnemyType;
  typeDef: EnemyTypeDef;
  spawnTime: number;    // for animation
  warningPulse: number; // increases as enemy nears center
}

const enemies: Enemy[] = [];
let spawnCounter = 0;

export function getEnemies(): Enemy[] {
  return enemies;
}

export function clearEnemies() {
  enemies.length = 0;
  spawnCounter = 0;
}

export function spawnEnemy(level: number, canvasW: number, canvasH: number, type: EnemyType = 'normal', forceSide?: boolean, rowFraction?: number) {
  const word = pickWord(level, type);
  const fromLeft = forceSide !== undefined ? forceSide : Math.random() < 0.5;
  const row = rowFraction !== undefined
    ? Math.floor(rowFraction * Math.ceil(canvasH / ROW_H))
    : Math.floor(Math.random() * Math.ceil(canvasH / ROW_H));
  const r = row % ROWS;
  const passageW = current[r];
  const centerX = canvasW / 2;
  const wallEdge = fromLeft
    ? centerX - passageW / 2
    : centerX + passageW / 2;

  const typeDef = ENEMY_TYPES[type];
  const baseSpeed = 30 + level * 5 + Math.random() * 15;

  enemies.push({
    word,
    x: wallEdge,
    y: row * ROW_H + ROW_H / 2,
    speed: baseSpeed * typeDef.speedMultiplier,
    fromLeft,
    alive: true,
    typed: 0,
    type,
    typeDef,
    spawnTime: spawnCounter++,
    warningPulse: 0,
  });
}

export function updateEnemies(dt: number, canvasW: number, playerX: number): Enemy[] {
  const reached: Enemy[] = [];

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if (!e.alive) {
      enemies.splice(i, 1);
      continue;
    }

    // Move toward center
    if (e.fromLeft) {
      e.x += e.speed * dt;
    } else {
      e.x -= e.speed * dt;
    }

    // Drift downward slightly
    e.y += 8 * dt;

    // Calculate warning pulse (how close to center)
    const distToPlayer = Math.abs(e.x - playerX);
    const totalDist = canvasW / 2;
    e.warningPulse = Math.max(0, 1 - distToPlayer / totalDist);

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

export function getAliveCount(): number {
  return enemies.filter(e => e.alive).length;
}
