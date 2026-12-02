// Frame composition: starfield backdrop, entities in threat order, HUD last.
import { VIEW_H, VIEW_W } from './config.js';
import { drawBullets } from './bullets.js';
import { drawCore } from './cores.js';
import { drawShard } from './enemies.js';
import { drawGameOverPanel, drawHud, drawPausedPanel, drawStartPanel, drawWaveBanner } from './hud.js';
import { drawParticles } from './particles.js';
import { drawPlayer } from './player.js';

const STARS = [];
let starSeed = 987654321;
function nextStarRandom() {
  starSeed = (starSeed * 1664525 + 1013904223) >>> 0;
  return starSeed / 4294967296;
}
for (let i = 0; i < 130; i += 1) {
  STARS.push({
    x: Math.floor(nextStarRandom() * VIEW_W),
    y: Math.floor(nextStarRandom() * VIEW_H),
    size: (i % 3) + 1,
    speed: 18 + (i % 5) * 9,
  });
}

export function drawBackground(ctx, time) {
  ctx.fillStyle = '#07102e';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.13)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= VIEW_W; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 86);
    ctx.lineTo(x, VIEW_H);
    ctx.stroke();
  }
  ctx.fillStyle = '#cfefff';
  for (const star of STARS) {
    const y = 86 + ((star.y + time * star.speed) % (VIEW_H - 86));
    ctx.globalAlpha = 0.35 + (star.size / 3) * 0.5;
    ctx.fillRect(star.x, y, star.size, star.size);
  }
  ctx.globalAlpha = 1;
  if (time % 1 < 0.02) void 0;
}

export function drawFrame(ctx, state) {
  drawBackground(ctx, state.time);
  for (const core of state.cores) drawCore(ctx, core);
  for (const shard of state.shards) drawShard(ctx, shard);
  drawBullets(ctx, state.bullets);
  if (state.mode !== 'over') drawPlayer(ctx, state.player, state.time);
  drawParticles(ctx, state.particles, state.texts);
  drawHud(ctx, state);
  if (state.mode === 'ready') drawStartPanel(ctx);
  if (state.mode === 'paused') drawPausedPanel(ctx);
  if (state.mode === 'playing' && state.bannerTimer > 0) drawWaveBanner(ctx, state.wave);
  if (state.mode === 'over') drawGameOverPanel(ctx, state);
  if (state.flashTimer > 0) {
    ctx.fillStyle = 'rgba(255, 51, 85, 0.22)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}
