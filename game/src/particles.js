// Sparks and floating score text: every kill, graze, and hit explains itself.
export function burst(particles, x, y, color, count, rng) {
  for (let i = 0; i < count; i += 1) {
    const angle = rng() * Math.PI * 2;
    const speed = 60 + rng() * 230;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.45 + rng() * 0.4,
      maxLife: 0.85,
      color,
      size: 2 + rng() * 3,
    });
  }
}

export function addFloatText(texts, x, y, label, color) {
  texts.push({ x, y, label, color, life: 0.9 });
}

export function updateParticles(particles, texts, dt) {
  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 160 * dt;
    p.life -= dt;
  }
  for (const t of texts) {
    t.y -= 42 * dt;
    t.life -= dt;
  }
}

export function drawParticles(ctx, particles, texts) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px Arial, sans-serif';
  for (const t of texts) {
    ctx.globalAlpha = Math.max(0, Math.min(1, t.life / 0.5));
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#050816';
    ctx.strokeText(t.label, t.x, t.y);
    ctx.fillStyle = t.color;
    ctx.fillText(t.label, t.x, t.y);
  }
  ctx.globalAlpha = 1;
}
