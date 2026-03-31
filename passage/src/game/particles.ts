// Particle system — character-based particles, bursts, floating text, trails

const PARTICLE_CHARS = '.*+×·⊹✦✧◇◆▪▫●○∘';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  r: number;
  g: number;
  b: number;
  char: string;        // character to render
  rotation: number;    // visual rotation
  rotSpeed: number;
}

interface FloatingText {
  text: string;
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  scale: number;
  color: [number, number, number];
}

interface Trail {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  char: string;
  r: number;
  g: number;
  b: number;
}

const particles: Particle[] = [];
const floatingTexts: FloatingText[] = [];
const trails: Trail[] = [];

export function burst(x: number, y: number, count: number, color: [number, number, number] = [240, 200, 90]) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 50 + Math.random() * 180;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.5 + Math.random() * 0.6,
      maxLife: 0.5 + Math.random() * 0.6,
      size: 8 + Math.random() * 4,
      r: color[0],
      g: color[1],
      b: color[2],
      char: PARTICLE_CHARS[Math.floor(Math.random() * PARTICLE_CHARS.length)],
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 8,
    });
  }
}

// Directional burst — for combo tier-ups
export function directionalBurst(x: number, y: number, count: number, angle: number, spread: number, color: [number, number, number]) {
  for (let i = 0; i < count; i++) {
    const a = angle + (Math.random() - 0.5) * spread;
    const speed = 80 + Math.random() * 200;
    particles.push({
      x,
      y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      life: 0.6 + Math.random() * 0.5,
      maxLife: 0.6 + Math.random() * 0.5,
      size: 9 + Math.random() * 5,
      r: color[0],
      g: color[1],
      b: color[2],
      char: '✦✧⊹×+*'[Math.floor(Math.random() * 6)],
      rotation: 0,
      rotSpeed: (Math.random() - 0.5) * 10,
    });
  }
}

// Word explosion — the destroyed word's characters fly apart
export function wordExplosion(word: string, x: number, y: number, color: [number, number, number]) {
  const charW = 8;
  const startX = x - (word.length * charW) / 2;
  for (let i = 0; i < word.length; i++) {
    const cx = startX + i * charW;
    const angle = Math.random() * Math.PI * 2;
    const speed = 30 + Math.random() * 100;
    particles.push({
      x: cx,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      life: 0.8 + Math.random() * 0.5,
      maxLife: 0.8 + Math.random() * 0.5,
      size: 11,
      r: color[0],
      g: color[1],
      b: color[2],
      char: word[i],
      rotation: 0,
      rotSpeed: (Math.random() - 0.5) * 4,
    });
  }
}

export function floatText(text: string, x: number, y: number, color: [number, number, number] = [240, 200, 90], scale: number = 1) {
  floatingTexts.push({
    text,
    x,
    y,
    vy: -60,
    life: 1.2,
    maxLife: 1.2,
    scale,
    color,
  });
}

export function addTrail(x: number, y: number, char: string, color: [number, number, number]) {
  trails.push({
    x,
    y,
    life: 0.3,
    maxLife: 0.3,
    char,
    r: color[0],
    g: color[1],
    b: color[2],
  });
}

export function updateParticles(dt: number) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 80 * dt; // gravity
    p.vx *= 0.98;     // drag
    p.rotation += p.rotSpeed * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y += ft.vy * dt;
    ft.vy *= 0.96; // decelerate
    ft.life -= dt;
    if (ft.life <= 0) floatingTexts.splice(i, 1);
  }

  for (let i = trails.length - 1; i >= 0; i--) {
    trails[i].life -= dt;
    if (trails[i].life <= 0) trails.splice(i, 1);
  }
}

export function drawParticles(ctx: CanvasRenderingContext2D) {
  // Trails (behind everything)
  ctx.save();
  ctx.font = '9px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const t of trails) {
    const alpha = (t.life / t.maxLife) * 0.4;
    ctx.fillStyle = `rgba(${t.r},${t.g},${t.b},${alpha})`;
    ctx.fillText(t.char, t.x, t.y);
  }
  ctx.restore();

  // Character particles
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const p of particles) {
    const alpha = (p.life / p.maxLife) * 0.9;
    const size = p.size * (0.5 + 0.5 * (p.life / p.maxLife));
    ctx.font = `${Math.round(size)}px "Space Mono", monospace`;
    ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${alpha})`;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillText(p.char, 0, 0);
    ctx.restore();
  }
  ctx.restore();

  // Floating text
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const ft of floatingTexts) {
    const alpha = (ft.life / ft.maxLife) * 0.95;
    const bounce = ft.life > ft.maxLife * 0.8 ? 1 + (1 - ft.life / ft.maxLife / 0.8) * 0.3 : 1;
    const fontSize = Math.round(14 * ft.scale * bounce);
    ctx.font = `bold ${fontSize}px "Space Mono", monospace`;

    // Glow
    ctx.shadowColor = `rgba(${ft.color[0]},${ft.color[1]},${ft.color[2]},${alpha * 0.6})`;
    ctx.shadowBlur = 8;
    ctx.fillStyle = `rgba(${ft.color[0]},${ft.color[1]},${ft.color[2]},${alpha})`;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

export function clearParticles() {
  particles.length = 0;
  floatingTexts.length = 0;
  trails.length = 0;
}
