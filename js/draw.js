// Canvas setup and small drawing helpers. Everything is drawn in a fixed 1280x720 space.
import { W, H, COLOR, FONT } from './config.js';

export const canvas = document.getElementById('game');
export const g = canvas.getContext('2d');
export let scale = 1;

export function fitCanvas() {
  const dpr = window.devicePixelRatio || 1;
  scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = Math.round(W * scale * dpr);
  canvas.height = Math.round(H * scale * dpr);
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
  g.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
}

export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export const rand = (min, max) => min + Math.random() * (max - min);
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const easeBack = (t) => {
  t = clamp(t, 0, 1);
  return 1 + 2.6 * Math.pow(t - 1, 3) + 1.6 * Math.pow(t - 1, 2);
};

export function text(str, x, y, size = 20, color = COLOR.white, align = 'left', weight = 800) {
  g.font = FONT.text(size, weight);
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(str, x, y);
}

export function pixelText(str, x, y, size = 24, color = COLOR.white, align = 'left', glow = null) {
  g.font = FONT.pixel(size);
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillStyle = COLOR.ink;
  g.fillText(str, x + size * 0.12, y + size * 0.12);
  if (glow) setGlow(glow, size * 0.6);
  g.fillStyle = color;
  g.fillText(str, x, y);
  setGlow(null);
}

export function textWidth(str, size, weight = 800) {
  g.font = FONT.text(size, weight);
  return g.measureText(str).width;
}

export function roundRect(x, y, w, h, r, fill, stroke, lineWidth = 2) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lineWidth; g.stroke(); }
}

export function circle(x, y, r, fill, stroke, lineWidth = 2) {
  g.beginPath();
  g.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lineWidth; g.stroke(); }
}

export function setGlow(color, blur = 16) {
  g.shadowColor = color || 'transparent';
  g.shadowBlur = color ? blur * 0.6 : 0;
}

// Yellow/black warning stripes, optionally moving.
export function stripes(x, y, w, h, offset = 0, color = COLOR.yellow) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
  g.fillStyle = COLOR.ink;
  for (let i = -h - 24; i < w + h; i += 24) {
    g.beginPath();
    g.moveTo(x + i + offset, y + h);
    g.lineTo(x + i + 12 + offset, y + h);
    g.lineTo(x + i + 12 + h + offset, y);
    g.lineTo(x + i + h + offset, y);
    g.fill();
  }
  g.restore();
}

// Line icons on a 24x24 grid, centred at (x, y).
const ICONS = {
  check: 'M-7 0 L-2 5 L8 -6',
  server: 'M-10 -12 h20 v6.5 h-20 Z M-10 -4 h20 v6.5 h-20 Z M-10 4 h20 v6.5 h-20 Z',
  pylon: 'M-3 -11 L3 -11 L7 11 M-3 -11 L-7 11 M-10 -7 L10 -7 M-8 -2 L8 -2 M-2 -7 L4.5 -2 M2 -7 L-4.5 -2 M-5 -2 L6 5 M5 -2 L-6 5 M-6.5 5 L6.5 5',
  building: 'M-10 10 L10 10 M-8 10 V-4 L0 -10 L8 -4 V10 M-4 10 V2 M0 10 V2 M4 10 V2',
  antenna: 'M0 -3 V11 M-5 11 L0 -3 L5 11 M-3 5 H3 M-4.5 -2 A5 5 0 0 1 -4.5 -9 M4.5 -2 A5 5 0 0 0 4.5 -9 M-8.5 1 A10 10 0 0 1 -8.5 -12 M8.5 1 A10 10 0 0 0 8.5 -12',
  cup: 'M-8 -4 H6 V5 A5 5 0 0 1 1 10 H-3 A5 5 0 0 1 -8 5 Z M6 -1 H9 A3 3 0 0 1 9 5 H6 M-4 -11 Q-2 -8 -4 -6 M0 -11 Q2 -8 0 -6',
  shield: 'M0 -11 L9 -7 V1 Q9 8 0 11 Q-9 8 -9 1 V-7 Z M-4 0 L-1 3 L5 -4',
  bug: 'M-6 -1 L-11 -4 M6 -1 L11 -4 M-6 4 L-11 4 M6 4 L11 4 M-5 8 L-9 11 M5 8 L9 11',
};
const FILLED = {
  bolt: 'M2 -11 L-7 2 L-1 2 L-3 11 L7 -3 L1 -3 Z',
  warn: 'M0 -10 L10 8 L-10 8 Z',
  bug: 'M0 -6 a6 8 0 1 0 0.01 0 Z M0 -11 a4 4 0 1 0 0.01 0 Z',
};

export function icon(name, x, y, size, color) {
  g.save();
  g.translate(x, y);
  g.scale(size / 24, size / 24);
  g.strokeStyle = g.fillStyle = color;
  g.lineWidth = 2.6;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (FILLED[name]) g.fill(new Path2D(FILLED[name]));
  if (ICONS[name]) g.stroke(new Path2D(ICONS[name]));
  if (name === 'warn') {
    g.fillStyle = COLOR.red;
    g.fill(new Path2D('M-1.3 -3 h2.6 v6 h-2.6 Z M-1.3 4.6 h2.6 v2.4 h-2.6 Z'));
  }
  g.restore();
}
