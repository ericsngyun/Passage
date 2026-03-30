// Game state types and central state object

export const Phase = {
  Title: 0,
  Playing: 1,
  Closing: 2,  // death animation — walls collapsing
  Dead: 3,     // game over screen
} as const;
export type Phase = (typeof Phase)[keyof typeof Phase];

export interface GameState {
  phase: Phase;
  score: number;
  combo: number;
  maxCombo: number;
  level: number;
  levelTimer: number;      // seconds since last level-up
  playTime: number;        // total seconds in Playing phase
  scrollY: number;         // vertical scroll offset (px)
  scrollSpeed: number;     // px/s
  shakeTimer: number;      // screen shake remaining (s)
  shakeIntensity: number;
  hitFlashTimer: number;   // red flash remaining (s)
  closingTimer: number;    // death animation timer (s)
  spawnTimer: number;      // seconds until next enemy spawn
  spawnInterval: number;   // current spawn interval (s)
  inputBuffer: string;     // what the player has typed so far
}

export function createGameState(): GameState {
  return {
    phase: Phase.Title,
    score: 0,
    combo: 0,
    maxCombo: 0,
    level: 1,
    levelTimer: 0,
    playTime: 0,
    scrollY: 0,
    scrollSpeed: 30,
    shakeTimer: 0,
    shakeIntensity: 0,
    hitFlashTimer: 0,
    closingTimer: 0,
    spawnTimer: 2,
    spawnInterval: 2.2,
    inputBuffer: '',
  };
}

export function resetGameState(gs: GameState) {
  gs.phase = Phase.Playing;
  gs.score = 0;
  gs.combo = 0;
  gs.maxCombo = 0;
  gs.level = 1;
  gs.levelTimer = 0;
  gs.playTime = 0;
  gs.scrollY = 0;
  gs.scrollSpeed = 30;
  gs.shakeTimer = 0;
  gs.shakeIntensity = 0;
  gs.hitFlashTimer = 0;
  gs.closingTimer = 0;
  gs.spawnTimer = 2;
  gs.spawnInterval = 2.2;
  gs.inputBuffer = '';
}
