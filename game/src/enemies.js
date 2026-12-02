// Void shards: spawning, drift patterns, and bold readable shapes.
import { COLORS, VIEW_W, pickShardKind, shardSpeed } from './config.js';

export function spawnShard(rng, wave, forcedKind) {
  const kind = forcedKind || pickShardKind(wave, rng);
  const base = {
    x: 40 + rng() * (VIEW_W - 80),
    y: -30,
    vx: (rng() - 0.5) * 30,
    vy: shardSpeed(wave, rng),
    phase: rng() * Math.PI * 2,
    spin: (rng() - 0.5) * 2.4,
    angle: rng() * Math.PI * 2,
    grazed: false,
    kind,
  };
  if (kind === 'splitter') return { ...base, r: 23, hp: 2 };
  if (kind === 'mini') return { ...base, r: 10, hp: 1, vy: base.vy + 55 };
  if (kind === 'weaver') return { ...base, r: 16, hp: 1 };
  return { ...base, r: 16, hp: 1 };
}

export function splitShard(shard, rng) {
  const left = spawnShard(rng, 1, 'mini');
  const right = spawnShard(rng, 1, 'mini');
  left.x = shard.x - 14;
  left.y = shard.y;
  left.vx = -70;
  right.x = shard.x + 14;
  right.y = shard.y;
  right.vx = 70;
  return [left, right];
}

export function updateShards(shards, dt, time) {
  for (const shard of shards) {
    shard.angle += shard.spin * dt;
    if (shard.kind === 'weaver') {
      shard.x += Math.sin(time * 3.1 + shard.phase) * 120 * dt;
    }
    shard.x += shard.vx * dt;
    shard.y += shard.vy * dt;
    if (shard.x < 22) shard.x = 22;
    if (shard.x > VIEW_W - 22) shard.x = VIEW_W - 22;
  }
}

function shardFill(kind) {
  if (kind === 'weaver') return COLORS.weaver;
  if (kind === 'splitter') return COLORS.splitter;
  if (kind === 'mini') return '#ff8fab';
  return COLORS.shard;
}

export function drawShard(ctx, shard) {
  ctx.save();
  ctx.translate(shard.x, shard.y);
  ctx.rotate(shard.angle);
  ctx.fillStyle = shardFill(shard.kind);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  const r = shard.r;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.72, -r * 0.25);
  ctx.lineTo(r, r * 0.55);
  ctx.lineTo(0, r);
  ctx.lineTo(-r, r * 0.55);
  ctx.lineTo(-r * 0.72, -r * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1b0533';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(4, r * 0.3), 0, Math.PI * 2);
  ctx.fill();
  if (shard.kind === 'splitter' && shard.hp === 1) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -10);
    ctx.lineTo(2, 0);
    ctx.lineTo(-4, 10);
    ctx.stroke();
  }
  ctx.restore();
}
