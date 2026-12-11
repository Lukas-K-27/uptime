// How things look: the protected system, the player, packets, power-ups and bosses.
import { H, HP_MAX, COLOR } from './config.js';
import { g, roundRect, circle, text, icon, stripes, setGlow, easeOut, rand, clamp } from './draw.js';

export function drawSystem(theme, hp, time) {
  g.save();
  g.shadowColor = 'rgba(0,0,0,.5)';
  g.shadowBlur = 24;
  roundRect(24, 96, 160, 600, 16, 'rgba(24,33,61,.94)');
  g.restore();
  roundRect(24, 96, 160, 600, 16, null, COLOR.line);
  roundRect(36, 108, 136, 120, 12, 'rgba(36,48,85,.6)');
  icon(theme.systemIcon, 104, 152, 54, COLOR.white);
  text(theme.system, 104, 206, theme.system.length > 10 ? 13 : 15, COLOR.soft, 'center');

  for (let i = 0; i < HP_MAX; i++) {
    const y = 248 + i * 84, alive = i < hp, blink = Math.floor(time * 2.5 + i * 0.7) % 4 !== 0;
    roundRect(40, y, 128, 70, 12, alive ? '#22304f' : '#3a2330', alive ? COLOR.line : COLOR.red);
    for (let k = 0; k < 4; k++) roundRect(54, y + 14 + k * 11, 56 - k * 8, 5, 2.5, alive ? '#384a73' : '#5a3040');
    setGlow(alive ? (blink ? COLOR.yellow : null) : COLOR.red, 12);
    circle(146, y + (alive ? 22 : 34), alive ? 6 : 7, alive ? (blink ? COLOR.yellow : '#6b5a10') : COLOR.red);
    setGlow(null);
  }
  stripes(196, 96, 14, 600, (time * 30) % 24);
}

export function drawPlayer(p, time) {
  g.save();
  g.translate(p.x - p.recoil * 60, p.y);
  if (p.hurt > 0 && Math.floor(time * 30) % 2) g.globalAlpha = 0.4;

  const flame = 14 + Math.sin(time * 50) * 5;
  const fg = g.createLinearGradient(-34 - flame * 2, 0, -30, 0);
  fg.addColorStop(0, 'rgba(255,120,0,0)');
  fg.addColorStop(1, 'rgba(255,210,63,.9)');
  g.fillStyle = fg;
  g.beginPath(); g.moveTo(-30, -11); g.lineTo(-34 - flame * 2, 0); g.lineTo(-30, 11); g.fill();

  setGlow('rgba(255,210,63,.6)', 18);
  g.fillStyle = COLOR.yellow;
  g.beginPath(); g.moveTo(-34, -32); g.quadraticCurveTo(12, -32, 40, 0); g.quadraticCurveTo(12, 32, -34, 32); g.quadraticCurveTo(-23, 0, -34, -32); g.fill();
  setGlow(null);
  g.fillStyle = '#ffeb80';
  g.beginPath(); g.moveTo(-30, -28); g.quadraticCurveTo(8, -28, 30, -6); g.quadraticCurveTo(6, -20, -26, -20); g.fill();
  g.fillStyle = COLOR.ink;
  g.beginPath(); g.moveTo(-18, -17); g.quadraticCurveTo(7, -17, 22, 0); g.quadraticCurveTo(7, 17, -18, 17); g.quadraticCurveTo(-11, 0, -18, -17); g.fill();
  icon('check', 0, 0, 18, COLOR.yellow);
  if (p.muzzle > 0) { setGlow(COLOR.yellow, 20); circle(44, 0, 10 * (p.muzzle / 0.06), '#fff7c2'); setGlow(null); }
  g.restore();
}

export function drawPacket(p, theme, time) {
  const grow = easeOut((time - p.born) / 0.2), bob = Math.sin(time * 5 + p.phase) * 2;
  const fill = p.bad ? COLOR.red : COLOR.white, ink = p.bad ? COLOR.white : COLOR.ink;

  if (p.trail.length > 1) {
    g.strokeStyle = p.bad ? 'rgba(255,90,95,.35)' : 'rgba(255,255,255,.25)';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    p.trail.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  }

  g.save();
  g.translate(p.x, p.y + bob);
  g.scale(grow, grow);
  if (p.bad) g.scale(1 + Math.sin(time * 10 + p.phase) * 0.04, 1 + Math.sin(time * 10 + p.phase) * 0.04);
  setGlow(p.bad ? 'rgba(255,90,95,.7)' : 'rgba(255,255,255,.3)', p.bad ? 18 : 10);
  roundRect(-p.w / 2, -24, p.w, 48, 24, fill);
  setGlow(null);
  roundRect(-p.w / 2 + 3, -21, p.w - 6, 16, 8, p.bad ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.6)');
  circle(-p.w / 2 + 25, 0, 16, p.bad ? 'rgba(0,0,0,.18)' : 'rgba(13,19,40,.08)');
  icon(p.bad ? theme.badIcon : 'check', -p.w / 2 + 25, 0, 20, ink);
  text(p.label, -p.w / 2 + 48, 1, 17, ink);
  g.restore();
}

