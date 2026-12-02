// The ember ship: position, steering, invulnerability, and its drawing.
import { COLORS, PLAYER_RADIUS, VIEW_H, VIEW_W, clamp } from './config.js';

export function createPlayer() {
  return {
    x: VIEW_W / 2,
    y: VIEW_H - 92,
    r: PLAYER_RADIUS,
    tilt: 0,
    invuln: 0,
    fireTimer: 0,
  };
}

export function resetPlayer(player) {
  player.x = VIEW_W / 2;
  player.y = VIEW_H - 92;
  player.tilt = 0;
  player.invuln = 0;
  player.fireTimer = 0;
}

export function updatePlayer(player, input, dt) {
  if (player.invuln > 0) player.invuln -= dt;
  if (player.fireTimer > 0) player.fireTimer -= dt;
  const move = input.moveVector();
  const keySpeed = 430;
  let vx = move.x * keySpeed;
  let vy = move.y * keySpeed;
  const usingKeys = move.x !== 0 || move.y !== 0;
  if (!usingKeys && input.mouseSeen && input.mouseFresh > 0) {
    const dx = input.mouseX - player.x;
    const dy = input.mouseY - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) {
      const speed = Math.min(920, dist * 10);
      vx = (dx / dist) * speed;
      vy = (dy / dist) * speed;
    } else {
      vx = 0;
      vy = 0;
    }
  }
  player.x = clamp(player.x + vx * dt, 24, VIEW_W - 24);
  player.y = clamp(player.y + vy * dt, 120, VIEW_H - 26);
  player.tilt = clamp(vx / 900, -0.45, 0.45);
}

export function drawPlayer(ctx, player, time) {
  const blinkOff = player.invuln > 0 && Math.floor(time * 14) % 2 === 0;
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.tilt);
  if (!blinkOff) {
    const flame = 12 + Math.sin(time * 34) * 4;
    ctx.fillStyle = COLORS.flame;
    ctx.beginPath();
    ctx.moveTo(-6, 12);
    ctx.lineTo(0, 12 + flame);
    ctx.lineTo(6, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.ship;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(16, 12);
    ctx.lineTo(6, 7);
    ctx.lineTo(-6, 7);
    ctx.lineTo(-16, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.shipCore;
    ctx.beginPath();
    ctx.arc(0, -4, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (player.invuln > 0) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
