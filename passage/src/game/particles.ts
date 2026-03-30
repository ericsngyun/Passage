// Particle system for word-kill bursts and combo numbers

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;    // remaining life (s)
  maxLife: number;
  size: number;
  r: number;
  g: number;
  b: number;
}

interface FloatingText {
  text: string;
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
}

const particles: Particle[] = [];
const floatingTexts: FloatingText[] = [];

export function burst(x: number, y: number, count: number, color: [number, number, number] = [240, 200, 90]) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 120;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.4 + Math.random() * 0.4,
      maxLife: 0.4 + Math.random() * 0.4,
      size: 1.5 + Math.random() * 2.5,
      r: color[0],
      g: color[1],
      b: color[2],
    });
  }
}

export function floatText(text: string, x: number, y: number) {
  floatingTexts.push({
    text,
    x,
    y,
    vy: -50,
    life: 1.0,
    maxLife: 1.0,
  });
}

export function updateParticles(dt: number) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 60 * dt; // gravity
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y += ft.vy * dt;
    ft.life -= dt;
    if (ft.life <= 0) floatingTexts.splice(i, 1);
  }
}

export function drawParticles(ctx: CanvasRenderingContext2D) {
  for (const p of particles) {
    const alpha = (p.life / p.maxLife) * 0.9;
    ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${alpha})`;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }

  ctx.font = 'bold 14px "Space Mono", monospace';
  ctx.textAlign = 'center';
  for (const ft of floatingTexts) {
    const alpha = (ft.life / ft.maxLife) * 0.9;
    ctx.fillStyle = `rgba(240,200,90,${alpha})`;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.textAlign = 'left';
}

export function clearParticles() {
  particles.length = 0;
  floatingTexts.length = 0;
}
