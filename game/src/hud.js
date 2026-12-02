// Heads-up display: score at the top, lives in the corner, wave on the
// right, plus the start, wave, pause, and game-over panels.
import { COLORS, VIEW_H, VIEW_W, waveQuota } from './config.js';

function drawShipIcon(ctx, x, y) {
  ctx.fillStyle = COLORS.ship;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - 11);
  ctx.lineTo(x + 9, y + 8);
  ctx.lineTo(x - 9, y + 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

export function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(3, 7, 24, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, 86);
  ctx.strokeStyle = COLORS.ship;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 86);
  ctx.lineTo(VIEW_W, 86);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.dim;
  ctx.font = 'bold 17px Arial, sans-serif';
  ctx.fillText('LIVES', 18, 28);
  for (let i = 0; i < state.lives; i += 1) {
    drawShipIcon(ctx, 34 + i * 34, 58);
  }
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.fillText('x' + state.lives, 34 + state.lives * 34, 66);

  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.dim;
  ctx.font = 'bold 17px Arial, sans-serif';
  ctx.fillText('SCORE', VIEW_W / 2, 28);
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'bold 40px Arial, sans-serif';
  ctx.fillText(String(state.score).padStart(6, '0'), VIEW_W / 2, 70);
  ctx.fillStyle = COLORS.core;
  ctx.font = 'bold 19px Arial, sans-serif';
  ctx.fillText('RISK x' + state.multiplier, VIEW_W / 2 + 150, 66);

  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.dim;
  ctx.font = 'bold 17px Arial, sans-serif';
  ctx.fillText('WAVE', VIEW_W - 18, 28);
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'bold 36px Arial, sans-serif';
  ctx.fillText(String(state.wave), VIEW_W - 18, 68);
  ctx.fillStyle = COLORS.dim;
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillText(state.killsInWave + '/' + waveQuota(state.wave), VIEW_W - 18, 84);
}

function panel(ctx, title, lines) {
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(180, 150, 600, 240);
  ctx.strokeStyle = COLORS.ship;
  ctx.lineWidth = 4;
  ctx.strokeRect(180, 150, 600, 240);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'bold 52px Arial, sans-serif';
  ctx.fillText(title, VIEW_W / 2, 225);
  ctx.font = 'bold 24px Arial, sans-serif';
  lines.forEach((line, index) => {
    ctx.fillText(line, VIEW_W / 2, 275 + index * 38);
  });
}

export function drawStartPanel(ctx) {
  panel(ctx, 'EMBER DRIFT', [
    'Shatter shards. Grab gold cores.',
    'Close calls raise your RISK multiplier.',
    'Click or press Space to launch',
  ]);
}

export function drawWaveBanner(ctx, wave) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 54px Arial, sans-serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#050816';
  ctx.strokeText('WAVE ' + wave, VIEW_W / 2, 250);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('WAVE ' + wave, VIEW_W / 2, 250);
}

export function drawPausedPanel(ctx) {
  panel(ctx, 'PAUSED', ['Press P to keep flying', 'Press R for an instant restart']);
}

export function drawGameOverPanel(ctx, state) {
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(150, 130, 660, 280);
  ctx.strokeStyle = COLORS.danger;
  ctx.lineWidth = 4;
  ctx.strokeRect(150, 130, 660, 280);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.danger;
  ctx.font = 'bold 58px Arial, sans-serif';
  ctx.fillText('GAME OVER', VIEW_W / 2, 205);
  ctx.fillStyle = COLORS.dim;
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.fillText('FINAL SCORE', VIEW_W / 2, 252);
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'bold 52px Arial, sans-serif';
  ctx.fillText(String(state.score).padStart(6, '0'), VIEW_W / 2, 308);
  ctx.font = 'bold 23px Arial, sans-serif';
  ctx.fillText('Wave reached: ' + state.wave + '   Best risk: x' + state.bestMultiplier, VIEW_W / 2, 350);
  ctx.fillStyle = COLORS.core;
  ctx.fillText('Press R or click to fly again', VIEW_W / 2, 388);
  void VIEW_H;
}
