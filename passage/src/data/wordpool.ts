// Enemy words — short, satisfying to type, themed around space/passage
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
];

export function pickWord(level: number): string {
  // Bias toward harder tiers as level increases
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
