// Everything around the actual play: HUD, title, briefing, phase cards, countdown and transitions.
import { W, H, HP_MAX, COLOR, AUTHOR, FONT } from './config.js';
import { g, text, pixelText, textWidth, roundRect, stripes, setGlow, easeOut, easeBack, clamp } from './draw.js';
import { state } from './state.js';
import { pointer } from './input.js';
import { drawSystem, drawPlayer, drawPacket, drawPowerUp } from './entities.js';

export const START_BUTTON = { x: 72, y: 460, w: 330, h: 74 };

export function drawHud() {
  state.shownScore += (state.score - state.shownScore) * 0.18;
  if (Math.abs(state.score - state.shownScore) < 1) state.shownScore = state.score;

  const bg = g.createLinearGradient(0, 0, 0, 80);
  bg.addColorStop(0, 'rgba(10,14,28,.95)');
  bg.addColorStop(1, 'rgba(10,14,28,.75)');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, 76);
  stripes(0, 74, W, 3, (state.time * 20) % 24);

  pixelText('1UP', 28, 24, 12, COLOR.red);
  pixelText(String(Math.round(state.shownScore)).padStart(6, '0'), 28, 52, 24, COLOR.yellow, 'left', 'rgba(255,210,63,.5)');

  if (state.combo > 1) {
    const s = 1 + state.comboPop * 1.6;
    g.save();
    g.translate(262, 40);
    g.scale(s, s);
    roundRect(-38, -20, 76, 40, 20, COLOR.yellow);
    text('x' + state.combo, 0, 1, 22, COLOR.ink, 'center', 900);
    g.restore();
  }

  if (state.company) {
    pixelText('MISSION', W / 2, 24, 10, COLOR.dim, 'center');
    text(state.company, W / 2, 50, 21, COLOR.white, 'center', 900);
  }

  text(state.theme.system, W - 28 - HP_MAX * 34 - 12, 40, 14, COLOR.soft, 'right');
  for (let i = 0; i < HP_MAX; i++) {
    const alive = i < state.hp;
    g.save();
    g.translate(W - 28 - (HP_MAX - i) * 34 + 13, 40);
    g.fillStyle = alive ? (state.hp <= 2 ? COLOR.red : COLOR.yellow) : COLOR.panel2;
    g.fill(new Path2D('M0 -13 L11 -9 V0 Q11 9 0 13 Q-11 9 -11 0 V-9 Z'));
    g.restore();
  }
}

