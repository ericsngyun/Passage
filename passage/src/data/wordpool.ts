// Enemy words — short, satisfying to type, themed around space/passage
import type { EnemyType } from '../game/enemytypes';

const WORDS_BY_TIER: string[][] = [
  // Tier 0: very short (levels 1-3)
  [
    'void', 'gate', 'flux', 'warp', 'rift', 'node', 'arc', 'ion',
    'nova', 'core', 'beam', 'hull', 'dock', 'veil', 'spin', 'glow',
    'echo', 'drift', 'pulse', 'surge', 'wake', 'haze', 'bolt', 'shard',
    'coil', 'rune', 'seal', 'link', 'zone', 'path', 'fold', 'apex',
  ],
  // Tier 1: medium (levels 3-6)
  [
    'nebula', 'cosmos', 'quasar', 'photon', 'pulsar', 'cipher',
    'vector', 'vertex', 'prism', 'orbit', 'zenith', 'signal',
    'breach', 'portal', 'tunnel', 'vortex', 'matrix', 'helix',
    'plume', 'flare', 'strata', 'plasma', 'mantle', 'lattice',
    'conduit', 'spline', 'strand', 'relay', 'nexus', 'depth',
  ],
  // Tier 2: longer (levels 5+)
  [
    'corridor', 'passage', 'aperture', 'threshold', 'labyrinth',
    'meridian', 'spectrum', 'velocity', 'parallax', 'ecliptic',
    'antimatter', 'singularity', 'trajectory', 'resonance',
    'chromatic', 'celestial', 'continuum', 'magnitude', 'frequency',
    'recursive', 'substrate', 'filament', 'manifold', 'algorithm',
  ],
  // Tier 3: boss words (very long, thematic)
  [
    'constellation', 'infrastructure', 'electromagnetic', 'transcendence',
    'crystallography', 'metamorphosis', 'perpendicular', 'consciousness',
    'kaleidoscope', 'revolutionary', 'extraordinary', 'incandescent',
  ],
];

// Fast enemies use only short words
const FAST_WORDS = [
  'zap', 'orb', 'ray', 'jet', 'pip', 'hex', 'jab', 'vim',
  'ash', 'dew', 'ink', 'fog', 'gem', 'axe', 'eon', 'dusk',
];

// Splitter words — compound-ish, split into two halves
const SPLITTER_WORDS: [string, string, string][] = [
  ['starfield', 'star', 'field'],
  ['darkflow', 'dark', 'flow'],
  ['sunburst', 'sun', 'burst'],
  ['skyfall', 'sky', 'fall'],
  ['deadlock', 'dead', 'lock'],
  ['firewall', 'fire', 'wall'],
  ['backbone', 'back', 'bone'],
  ['mainframe', 'main', 'frame'],
  ['downlink', 'down', 'link'],
  ['hardwire', 'hard', 'wire'],
  ['darkstar', 'dark', 'star'],
  ['rimworld', 'rim', 'world'],
];

export function pickWord(level: number, type?: EnemyType, forceTier?: number): string {
  if (type === 'fast') {
    return FAST_WORDS[Math.floor(Math.random() * FAST_WORDS.length)];
  }

  if (type === 'splitter') {
    const entry = SPLITTER_WORDS[Math.floor(Math.random() * SPLITTER_WORDS.length)];
    return entry[0]; // full word
  }

  if (forceTier !== undefined && forceTier < WORDS_BY_TIER.length) {
    const pool = WORDS_BY_TIER[forceTier];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  let tier: number;
  const roll = Math.random();
  if (level < 3) {
    tier = roll < 0.8 ? 0 : 1;
  } else if (level < 6) {
    tier = roll < 0.4 ? 0 : roll < 0.85 ? 1 : 2;
  } else {
    tier = roll < 0.15 ? 0 : roll < 0.55 ? 1 : 2;
  }
  const pool = WORDS_BY_TIER[tier];
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getSplitChildren(word: string): [string, string] | null {
  for (const entry of SPLITTER_WORDS) {
    if (entry[0] === word) return [entry[1], entry[2]];
  }
  return null;
}
