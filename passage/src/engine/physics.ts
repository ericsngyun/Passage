// Drift / ambient passage animation
import { ROWS, target, MIN_W, MAX_W } from './passage';

// Ambient drift — passage walls breathe slightly
let driftPhase = 0;

export function drift(dt: number, dangerLevel: number = 0) {
  driftPhase += dt * (0.3 + dangerLevel * 2.0); // erratic when danger is high
  const amplitude = 2 + dangerLevel * 6;
  const freq = 0.15 + dangerLevel * 0.4;

  for (let r = 0; r < ROWS; r++) {
    const wave = Math.sin(driftPhase + r * freq) * amplitude;
    target[r] = Math.max(MIN_W, Math.min(MAX_W, target[r] + wave * dt));
  }
}

// Ripple: propagate width changes from a center row outward over time
const ripples: { row: number; amount: number; age: number }[] = [];

export function addRipple(row: number, amount: number) {
  ripples.push({ row, amount, age: 0 });
}

export function updateRipples(dt: number) {
  for (let i = ripples.length - 1; i >= 0; i--) {
    const rip = ripples[i];
    rip.age += dt;
    if (rip.age > 0.6) {
      ripples.splice(i, 1);
      continue;
    }
    const spread = Math.floor(rip.age * 15);
    const strength = rip.amount * (1 - rip.age / 0.6) * dt * 3;
    for (let dr = -spread; dr <= spread; dr++) {
      const r = (rip.row + dr + ROWS) % ROWS;
      const fade = 1 - Math.abs(dr) / (spread + 1);
      target[r] = Math.min(MAX_W, target[r] + strength * fade);
    }
  }
}

// Pulse: dramatic expansion for combo tier-ups
const pulses: { row: number; amount: number; age: number; speed: number }[] = [];

export function addPulse(row: number, amount: number, speed: number = 20) {
  pulses.push({ row, amount, age: 0, speed });
}

export function updatePulses(dt: number) {
  for (let i = pulses.length - 1; i >= 0; i--) {
    const p = pulses[i];
    p.age += dt;
    if (p.age > 0.8) {
      pulses.splice(i, 1);
      continue;
    }
    const spread = Math.floor(p.age * p.speed);
    const strength = p.amount * (1 - p.age / 0.8) * dt * 5;
    for (let dr = -spread; dr <= spread; dr++) {
      const r = (p.row + dr + ROWS) % ROWS;
      const fade = 1 - Math.abs(dr) / (spread + 1);
      target[r] = Math.min(MAX_W, target[r] + strength * fade);
    }
  }
}
