// Golden cores: the risk reward. They fall where shards died, so grabbing
// one usually means flying toward the next threat.
import { COLORS } from './config.js';

export function dropCore(x, y, rng) {
  return {
    x,
    y,
    vx: (rng() - 0.5) * 36,
    vy: 105 + rng() * 35,
    r: 11,
    phase: rng() * Math.PI * 2,
  };
}

export function updateCores(cores, player, dt, time) {
  for (const core of cores) {
    const dx = player.x - core.x;
    const dy = player.y - core.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 78 && dist > 1) {
      core.x += (dx / dist) * 190 * dt;
      core.y += (dy / dist) * 190 * dt;
    } else {
      core.x += core.vx * dt;
      core.y += core.vy * dt;
    }
    core.pulse = 1 + Math.sin(time * 6 + core.phase) * 0.14;
  }
}

export function drawCore(ctx, core) {
  const r = core.r * (core.pulse || 1);
  ctx.save();
  ctx.translate(core.x, core.y);
  ctx.strokeStyle = COLORS.core;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = COLORS.core;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