export function drawPowerUp(u, time) {
  const color = u.type === 'coffee' ? COLOR.yellow : COLOR.cyan, tilt = Math.sin(time * 4) * 0.15;
  g.save();
  g.translate(u.x, u.y);
  g.scale(easeOut((time - u.born) / 0.3), easeOut((time - u.born) / 0.3));
  g.globalAlpha = 0.3 + 0.2 * Math.sin(time * 6);
  circle(0, 0, 40, null, color, 3);
  g.globalAlpha = 1;
  g.rotate(tilt);
  setGlow(color, 22);
  circle(0, 0, 28, color);
  setGlow(null);
  circle(0, 0, 22, COLOR.ink);
  icon(u.type === 'coffee' ? 'cup' : 'shield', 0, 0, 26, color);
  g.rotate(-tilt);
  roundRect(-46, 36, 92, 22, 11, 'rgba(13,19,40,.9)');
  text(u.type === 'coffee' ? 'KAFFEE' : 'SCHILD', 0, 47, 13, color, 'center', 900);
  g.restore();
}

export function drawBoss(b, theme, playerY) {
  const y = b.y + Math.sin(b.age * 3) * 6, hit = b.hit > 0;
  g.save();
  g.translate(b.x, y);
  if (b.angry) g.translate(rand(-2, 2), rand(-2, 2));
  ({ virus: virusBoss, storm: stormBoss, spam: spamBoss, lock: lockBoss, digger: diggerBoss })[theme.bossType](b, hit, clamp((playerY - b.y) / 200, -1, 1));
  g.restore();
}

function virusBoss(b, hit, look) {
  setGlow(b.angry ? '#ff2a20' : 'rgba(255,90,95,.6)', b.angry ? 40 : 24);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + b.age * (b.angry ? 1.4 : 0.6);
    g.strokeStyle = COLOR.red; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(Math.cos(a) * 70, Math.sin(a) * 70); g.lineTo(Math.cos(a) * 98, Math.sin(a) * 98); g.stroke();
    circle(Math.cos(a) * 100, Math.sin(a) * 100, 10, hit ? COLOR.white : COLOR.red);
  }
  circle(0, 0, 80, hit ? COLOR.white : COLOR.red);
  setGlow(null);
  const body = g.createRadialGradient(-20, -24, 10, 0, 0, 80);
  body.addColorStop(0, '#ff8a7f');
  body.addColorStop(1, '#c42e25');
  circle(0, 0, 66, hit ? '#fffbe8' : body);
  roundRect(-40, -24, 28, 18, 7, COLOR.white);
  roundRect(12, -24, 28, 18, 7, COLOR.white);
  circle(-26, -15 + look * 4, 5.5, COLOR.ink);
  circle(26, -15 + look * 4, 5.5, COLOR.ink);
  g.strokeStyle = COLOR.white; g.lineWidth = 5;
  g.beginPath(); g.moveTo(-28, 28); g.quadraticCurveTo(0, b.angry ? 6 : 14, 28, 28); g.stroke();
}

function stormBoss(b, hit) {
  const bolt = (x, y, s) => {
    setGlow(COLOR.yellow, 24);
    g.fillStyle = '#fff3a0';
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 22 * s, y + 60 * s); g.lineTo(x - 4 * s, y + 54 * s); g.lineTo(x - 16 * s, y + 110 * s);
    g.lineTo(x + 20 * s, y + 42 * s); g.lineTo(x + 4 * s, y + 46 * s); g.lineTo(x + 18 * s, y); g.fill();
    setGlow(null);
  };
  const frame = Math.floor(b.age * (b.angry ? 8 : 4)) % 4;
  if (frame === 0) bolt(-30, 50, 1);
  if (frame === 2) bolt(40, 50, 0.9);
  const base = hit ? '#fff' : b.angry ? '#8c6f7d' : '#7f8ca3', top = hit ? '#fff' : b.angry ? '#b08a99' : '#a9b4c6';
  setGlow(b.angry ? 'rgba(255,90,95,.5)' : 'rgba(120,150,200,.35)', 30);
  for (const [x, y, r] of [[-78, 14, 50], [78, 16, 48], [-24, -32, 66], [44, -22, 58], [0, 24, 60]]) circle(x, y, r, base);
  setGlow(null);
  for (const [x, y, r] of [[-30, -40, 48], [40, -30, 40], [-80, 4, 34]]) circle(x, y, r, top);
  roundRect(-48, -8, 32, 14, 7, COLOR.ink);
  roundRect(16, -8, 32, 14, 7, COLOR.ink);
  circle(-32, -1, 4.5, COLOR.red);
  circle(32, -1, 4.5, COLOR.red);
  g.strokeStyle = COLOR.ink; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-54, -22); g.lineTo(-18, -12); g.moveTo(54, -22); g.lineTo(18, -12); g.moveTo(-22, 30); g.quadraticCurveTo(0, 18, 22, 30); g.stroke();
}

