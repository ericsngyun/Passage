// Per-row width state — THE game state
export const ROWS = 120;
export const ROW_H = 18; // px per row, matches line height

export const MIN_W = 40;
export const MAX_W = 520;
export const INITIAL_W = 260;
export const PLAYER_WIDTH = 20;

// These two arrays ARE the game state
export const current = new Float32Array(ROWS);
export const target = new Float32Array(ROWS);

export function init() {
  for (let r = 0; r < ROWS; r++) {
    current[r] = INITIAL_W;
    target[r] = INITIAL_W;
  }
}

// Every frame, smooth current → target
export function tick(dt: number) {
  for (let r = 0; r < ROWS; r++) {
    current[r] += (target[r] - current[r]) * Math.min(1, 5 * dt);
  }
}

// Called when player destroys a word at canvas Y position y
export function expand(y: number, amount: number) {
  const r0 = Math.floor(y / ROW_H) % ROWS;
  for (let dr = -4; dr <= 4; dr++) {
    const r = (r0 + dr + ROWS) % ROWS;
    const fade = 1 - Math.abs(dr) / 5;
    target[r] = Math.min(MAX_W, target[r] + amount * fade);
  }
}

// Called on miss — tighten everything
export function tighten(amount: number) {
  for (let r = 0; r < ROWS; r++) {
    target[r] = Math.max(MIN_W, target[r] - amount);
  }
}

// Level-up tightening — gentle squeeze on all rows
export function levelTighten(amount: number) {
  for (let r = 0; r < ROWS; r++) {
    target[r] = Math.max(MIN_W, target[r] - amount);
  }
}

// Death: animate all rows to 0
export function collapse() {
  for (let r = 0; r < ROWS; r++) {
    target[r] = 0;
  }
}

// Check if player row is crushed
export function isDead(playerRow: number): boolean {
  return current[playerRow % ROWS] < PLAYER_WIDTH;
}
