// Per-row width state — THE game state
export const ROWS = 120;
export const ROW_H = 18; // px per row, matches line height

export const MIN_W = 40;
export const MAX_W = 520;
export const INITIAL_W = 260;
export const PLAYER_WIDTH = 20;
export const WARNING_THRESHOLD = 80;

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

// Death: staggered collapse — rows near playerRow collapse first
export function collapse(playerRow: number) {
  for (let r = 0; r < ROWS; r++) {
    const dist = Math.abs(r - (playerRow % ROWS));
    // Rows near player collapse immediately, outer rows delayed via lower target
    // The tick() lerp will animate them all, but near rows reach 0 first
    const delay = dist * 0.3;
    target[r] = -delay * 10; // negative gets clamped by rendering, creates stagger
  }
}

// Check if player row is crushed
export function isDead(playerRow: number): boolean {
  return current[playerRow % ROWS] < PLAYER_WIDTH;
}

// Get minimum width near a row
export function getMinWidthNearRow(row: number, range: number = 6): number {
  let min = current[row % ROWS];
  for (let dr = -range; dr <= range; dr++) {
    const r = (row + dr + ROWS) % ROWS;
    if (current[r] < min) min = current[r];
  }
  return min;
}

// Danger level: 0 = safe, 1 = about to die
export function getDangerLevel(playerRow: number): number {
  const minW = getMinWidthNearRow(playerRow, 4);
  if (minW >= WARNING_THRESHOLD) return 0;
  return 1 - (minW - PLAYER_WIDTH) / (WARNING_THRESHOLD - PLAYER_WIDTH);
}