export function drawTitle(drawBackdrop) {
  const t = state.time - state.modeStart;
  const show = (k) => easeOut((t - k * 0.07) / 0.55);
  const slide = (k) => (1 - show(k)) * -60;
  drawBackdrop();

  const fade = g.createLinearGradient(0, 0, 820, 0);
  fade.addColorStop(0, 'rgba(10,14,28,.94)');
  fade.addColorStop(0.75, 'rgba(10,14,28,.55)');
  fade.addColorStop(1, 'rgba(10,14,28,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, 820, H);

  g.globalAlpha = show(0);
  pixelText(`EIN SPIEL VON ${AUTHOR.name.toUpperCase()}`, 72 + slide(0), 100, 11, COLOR.soft);

  g.globalAlpha = show(1);
  g.save();
  g.translate(64 + slide(1), 186);
  g.transform(1, 0, -0.14, 1, 0, 0);
  g.font = FONT.text(124, 900);
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  const chrome = g.createLinearGradient(0, -50, 0, 50);
  chrome.addColorStop(0, '#ffffff');
  chrome.addColorStop(0.55, '#e3e9f2');
  chrome.addColorStop(0.56, '#aeb9ca');
  chrome.addColorStop(1, '#f4f7fb');
  g.fillStyle = COLOR.ink;
  g.fillText('UPTIME', 6, 6);
  g.fillStyle = chrome;
  g.fillText('UPTIME', 0, 0);
  g.restore();
  stripes(72 + slide(1), 248, 430, 14, -(state.time * 30) % 24);

  g.globalAlpha = show(3);
  roundRect(72 + slide(3), 300, 470, 118, 18, 'rgba(24,33,61,.95)', COLOR.yellow, 3);
  pixelText('MISSION', 100 + slide(3), 332, 11, COLOR.dim);
  const name = state.company || 'Ihr Unternehmen';
  text(name, 100 + slide(3), 376, textWidth(name, 40, 900) > 410 ? 28 : 40, COLOR.yellow, 'left', 900);

  g.globalAlpha = show(4);
  const b = START_BUTTON;
  const hover = pointer.x > b.x && pointer.x < b.x + b.w && pointer.y > b.y && pointer.y < b.y + b.h;
  const pulse = 1 + Math.sin(state.time * 4) * 0.02 + (hover ? 0.04 : 0);
  g.save();
  g.translate(b.x + b.w / 2 + slide(4), b.y + b.h / 2);
  g.scale(pulse, pulse);
  setGlow('rgba(255,210,63,.6)', hover ? 30 : 18);
  roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 37, COLOR.yellow);
  setGlow(null);
  roundRect(-b.w / 2 + 8, -b.h / 2 + 5, b.w - 16, 24, 12, 'rgba(255,255,255,.3)');
  pixelText('PRESS START', 0, 2, 20, COLOR.ink, 'center');
  g.restore();

  g.globalAlpha = show(5);
  text('Maus bewegt  |  Klick schießt', 72, 592, 16, COLOR.dim, 'left', 600);
  pixelText('HI-SCORE  ' + String(Number(localStorage.getItem('uptime-best')) || 0).padStart(6, '0'), 72, 626, 12, COLOR.soft);
  g.globalAlpha = 1;

  // a small live preview on the right
  g.save();
  g.translate(720, 0);
  g.scale(0.72, 0.72);
  g.translate(0, 140);
  drawSystem(state.theme, HP_MAX, state.time);
  drawPlayer({ x: 300, y: 360 + Math.sin(state.time * 1.3) * 160, recoil: 0, muzzle: 0, hurt: 0 }, state.time);
  state.theme.bad.slice(0, 2).concat(state.theme.good.slice(0, 2)).forEach((label, k) => {
    const bad = k < 2;
    drawPacket({ x: 880 - ((state.time * 150 + k * 150) % 560), y: 210 + k * 110, w: textWidth(label, 17) + 66, label, bad, phase: k, born: -1, trail: [] }, state.theme, state.time);
  });
  g.restore();
}

export function drawBriefing(drawBackdrop) {
  const t = state.time - state.modeStart;
  const show = (k) => easeOut((t - k * 0.1) / 0.45);
  const slide = (k) => (1 - show(k)) * 90;
  drawBackdrop();
  g.fillStyle = 'rgba(10,14,28,.84)';
  g.fillRect(0, 0, W, H);

  const rows = [
    { label: state.theme.bad[0], bad: true, say: 'ABSCHIESSEN', color: COLOR.red },
    { label: state.theme.good[0], bad: false, say: 'DURCHLASSEN', color: COLOR.white },
  ];
  rows.forEach((r, k) => {
    g.globalAlpha = show(k);
    const y = 220 + k * 110;
    drawPacket({ x: 520 + slide(k), y, w: textWidth(r.label, 17) + 66, label: r.label, bad: r.bad, phase: 0, born: -1, trail: [] }, state.theme, state.time);
    pixelText(r.say, 700 + slide(k), y, 22, r.color);
  });
  g.globalAlpha = show(2);
  drawPowerUp({ type: 'coffee', x: 520, y: 470, born: -1 }, state.time);
  drawPowerUp({ type: 'shield', x: 640, y: 470, born: -1 }, state.time);
  pixelText('EINSAMMELN', 700, 470, 22, COLOR.cyan);
  g.globalAlpha = show(3) * (0.7 + 0.3 * Math.sin(state.time * 5));
  pixelText('KLICK ZUM START', W / 2, 610, 18, COLOR.yellow, 'center');
  g.globalAlpha = 1;
}

export function drawPhaseCard(title, isBoss, t) {
  const x = W / 2 + 60 + (1 - easeBack(t / 0.55)) * 900 - easeOut((t - 1.4) / 0.4) * 1200;
  g.fillStyle = 'rgba(10,14,28,.9)';
  g.fillRect(0, H / 2 - 100, W, 200);
  stripes(0, H / 2 - 106, W, 8, (state.time * 30) % 24);
  stripes(0, H / 2 + 98, W, 8, (state.time * 30) % 24);
  pixelText(isBoss ? 'BOSS' : 'PHASE 1', x, H / 2 - 44, 14, isBoss ? COLOR.red : COLOR.dim, 'center');
  text(title, x, H / 2 + 8, 64, isBoss ? COLOR.red : COLOR.yellow, 'center', 900);
}

