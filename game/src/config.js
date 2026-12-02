// Shared tuning for Ember Drift: view size, colours, and wave escalation.
export const VIEW_W = 960;
export const VIEW_H = 540;
export const PLAYER_RADIUS = 14;
export const START_LIVES = 3;
export const MAX_MULTIPLIER = 8;

export const COLORS = {
  ink: '#ffffff',
  dim: '#9fd8ff',
  ship: '#22d3ee',
  shipCore: '#fff7ae',
  flame: '#fb923c',
  shard: '#f0f',
  shardEdge: '#ff7ae6',
  weaver: '#a78bfa',
  splitter: '#fb7185',
  core: '#facc15',
  bullet: '#fef08a',
  danger: '#ff3355',
  panel: 'rgba(3, 7, 24, 0.82)',
};

export function waveQuota(wave) {
  return 8 + wave * 4;
}

export function spawnEvery(wave) {
  return Math.max(0.34, 0.95 - wave * 0.07);
}

export function shardSpeed(wave, rng) {
  return 92 + wave * 11 + rng() * 42;
}

export function pickShardKind(wave, rng) {
  const roll = rng();
  if (wave >= 5 && roll < 0.16) return 'splitter';
  if (wave >= 3 && roll < 0.42) return 'weaver';
  return 'shard';
}

export function createSeededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}
