// Enemy type definitions

export type EnemyType = 'normal' | 'fast' | 'heavy' | 'splitter';

export interface EnemyTypeDef {
  speedMultiplier: number;
  color: [number, number, number];
  scoreMultiplier: number;
  expandMultiplier: number;
  completionsNeeded: number;
}

export const ENEMY_TYPES: Record<EnemyType, EnemyTypeDef> = {
  normal: {
    speedMultiplier: 1.0,
    color: [240, 200, 90],
    scoreMultiplier: 1,
    expandMultiplier: 1,
    completionsNeeded: 1,
  },
  fast: {
    speedMultiplier: 1.8,
    color: [255, 90, 90],
    scoreMultiplier: 1.5,
    expandMultiplier: 0.8,
    completionsNeeded: 1,
  },
  heavy: {
    speedMultiplier: 0.6,
    color: [90, 200, 255],
    scoreMultiplier: 2.5,
    expandMultiplier: 2.0,
    completionsNeeded: 2,
  },
  splitter: {
    speedMultiplier: 0.9,
    color: [120, 255, 120],
    scoreMultiplier: 2.0,
    expandMultiplier: 1.5,
    completionsNeeded: 1,
  },
};

export function getComboMultiplier(combo: number): number {
  if (combo >= 10) return 5;
  if (combo >= 6) return 3;
  if (combo >= 3) return 2;
  return 1;
}

export function getComboTier(combo: number): number {
  if (combo >= 10) return 3;
  if (combo >= 6) return 2;
  if (combo >= 3) return 1;
  return 0;
}
