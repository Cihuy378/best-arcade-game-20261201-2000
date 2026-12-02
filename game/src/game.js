// Ember Drift core loop: waves, risk scoring, collisions, and restarts.
// One rule to learn: shatter shards and grab their gold cores. Flying close
// to shards raises the RISK multiplier, so safe play scores slowly.
import { MAX_MULTIPLIER, START_LIVES, createSeededRandom, spawnEvery, waveQuota } from './config.js';
import { createBullet, updateBullets } from './bullets.js';
import { dropCore, updateCores } from './cores.js';
import { spawnShard, splitShard, updateShards } from './enemies.js';
import { InputState } from './input.js';
import { addFloatText, burst, updateParticles } from './particles.js';
import { createPlayer, resetPlayer, updatePlayer } from './player.js';
import { drawFrame } from './render.js';

export function createGame(canvas) {
  const ctx = canvas.getContext('2d');
  const input = new InputState(canvas);
  const state = {
    mode: 'ready',
    time: 0,
    score: 0,
    lives: START_LIVES,
    wave: 1,
    killsInWave: 0,
    multiplier: 1,
    bestMultiplier: 1,
    riskPoints: 0,
    riskTimer: 0,
    spawnTimer: 0.4,
    bannerTimer: 0,
    flashTimer: 0,
    player: createPlayer(),
    shards: [],
    bullets: [],
    cores: [],
    particles: [],
    texts: [],
    rng: Math.random,
    shotFrozen: false,
  };

  function addRisk(amount) {
    state.riskPoints = Math.min(MAX_MULTIPLIER - 1, state.riskPoints + amount);
    state.riskTimer = 2.6;
    state.multiplier = 1 + Math.floor(state.riskPoints);
    if (state.multiplier > state.bestMultiplier) state.bestMultiplier = state.multiplier;
  }

  function startRun() {
    state.mode = 'playing';
    state.score = 0;
    state.lives = START_LIVES;
    state.wave = 1;
    state.killsInWave = 0;
    state.multiplier = 1;
    state.bestMultiplier = 1;
    state.riskPoints = 0;
    state.riskTimer = 0;
    state.spawnTimer = 0.35;
    state.bannerTimer = 1.3;
    state.flashTimer = 0;
    state.shards = [];
    state.bullets = [];
    state.cores = [];
    state.particles = [];
    state.texts = [];
    resetPlayer(state.player);
    input.clearPressed();
  }

  function advanceWaveIfReady() {
    if (state.killsInWave < waveQuota(state.wave)) return;
    state.wave += 1;
    state.killsInWave = 0;
    state.bannerTimer = 1.4;
    state.score += 100 * state.wave;
    if (state.wave % 3 === 0 && state.lives < 5) {
      state.lives += 1;
      addFloatText(state.texts, state.player.x, state.player.y - 44, 'EXTRA LIFE', '#7CFC98');
    }
  }

  function killShard(shard) {
    const gained = 25 * state.multiplier;
    state.score += gained;
    state.killsInWave += 1;
    burst(state.particles, shard.x, shard.y, '#ff7ae6', 14, state.rng);
    addFloatText(state.texts, shard.x, shard.y - 10, '+' + gained, '#ffffff');
    const dropChance = shard.kind === 'splitter' ? 0.65 : 0.34;
    if (state.rng() < dropChance) {
      state.cores.push(dropCore(shard.x, shard.y, state.rng));
    }
    if (shard.kind === 'splitter') {
      state.shards.push(...splitShard(shard, state.rng));
    }
    advanceWaveIfReady();
  }

  function loseLife(shard) {
    state.lives -= 1;
    state.flashTimer = 0.22;
    burst(state.particles, state.player.x, state.player.y, '#ff3355', 26, state.rng);
    addFloatText(state.texts, state.player.x, state.player.y - 40, 'HULL BREACH', '#ff3355');
    state.riskPoints = 0;
    state.multiplier = 1;
    state.riskTimer = 0;
    shard.y = 9999;
    if (state.lives <= 0) {
      state.mode = 'over';
      burst(state.particles, state.player.x, state.player.y, '#22d3ee', 40, state.rng);
    } else {
      state.player.invuln = 2;
    }
  }

  function resolveCollisions() {
    for (const bullet of state.bullets) {
      for (const shard of state.shards) {
        const dist = Math.hypot(bullet.x - shard.x, bullet.y - shard.y);
        if (dist < shard.r + 7) {
          bullet.y = -9999;
          shard.hp -= 1;
          burst(state.particles, bullet.x, bullet.y, '#fef08a', 4, state.rng);
          if (shard.hp <= 0) {
            killShard(shard);
            shard.y = 9999;
          }
          break;
        }
      }
    }
    for (const core of state.cores) {
      const dist = Math.hypot(core.x - state.player.x, core.y - state.player.y);
      if (dist < core.r + state.player.r + 5) {
        core.y = 9999;
        const gained = 50 * state.multiplier;
        state.score += gained;
        addRisk(1);
        burst(state.particles, core.x, core.y, '#facc15', 10, state.rng);
        addFloatText(state.texts, core.x, core.y - 14, '+' + gained + ' CORE', '#facc15');
      }
    }
    if (state.mode !== 'playing') return;
    for (const shard of state.shards) {
      if (shard.y > 9000) continue;
      const dist = Math.hypot(shard.x - state.player.x, shard.y - state.player.y);
      const hitRange = shard.r + state.player.r - 3;
      if (state.player.invuln <= 0 && dist < hitRange) {
        loseLife(shard);
        if (state.mode !== 'playing') return;
      } else if (!shard.grazed && dist < hitRange + 34) {
        shard.grazed = true;
        const gained = 10 * state.multiplier;
        state.score += gained;
        addRisk(0.6);
        addFloatText(state.texts, state.player.x, state.player.y - 34, 'GRAZE +' + gained, '#9fd8ff');
      }
    }
  }

  function updatePlaying(dt) {
    updatePlayer(state.player, input, dt);
    if (input.wantsFire() && state.player.fireTimer <= 0) {
      state.bullets.push(createBullet(state.player.x, state.player.y - 22));
      if (state.multiplier >= 4) {
        state.bullets.push(createBullet(state.player.x - 11, state.player.y - 14));
        state.bullets.push(createBullet(state.player.x + 11, state.player.y - 14));
      }
      state.player.fireTimer = 0.14;
    }
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0 && state.shards.length < 22) {
      state.shards.push(spawnShard(state.rng, state.wave));
      state.spawnTimer = spawnEvery(state.wave);
    }
    if (state.riskTimer > 0) {
      state.riskTimer -= dt;
    } else if (state.riskPoints > 0) {
      state.riskPoints = Math.max(0, state.riskPoints - 0.7 * dt);
      state.multiplier = 1 + Math.floor(state.riskPoints);
    }
    updateBullets(state.bullets, dt);
    updateShards(state.shards, dt, state.time);
    updateCores(state.cores, state.player, dt, state.time);
    resolveCollisions();
    state.bullets = state.bullets.filter((b) => b.y > 70 && b.y < 9000);
    state.shards = state.shards.filter((s) => s.y < 575);
    state.cores = state.cores.filter((c) => c.y < 575);
  }

  function update(dt) {
    state.time += dt;
    input.tick(dt);
    if (state.bannerTimer > 0) state.bannerTimer -= dt;
    if (state.flashTimer > 0) state.flashTimer -= dt;
    if (input.takePressed('r')) {
      startRun();
      return;
    }
    if (state.mode === 'ready') {
      if (input.takePressed(' ') || input.takePressed('click') || input.takePressed('enter')) startRun();
    } else if (state.mode === 'playing') {
      if (input.takePressed('p') || input.takePressed('escape')) state.mode = 'paused';
      else updatePlaying(dt);
    } else if (state.mode === 'paused') {
      if (input.takePressed('p') || input.takePressed('escape')) state.mode = 'playing';
    } else if (state.mode === 'over') {
      updateShards(state.shards, dt, state.time);
      if (input.takePressed('enter') || input.takePressed('click')) startRun();
    }
    updateParticles(state.particles, state.texts, dt);
    state.particles = state.particles.filter((p) => p.life > 0);
    state.texts = state.texts.filter((t) => t.life > 0);
    input.clearPressed();
  }

  function placeShard(kind, x, y) {
    const shard = spawnShard(state.rng, state.wave, kind);
    shard.x = x;
    shard.y = y;
    shard.vy = 70;
    shard.vx = 0;
    state.shards.push(shard);
    return shard;
  }

  function setupShot(name, seed) {
    state.rng = createSeededRandom(seed || 7);
    startRun();
    state.rng = createSeededRandom(seed || 7);
    state.shotFrozen = true;
    if (name === 'wave') {
      state.wave = 7;
      state.score = 38900;
      state.lives = 2;
      state.killsInWave = 19;
      state.riskPoints = 5;
      state.multiplier = 6;
      state.bestMultiplier = 6;
      state.bannerTimer = 1.2;
      state.player.x = 430;
      state.player.y = 440;
      placeShard('splitter', 300, 210);
      placeShard('weaver', 560, 180);
      placeShard('shard', 700, 260);
      placeShard('weaver', 180, 300);
      placeShard('shard', 820, 150);
      placeShard('mini', 480, 300);
      placeShard('shard', 640, 340);
      placeShard('splitter', 120, 180);
      state.cores.push(dropCore(500, 360, state.rng));
      state.cores.push(dropCore(250, 390, state.rng));
    } else if (name === 'over') {
      state.wave = 8;
      state.score = 45210;
      state.lives = 0;
      state.bestMultiplier = 7;
      state.multiplier = 1;
      state.mode = 'over';
      state.bannerTimer = 0;
      placeShard('shard', 220, 220);
      placeShard('weaver', 740, 200);
      placeShard('shard', 830, 330);
      placeShard('mini', 140, 360);
      burst(state.particles, 480, 430, '#22d3ee', 22, state.rng);
    } else {
      state.wave = 3;
      state.score = 12480;
      state.lives = 3;
      state.killsInWave = 11;
      state.riskPoints = 4;
      state.multiplier = 5;
      state.bestMultiplier = 5;
      state.bannerTimer = 0;
      state.player.x = 480;
      state.player.y = 438;
      placeShard('shard', 300, 220);
      placeShard('weaver', 620, 190);
      placeShard('shard', 760, 300);
      placeShard('shard', 170, 320);
      placeShard('weaver', 470, 150);
      placeShard('mini', 560, 320);
      placeShard('shard', 850, 180);
      placeShard('shard', 380, 330);
      placeShard('weaver', 660, 420);
      placeShard('mini', 320, 440);
      state.cores.push(dropCore(520, 350, state.rng));
      state.cores.push(dropCore(240, 410, state.rng));
      state.cores.push(dropCore(700, 400, state.rng));
      burst(state.particles, 620, 250, '#ff7ae6', 16, state.rng);
      addFloatText(state.texts, 620, 235, '+125', '#ffffff');
      addFloatText(state.texts, 520, 330, '+250 CORE', '#facc15');
      addFloatText(state.texts, 480, 404, 'GRAZE +50', '#9fd8ff');
    }
    state.player.invuln = 0;
    if (state.mode === 'playing') {
      for (let i = 0; i < 5; i += 1) {
        state.bullets.push(createBullet(state.player.x, state.player.y - 30 - i * 52));
      }
      if (state.multiplier >= 4) {
        state.bullets.push(createBullet(state.player.x - 11, state.player.y - 70));
        state.bullets.push(createBullet(state.player.x + 11, state.player.y - 70));
      }
    }
    for (let step = 0; step < 10; step += 1) {
      updateParticles(state.particles, state.texts, 1 / 60);
      updateCores(state.cores, state.player, 1 / 60, state.time);
    }
    drawFrame(ctx, state);
    window.__emberShotReady = true;
  }

  let lastStamp = 0;
  function loop(stamp) {
    const dt = lastStamp ? Math.min(0.033, (stamp - lastStamp) / 1000) : 1 / 60;
    lastStamp = stamp;
    if (!state.shotFrozen) update(dt);
    drawFrame(ctx, state);
    requestAnimationFrame(loop);
  }

  return {
    state,
    startRun,
    setupShot,
    start() {
      requestAnimationFrame(loop);
    },
  };
}