// 3, 2, 1, LOS! Returns the number currently shown (0 = LOS).
export function drawCountdown(t) {
  const n = 3 - Math.floor(t / 0.55), f = (t % 0.55) / 0.55;
  g.save();
  g.globalAlpha = 1 - Math.max(0, f - 0.6) / 0.4;
  g.translate(W / 2 + 60, H / 2 + 20);
  const s = 1.6 - easeOut(f) * 0.6;
  g.scale(s, s);
  pixelText(n > 0 ? String(n) : 'LOS!', 0, 0, 72, n > 0 ? COLOR.white : COLOR.yellow, 'center', n > 0 ? null : COLOR.yellow);
  g.restore();
}

export function drawWarning(bossName) {
  g.fillStyle = `rgba(60,0,0,${0.35 + 0.15 * Math.sin(state.time * 12)})`;
  g.fillRect(0, 0, W, H);
  const off = (state.time * 120) % 24;
  stripes(0, 220, W, 26, off, COLOR.red);
  stripes(0, 474, W, 26, -off, COLOR.red);
  if (Math.floor(state.time * 4) % 2) pixelText('WARNUNG', W / 2, 330, 64, COLOR.red, 'center', COLOR.red);
  pixelText(bossName, W / 2, 410, 22, COLOR.white, 'center');
}

export function drawResultBanner(won, t) {
  const color = won ? COLOR.yellow : COLOR.red;
  g.fillStyle = 'rgba(10,14,28,.9)';
  g.fillRect(0, H / 2 - 80, W, 160);
  stripes(0, H / 2 - 86, W, 6, (state.time * 30) % 24, color);
  stripes(0, H / 2 + 80, W, 6, (state.time * 30) % 24, color);
  pixelText((won ? state.theme.win : state.theme.lose).toUpperCase(), W / 2 + (1 - easeBack(t / 0.55)) * 700, H / 2, 44, color, 'center', color);
}

export function drawCallout() {
  const c = state.callout;
  if (!c) return;
  const p = (state.time - c.at) / 1.1;
  if (p >= 1) { state.callout = null; return; }
  const s = Math.max(0.01, p < 0.2 ? easeBack(p / 0.2) : 1);
  g.save();
  g.globalAlpha = clamp(p > 0.75 ? 1 - (p - 0.75) / 0.25 : 1, 0, 1);
  g.translate(W / 2 + 60, 250 - p * 30);
  g.scale(s, s);
  pixelText(c.message, 0, 0, 36, c.color, 'center', c.color);
  g.restore();
}

// Shutter transition: closes, runs `onClosed`, opens again.
let shutter = null;
export const transitionRunning = () => shutter !== null;

export function transition(onClosed) {
  if (!shutter) shutter = { t: 0, onClosed, done: false };
}

export function drawTransition(dt) {
  if (!shutter) return;
  shutter.t += dt;
  const p = shutter.t / 0.65;
  if (p >= 0.5 && !shutter.done) { shutter.done = true; shutter.onClosed(); }
  const c = p < 0.5 ? easeOut(p * 2) : 1 - easeOut((p - 0.5) * 2), h = (H / 2 + 14) * c;
  g.fillStyle = '#1a2444';
  g.fillRect(-20, -20, W + 40, h + 20);
  g.fillRect(-20, H - h, W + 40, h + 20);
  if (c > 0.02) {
    stripes(0, h - 14, W, 14, (state.time * 60) % 24);
    stripes(0, H - h, W, 14, (state.time * 60) % 24);
  }
  if (p >= 1) shutter = null;
}

// Light scanlines and a vignette for the arcade feel.
let crt = null;
export function drawCrt() {
  if (!crt) {
    crt = document.createElement('canvas');
    crt.width = W;
    crt.height = H;
    const c = crt.getContext('2d');
    c.fillStyle = 'rgba(0,0,0,.06)';
    for (let y = 0; y < H; y += 3) c.fillRect(0, y, W, 1);
    const v = c.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,.42)');
    c.fillStyle = v;
    c.fillRect(0, 0, W, H);
  }
  g.drawImage(crt, 0, 0, W, H);
}
