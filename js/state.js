// Shared game state and small visual effects (particles, rings, floating score).
import { HP_MAX, COLOR } from './config.js';
import { g, circle, pixelText, rand, clamp, easeOut, setGlow } from './draw.js';

export const state = {
  mode: 'title',
  time: 0,
  modeStart: 0,
  theme: null,
  company: '',
  score: 0,
  shownScore: 0,
  hp: HP_MAX,
  combo: 1,
  comboPop: 0,
  rapidFire: 0,
  shake: 0,
  flash: 0,
  freeze: 0,
  phase: 0,
  level: null,
  callout: null,
  stats: null,
};

export function setMode(mode) {
  state.mode = mode;
  state.modeStart = state.time;
}

export function resetRun() {
  Object.assign(state, { score: 0, shownScore: 0, hp: HP_MAX, combo: 1, rapidFire: 0, phase: 0 });
  state.stats = { shots: 0, hits: 0, blocked: 0, leaked: 0, friendly: 0, delivered: 0, bestCombo: 1, bossDown: false };
  effects.length = 0;
}

export function addScore(points, x, y) {
  state.score = Math.max(0, state.score + points);
  if (x != null) floatText((points > 0 ? '+' : '') + points, x, y, points > 0 ? COLOR.yellow : COLOR.red);
}

export function shout(message, color = COLOR.yellow) {
  state.callout = { message, color, at: state.time };
}

// ---------- effects ----------
const effects = [];

export function burst(x, y, color, count = 10, speed = 320) {
  for (let i = 0; i < count; i++) {
    const a = rand(0, Math.PI * 2), v = rand(speed * 0.35, speed);
    effects.push({ kind: 'dot', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.3, 0.7), color, r: rand(2, 4.5) });
  }
}

export function ring(x, y, color = COLOR.yellow, radius = 50) {
  effects.push({ kind: 'ring', x, y, color, radius, life: 0.45, max: 0.45 });
}

export function shards(x, y, color, count = 5) {
  for (let i = 0; i < count; i++) {
    const a = rand(0, Math.PI * 2), v = rand(140, 380);
    effects.push({ kind: 'shard', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, rot: rand(0, 6), spin: rand(-12, 12), size: rand(5, 11), life: rand(0.5, 0.9), color });
  }
}

export function confetti(count, width) {
  for (let i = 0; i < count; i++) {
    effects.push({ kind: 'confetti', x: rand(0, width), y: rand(-140, 0), vx: rand(-40, 40), vy: rand(80, 260), life: rand(1.4, 2.6), color: Math.random() < 0.7 ? COLOR.yellow : COLOR.white, r: rand(3, 6) });
  }
}

export function floatText(label, x, y, color) {
  effects.push({ kind: 'text', label, x, y, color, life: 1 });
}

export function updateAndDrawEffects(dt) {
  for (let i = effects.length - 1; i >= 0; i--) {
    const e = effects[i];
    e.life -= dt;
    if (e.life <= 0) { effects.splice(i, 1); continue; }
    g.globalAlpha = clamp(e.life * 2.5, 0, 1);
    if (e.kind === 'ring') {
      const p = 1 - e.life / e.max;
      setGlow(e.color, 14);
      circle(e.x, e.y, e.radius * easeOut(p) + 6, null, e.color, 7 * (1 - p) + 1);
      setGlow(null);
    } else if (e.kind === 'shard') {
      e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 600 * dt; e.rot += e.spin * dt;
      g.save();
      g.translate(e.x, e.y);
      g.rotate(e.rot);
      g.fillStyle = e.color;
      g.beginPath(); g.moveTo(-e.size, -e.size * 0.4); g.lineTo(e.size, -e.size * 0.2); g.lineTo(0, e.size * 0.6); g.fill();
      g.restore();
    } else if (e.kind === 'text') {
      e.y -= 55 * dt;
      pixelText(e.label, e.x, e.y, 16, e.color, 'center');
    } else {
      e.x += e.vx * dt; e.y += e.vy * dt;
      if (e.kind === 'confetti') e.vy += 30 * dt;
      else { e.vx *= 0.92; e.vy *= 0.92; }
      circle(e.x, e.y, e.r, e.color);
    }
    g.globalAlpha = 1;
  }
}