function spamBoss(b, hit) {
  g.rotate(Math.sin(b.age * 2) * 0.08);
  setGlow(b.angry ? 'rgba(255,90,95,.6)' : 'rgba(255,255,255,.3)', 28);
  roundRect(-110, -76, 220, 150, 14, hit ? '#fff' : '#f2f5fa');
  setGlow(null);
  g.strokeStyle = '#c3ccd9'; g.lineWidth = 6; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-104, -70); g.lineTo(0, 8); g.lineTo(104, -70); g.stroke();
  g.save();
  g.rotate(-0.18);
  roundRect(-80, 14, 160, 50, 10, null, COLOR.red, 6);
  text('SPAM', 0, 40, 34, COLOR.red, 'center', 900);
  g.restore();
  roundRect(-38, -46, 26, 14, 7, COLOR.ink);
  roundRect(12, -46, 26, 14, 7, COLOR.ink);
  circle(-25, -39, 4, COLOR.red);
  circle(25, -39, 4, COLOR.red);
}

// A padlock that has taken the files hostage.
function lockBoss(b, hit, look) {
  const body = hit ? '#fff' : b.angry ? '#e0343a' : COLOR.red;
  setGlow(b.angry ? '#ff2a20' : 'rgba(255,90,95,.6)', b.angry ? 40 : 24);
  g.strokeStyle = hit ? '#fff' : '#aeb9ca';
  g.lineWidth = 20;
  g.beginPath(); g.moveTo(-42, -20); g.lineTo(-42, -56); g.arc(0, -56, 42, Math.PI, 0); g.lineTo(42, -20); g.stroke();
  roundRect(-82, -28, 164, 124, 20, body);
  setGlow(null);
  roundRect(-74, -21, 148, 30, 12, 'rgba(255,255,255,.14)');
  for (const x of [-34, 34]) {
    roundRect(x - 17, 2, 34, 22, 8, COLOR.white);
    circle(x, 13 + look * 5, 6, COLOR.ink);
  }
  g.strokeStyle = COLOR.ink; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-54, -8); g.lineTo(-20, 0); g.moveTo(54, -8); g.lineTo(20, 0); g.stroke();
  circle(0, 52, 11, COLOR.ink);
  roundRect(-5, 54, 10, 26, 4, COLOR.ink);
}

// The classic enemy of every buried cable. Faces left, bucket first.
function diggerBoss(b, hit) {
  const paint = hit ? '#fff' : b.angry ? '#ff8a3d' : '#ffb52e', dark = hit ? '#fff' : '#c47f12';
  const dig = Math.sin(b.age * (b.angry ? 5 : 2.6)) * 0.16;
  setGlow(b.angry ? 'rgba(255,90,95,.6)' : 'rgba(255,181,46,.35)', 26);
  roundRect(-34, 52, 138, 40, 20, '#2a3350');
  setGlow(null);
  for (let i = 0; i < 4; i++) circle(-12 + i * 31, 72, 11, '#4a5680');
  roundRect(-24, -6, 122, 54, 10, paint);
  roundRect(58, -22, 40, 30, 8, dark);
  roundRect(-18, -70, 66, 70, 10, paint);
  roundRect(-10, -62, 50, 38, 6, '#1b2747');
  circle(4, -42, 6, COLOR.red);
  circle(26, -42, 6, COLOR.red);
  g.save();
  g.translate(-18, 6);
  g.rotate(dig);
  g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = dark; g.lineWidth = 20;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(-46, -62); g.lineTo(-88, 6); g.stroke();
  g.strokeStyle = paint; g.lineWidth = 12;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(-46, -62); g.lineTo(-88, 6); g.stroke();
  g.fillStyle = hit ? '#fff' : '#8d9bc0';
  g.beginPath(); g.moveTo(-100, 0); g.lineTo(-66, 4); g.lineTo(-70, 38); g.quadraticCurveTo(-92, 50, -116, 34); g.fill();
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-116 + i * 13, 34); g.lineTo(-112 + i * 13, 52); g.lineTo(-104 + i * 13, 38); g.fill(); }
  g.restore();
}

export const BOSS_REACH = 105;
export const SYSTEM_EDGE = 214;
export const FIELD = { top: 130, bottom: H - 70 };
