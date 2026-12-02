// Player shots: fast, bright, and readable against every shard colour.
import { COLORS } from './config.js';

export function createBullet(x, y) {
  return { x, y, vy: -650, r: 4 };
}

export function updateBullets(bullets, dt) {
  for (const bullet of bullets) {
    bullet.y += bullet.vy * dt;
  }
}

export function drawBullets(ctx, bullets) {
  for (const bullet of bullets) {
    ctx.fillStyle = COLORS.bullet;
    ctx.beginPath();
    ctx.ellipse(bullet.x, bullet.y, 4, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y - 3, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}
