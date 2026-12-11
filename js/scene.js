// Animated backgrounds. Each scene is a few pre-rendered layers that scroll at different speeds
// plus a handful of live details (blinking lights, wind turbines, energy on the wires).
import { W, H } from './config.js';

function seeded(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

// Renders one tile. Content is drawn three times (-W, 0, +W) so shapes crossing an edge wrap seamlessly.
function makeLayer(seed, draw, resolution = 2) {
  const c = document.createElement('canvas');
  c.width = W * resolution;
  c.height = H * resolution;
  const ctx = c.getContext('2d');
  ctx.scale(resolution, resolution);
  for (const offset of [-W, 0, W]) {
    ctx.save();
    ctx.translate(offset, 0);
    draw(ctx, seeded(seed), offset === 0);
    ctx.restore();
  }
  return c;
}

function sky(ctx, stops) {
  const gr = ctx.createLinearGradient(0, 0, 0, H);
  stops.forEach(([at, color]) => gr.addColorStop(at, color));
  ctx.fillStyle = gr;
  ctx.fillRect(-W, 0, W * 3, H);
}

function softLight(ctx, x, y, r, rgb, alpha) {
  const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${rgb},${alpha})`);
  gr.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = gr;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// ---------------------------------------------------------------- power grid at night
function grid() {
  const lights = [], turbines = [], wires = [];

  const back = makeLayer(1, (ctx, r) => {
    sky(ctx, [[0, '#0a1222'], [0.45, '#10223a'], [0.72, '#1d4257'], [0.82, '#2a5868'], [1, '#132232']]);
    for (let i = 0; i < 90; i++) {
      ctx.globalAlpha = 0.2 + r() * 0.6;
      ctx.fillStyle = '#dfe8ff';
      ctx.fillRect(r() * W, r() * 330, 1.4, 1.4);
    }
    ctx.globalAlpha = 1;
    softLight(ctx, 980, 120, 70, '230,240,255', 0.25);
    ctx.fillStyle = '#e8eefc';
    ctx.beginPath();
    ctx.arc(980, 120, 22, 0, Math.PI * 2);
    ctx.fill();
    softLight(ctx, 640, 560, 700, '70,150,170', 0.22);
  }, 1);

  const hills = makeLayer(2, (ctx, r, main) => {
    const ridge = [];
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40) * Math.PI * 2;
      ridge.push([(i / 40) * W, 520 - 40 * (0.5 * Math.sin(t + 1) + 0.3 * Math.sin(2 * t + 4) + 0.2 * Math.sin(3 * t + 2))]);
    }
    const gr = ctx.createLinearGradient(0, 460, 0, H);
    gr.addColorStop(0, '#1a3346');
    gr.addColorStop(1, '#0d1824');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(0, H);
    ridge.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(W, H);
    ctx.fill();
    for (let i = 0; i < 7; i++) {
      const x = 80 + i * 180 + r() * 40, y = ridge[Math.round((x / W) * 40)][1];
      ctx.strokeStyle = '#2c4b62';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - 70);
      ctx.stroke();
      if (main) turbines.push({ x, y: y - 70, phase: r() * 6, speed: 0.6 + r() * 0.4 });
    }
  });

  const pylons = makeLayer(3, (ctx, r, main) => {
    const ground = 650;
    const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    for (let i = 0; i < 4; i++) {
      const x = 160 + i * 320, top = ground - 300;
      ctx.strokeStyle = '#3c5470';
      ctx.lineCap = 'round';
      ctx.lineWidth = 3;
      line(x - 6, top, x - 44, ground);
      line(x + 6, top, x + 44, ground);
      ctx.lineWidth = 1.6;
      for (let k = 0; k < 7; k++) {
        const y1 = top + 40 + k * 36, y2 = y1 + 36;
        const w1 = 6 + ((y1 - top) / 300) * 38, w2 = 6 + ((y2 - top) / 300) * 38;
        line(x - w1, y1, x + w2, y2);
        line(x + w1, y1, x - w2, y2);
        line(x - w1, y1, x + w1, y1);
      }
      for (const [y, w] of [[top + 10, 86], [top + 62, 66]]) {
        ctx.lineWidth = 3;
        line(x - w, y, x + w, y);
        line(x - w, y, x - 6, y + 26);
        line(x + w, y, x + 6, y + 26);
        for (const dx of [-w + 6, -w / 2, w / 2, w - 6]) {
          ctx.strokeStyle = '#8fa6c2';
          line(x + dx, y, x + dx, y + 12);
          ctx.strokeStyle = '#3c5470';
          if (!main) continue;
          wires.push({ x0: x + dx, x1: x + 320 + dx, y: y + 12, sag: 46 });
        }
        ctx.strokeStyle = 'rgba(120,150,180,.55)';
        ctx.lineWidth = 1.3;
        for (const dx of [-w + 6, -w / 2, w / 2, w - 6]) {
          ctx.beginPath();
          ctx.moveTo(x + dx, y + 12);
          ctx.quadraticCurveTo(x + dx + 160, y + 104, x + dx + 320, y + 12);
          ctx.stroke();
        }
        ctx.strokeStyle = '#3c5470';
      }
      if (main) lights.push({ x, y: top - 6, color: '#ff5a4a', phase: i * 1.3, blink: true, speed: 18 });
    }
  });

  const front = makeLayer(4, (ctx, r, main) => {
    const gr = ctx.createLinearGradient(0, 640, 0, H);
    gr.addColorStop(0, '#0f1b27');
    gr.addColorStop(1, '#0a121b');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 640, W, 80);
    for (let i = 0; i < 6; i++) {
      const x = 60 + i * 215 + r() * 60, w = 60 + r() * 50, h = 34 + r() * 20;
      ctx.fillStyle = '#121f2c';
      ctx.fillRect(x, 652 - h, w, h + 70);
      ctx.beginPath();
      ctx.moveTo(x - 6, 652 - h);
      ctx.lineTo(x + w / 2, 630 - h);
      ctx.lineTo(x + w + 6, 652 - h);
      ctx.fill();
      for (let k = 0; k < 3; k++) {
        const on = r() < 0.6, wx = x + 10 + (k * (w - 20)) / 3, wy = 662 - h;
        ctx.fillStyle = on ? '#ffcf6b' : '#1d2c3c';
        ctx.fillRect(wx, wy, 10, 12);
        if (on && main) lights.push({ x: wx + 5, y: wy + 6, color: '#ffcf6b', phase: r() * 9, speed: 42 });
      }
    }
  });

  return { layers: [[back, 0], [hills, 6], [pylons, 18], [front, 42]], lights, turbines, wires, haze: '#5d8aa0' };
}

// ---------------------------------------------------------------- data centre
function servers() {
  const leds = [], vx = 760, vy = 330;
  const room = makeLayer(5, (ctx, r, main) => {
    sky(ctx, [[0, '#0c1320'], [0.46, '#121c2c'], [0.47, '#0f1724'], [1, '#0a1019']]);
    softLight(ctx, vx, vy, 420, '80,150,210', 0.18);
    ctx.strokeStyle = 'rgba(70,100,140,.25)';
    ctx.lineWidth = 1;
    for (let i = -14; i <= 14; i++) {
      ctx.beginPath(); ctx.moveTo(vx, vy + 8); ctx.lineTo(vx + i * 140, H); ctx.stroke();
    }
    for (let k = 1; k < 9; k++) {
      const y = vy + 8 + Math.pow(k / 8, 2.2) * (H - vy);
      ctx.beginPath(); ctx.moveTo(-W, y); ctx.lineTo(W * 2, y); ctx.stroke();
    }
    for (const side of [-1, 1]) {
      for (let k = 0; k < 9; k++) {
        const far = (t) => Math.pow(1 - t, 1.6);
        const t0 = k / 9, t1 = (k + 0.86) / 9;
        const xa = vx + side * (90 + 900 * far(t0)), xb = vx + side * (90 + 900 * far(t1));
        const ha = 40 + 460 * far(t0), hb = 40 + 460 * far(t1);
        const ya = vy - ha * 0.52, yb = vy - hb * 0.52;
        ctx.fillStyle = k % 2 ? '#1a2536' : '#1d293b';
        ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(xb, yb); ctx.lineTo(xb, yb + hb); ctx.lineTo(xa, ya + ha); ctx.fill();
        ctx.strokeStyle = '#2b3a51'; ctx.lineWidth = 1.5; ctx.stroke();
        if (!main) continue;
        const rows = Math.max(3, Math.round(ha / 22));
        for (let j = 1; j < rows; j++) for (let q = 0; q < 3; q++) {
          const u = 0.2 + q * 0.22;
          const x = xa + (xb - xa) * u, y = ya + (yb - ya) * u + ((ha + (hb - ha) * u) * j) / rows;
          const color = r() < 0.14 ? '#ffd400' : r() < 0.5 ? '#5fd0ff' : '#7fe0a0';
          leds.push({ x, y, color, phase: r() * 9, size: Math.max(1.2, 3.2 * far(t0)) });
        }
      }
    }
    for (let k = 0; k < 6; k++) { ctx.fillStyle = 'rgba(40,56,80,.8)'; ctx.fillRect(-W, 18 + k * 14, W * 3, 4); }
    for (const x of [300, 760, 1180]) softLight(ctx, x, 690, 220, '120,190,255', 0.12);
  });
  return { layers: [[room, 0]], leds, still: true, haze: '#4f7da3' };
}

// ---------------------------------------------------------------- city at dusk
function city() {
  const lights = [];
  const back = makeLayer(6, (ctx, r) => {
    sky(ctx, [[0, '#121a33'], [0.4, '#232a4d'], [0.7, '#4a3f63'], [0.86, '#7a5466'], [1, '#2b2638']]);
    for (let i = 0; i < 50; i++) { ctx.globalAlpha = 0.2 + r() * 0.5; ctx.fillStyle = '#fff'; ctx.fillRect(r() * W, r() * 260, 1.3, 1.3); }
    ctx.globalAlpha = 1;
    softLight(ctx, 640, 600, 760, '255,150,120', 0.18);
  }, 1);
  const far = makeLayer(7, (ctx, r) => {
    for (let x = 0; x < W;) {
      const w = 40 + r() * 70, h = 120 + r() * 220;
      ctx.fillStyle = '#272b48';
      ctx.fillRect(x, 650 - h, w, h + 70);
      for (let y = 660 - h; y < 640; y += 14) for (let wx = x + 6; wx < x + w - 6; wx += 10) {
        if (r() < 0.25) { ctx.fillStyle = 'rgba(255,210,140,.35)'; ctx.fillRect(wx, y, 4, 6); }
      }
      x += w + 4 + r() * 10;
    }
  });
  const mid = makeLayer(8, (ctx, r, main) => {
    for (let x = 0; x < W;) {
      const w = 90 + r() * 90, h = 220 + r() * 260, top = 690 - h;
      const gr = ctx.createLinearGradient(x, 0, x + w, 0);
      gr.addColorStop(0, '#1d2238');
      gr.addColorStop(1, '#262c47');
      ctx.fillStyle = gr;
      ctx.fillRect(x, top, w, h + 40);
      ctx.fillStyle = '#323a5a';
      ctx.fillRect(x, top, w, 4);
      if (r() < 0.6) {
        const ax = x + w * 0.75;
        ctx.strokeStyle = '#3a4266'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(ax, top); ctx.lineTo(ax, top - 40); ctx.stroke();
        if (main) lights.push({ x: ax, y: top - 42, color: '#ff5a4a', phase: r() * 6, blink: true, speed: 15 });
      }
      for (let y = top + 16; y < 680; y += 22) for (let wx = x + 10; wx < x + w - 14; wx += 18) {
        const on = r() < 0.38;
        ctx.fillStyle = on ? '#ffcf6b' : '#2b3252';
        ctx.fillRect(wx, y, 10, 13);
        if (on && main && r() < 0.25) lights.push({ x: wx + 5, y: y + 6, color: '#ffcf6b', phase: r() * 9, speed: 15 });
      }
      x += w + 8 + r() * 20;
    }
  });
  const street = makeLayer(9, (ctx) => {
    ctx.fillStyle = '#141829';
    ctx.fillRect(0, 676, W, 44);
    for (let i = 0; i < 5; i++) {
      const x = 100 + i * 256;
      ctx.strokeStyle = '#2d3454'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x, 612); ctx.lineTo(x + 22, 606); ctx.stroke();
      const cone = ctx.createLinearGradient(0, 612, 0, 700);
      cone.addColorStop(0, 'rgba(255,210,140,.28)');
      cone.addColorStop(1, 'rgba(255,210,140,0)');
      ctx.fillStyle = cone;
      ctx.beginPath(); ctx.moveTo(x + 16, 610); ctx.lineTo(x - 30, 700); ctx.lineTo(x + 74, 700); ctx.lineTo(x + 28, 610); ctx.fill();
      ctx.fillStyle = '#ffe2a8';
      ctx.fillRect(x + 14, 606, 14, 5);
    }
  });
  return { layers: [[back, 0], [far, 5], [mid, 15], [street, 40]], lights, haze: '#8a6a86' };
}

// ---------------------------------------------------------------- small town at dawn
function town() {
  const lights = [], turbines = [];
  const back = makeLayer(11, (ctx, r) => {
    sky(ctx, [[0, '#14203f'], [0.4, '#2b3f66'], [0.66, '#6d6a86'], [0.8, '#c08a72'], [1, '#2a3142']]);
    for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.15 + r() * 0.4; ctx.fillStyle = '#fff'; ctx.fillRect(r() * W, r() * 220, 1.3, 1.3); }
    ctx.globalAlpha = 1;
    softLight(ctx, 900, 560, 520, '255,180,120', 0.35);
  }, 1);
  const hills = makeLayer(12, (ctx, r, main) => {
    const height = (x) => 540 - 26 * Math.sin((x / W) * Math.PI * 2 + 0.6) - 14 * Math.sin((x / W) * Math.PI * 4 + 2);
    ctx.fillStyle = '#37455c';
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) ctx.lineTo(x, height(x));
    ctx.lineTo(W, H); ctx.fill();
    for (let i = 0; i < 5; i++) {
      const x = 120 + i * 240 + r() * 50, y = height(x);
      ctx.strokeStyle = '#4c5f7c'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 74); ctx.stroke();
      if (main) turbines.push({ x, y: y - 74, phase: r() * 6, speed: 0.5 + r() * 0.3 });
    }
  });
  const houses = makeLayer(13, (ctx, r, main) => {
    const ground = 664;
    const pane = (x, y, w, h, on) => {
      ctx.fillStyle = on ? '#ffcf6b' : '#2b3650';
      ctx.fillRect(x, y, w, h);
      if (on && main && r() < 0.5) lights.push({ x: x + w / 2, y: y + h / 2, color: '#ffcf6b', phase: r() * 9, speed: 18 });
    };
    const roof = (x, y, w, h, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x + w / 2, y - h); ctx.lineTo(x + w + 7, y); ctx.fill(); };
    const house = (x, w, h) => {
      ctx.fillStyle = '#1f2940'; ctx.fillRect(x, ground - h, w, h);
      roof(x, ground - h, w, 34 + r() * 14, '#4a3340');
      for (let wy = ground - h + 14; wy < ground - 22; wy += 30) for (let wx = x + 12; wx < x + w - 18; wx += 26) pane(wx, wy, 12, 15, r() < 0.45);
    };
    for (const [x, w, h] of [[10, 96, 84], [118, 84, 112], [214, 104, 78], [560, 92, 96], [664, 108, 118], [1010, 88, 86], [1110, 98, 110], [1214, 60, 76]]) house(x, w, h);
    // church
    ctx.fillStyle = '#232e47'; ctx.fillRect(338, ground - 120, 150, 120);
    roof(338, ground - 120, 150, 58, '#3d3142');
    ctx.fillStyle = '#283450'; ctx.fillRect(462, ground - 240, 58, 240);
    roof(462, ground - 240, 58, 96, '#3d3142');
    for (let i = 0; i < 4; i++) { ctx.fillStyle = '#e0a85a'; ctx.beginPath(); ctx.roundRect(356 + i * 26, ground - 88, 11, 44, 6); ctx.fill(); }
    // town hall with clock and flag
    ctx.fillStyle = '#2a3654'; ctx.fillRect(800, ground - 150, 190, 150);
    ctx.fillStyle = '#394768'; ctx.fillRect(792, ground - 158, 206, 10);
    ctx.fillStyle = '#2f3c5c'; ctx.fillRect(868, ground - 214, 54, 58);
    roof(868, ground - 214, 54, 44, '#4a3340');
    ctx.fillStyle = '#ffe9b8'; ctx.beginPath(); ctx.arc(895, ground - 186, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2a3142'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(895, ground - 196); ctx.lineTo(895, ground - 186); ctx.lineTo(888, ground - 182); ctx.stroke();
    for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) pane(814 + i * 29, ground - 134 + row * 46, 16, 26, r() < 0.8);
    ctx.fillStyle = '#151d31'; ctx.beginPath(); ctx.roundRect(880, ground - 40, 30, 40, [15, 15, 0, 0]); ctx.fill();
  });
  const street = makeLayer(14, (ctx, r) => {
    ctx.fillStyle = '#161d2e'; ctx.fillRect(0, 662, W, 58);
    for (let i = 0; i < 6; i++) {
      const x = 70 + i * 213 + r() * 40;
      ctx.fillStyle = '#1b2b30';
      for (const [dx, dy, rad] of [[0, 0, 26], [-18, 12, 20], [19, 11, 21]]) { ctx.beginPath(); ctx.arc(x + dx, 634 + dy, rad, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillRect(x - 3, 644, 6, 30);
    }
  });
  return { layers: [[back, 0], [hills, 6], [houses, 18], [street, 42]], lights, turbines, haze: '#c79a86' };
}

// ---------------------------------------------------------------- phone network: masts above, fibre below
function network() {
  const lights = [], wires = [];
  const back = makeLayer(21, (ctx, r) => {
    sky(ctx, [[0, '#0d1030'], [0.45, '#1d1a4a'], [0.75, '#43275f'], [0.88, '#63305f'], [1, '#17152c']]);
    for (let i = 0; i < 80; i++) { ctx.globalAlpha = 0.2 + r() * 0.5; ctx.fillStyle = '#fff'; ctx.fillRect(r() * W, r() * 340, 1.3, 1.3); }
    ctx.globalAlpha = 1;
    softLight(ctx, 700, 600, 620, '210,90,170', 0.2);
  }, 1);
  const far = makeLayer(22, (ctx, r) => {
    for (let x = 0; x < W;) {
      const w = 46 + r() * 60, h = 70 + r() * 150;
      ctx.fillStyle = '#211f45'; ctx.fillRect(x, 620 - h, w, h + 20);
      for (let y = 632 - h; y < 606; y += 15) for (let wx = x + 7; wx < x + w - 8; wx += 11) if (r() < 0.28) { ctx.fillStyle = 'rgba(255,214,150,.4)'; ctx.fillRect(wx, y, 4, 6); }
      x += w + 3 + r() * 9;
    }
  });
  const masts = makeLayer(23, (ctx, r, main) => {
    const ground = 622;
    const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    for (const [x, h] of [[200, 330], [626, 270], [1050, 350]]) {
      const top = ground - h;
      ctx.lineCap = 'round'; ctx.strokeStyle = '#5c5a92'; ctx.lineWidth = 3;
      line(x - 5, top, x - 30, ground); line(x + 5, top, x + 30, ground);
      ctx.lineWidth = 1.5;
      for (let y = top; y < ground - 20; y += 30) {
        const a = 5 + ((y - top) / h) * 25, b = 5 + ((y + 30 - top) / h) * 25;
        line(x - a, y, x + b, y + 30); line(x + a, y, x - b, y + 30); line(x - a, y, x + a, y);
      }
      ctx.lineWidth = 3; line(x, top, x, top - 34);
      for (const dy of [8, 66]) {
        line(x - 26, top + dy + 18, x + 26, top + dy + 18);
        ctx.fillStyle = '#c9cdea';
        for (const dx of [-30, -6, 18]) { ctx.beginPath(); ctx.roundRect(x + dx, top + dy, 12, 38, 4); ctx.fill(); }
      }
      ctx.strokeStyle = 'rgba(255,150,215,.4)'; ctx.lineWidth = 2.5;
      for (const rad of [26, 44, 62]) for (const a of [0, Math.PI]) { ctx.beginPath(); ctx.arc(x, top - 34, rad, a - 0.55, a + 0.55); ctx.stroke(); }
      if (main) lights.push({ x, y: top - 36, color: '#ff5a4a', phase: x, blink: true, speed: 18 });
    }
  });
  // cut through the ground: the cables run below the street
  const ground = makeLayer(24, (ctx, r, main) => {
    ctx.fillStyle = '#1a1936'; ctx.fillRect(0, 620, W, 100);
    ctx.fillStyle = '#2c2a55'; ctx.fillRect(0, 620, W, 6);
    for (let i = 0; i < 60; i++) { ctx.fillStyle = 'rgba(140,130,200,.14)'; ctx.fillRect(r() * W, 634 + r() * 80, 5, 3); }
    [['#ff6fb5', 646], ['#4fd8ff', 662], ['#ffd23f', 678]].forEach(([color, y], k) => {
      for (let i = 0; i < 4; i++) {
        const x0 = i * 320, sag = k % 2 ? -5 : 5;
        ctx.strokeStyle = color; ctx.globalAlpha = 0.45; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo(x0 + 160, y + sag * 2, x0 + 320, y); ctx.stroke();
        ctx.globalAlpha = 1;
        if (main) wires.push({ x0, x1: x0 + 320, y, sag });
      }
    });
  });
  return { layers: [[back, 0], [far, 6], [masts, 18], [ground, 42]], lights, wires, wireSpeed: 42, pulseEvery: 1, pulse: '#ffffff', haze: '#b0629c' };
}

const SCENES = { grid, servers, city, town, network };
let scene = null, travelled = 0;

export function buildScene(name) {
  scene = (SCENES[name] || grid)();
  travelled = 0;
}

export function drawScene(g, time, dt, speed = 1) {
  travelled += dt * speed;
  const drift = scene.still ? Math.sin(time * 0.3) * 6 : 0;
  const offsetFor = (layerSpeed) => (scene.still ? drift : -((travelled * layerSpeed) % W));

  for (const [img, layerSpeed] of scene.layers) {
    const x = offsetFor(layerSpeed);
    g.drawImage(img, x, 0, W, H);
    if (!scene.still) g.drawImage(img, x + W, 0, W, H);
  }

  for (const t of scene.turbines || []) {
    for (const wrap of [0, W]) {
      const x = t.x + offsetFor(6) + wrap;
      if (x < -60 || x > W + 60) continue;
      g.save();
      g.translate(x, t.y);
      g.strokeStyle = '#3a5a73';
      g.lineWidth = 2.2;
      for (let k = 0; k < 3; k++) {
        const a = time * 1.4 * t.speed + t.phase + (k * Math.PI * 2) / 3;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 30, Math.sin(a) * 30); g.stroke();
      }
      g.restore();
    }
  }

  if (scene.wires) {
    g.save();
    g.shadowColor = '#ffd400';
    g.shadowBlur = 8;
    g.fillStyle = scene.pulse || '#ffe680';
    scene.wires.forEach((w, i) => {
      if (i % (scene.pulseEvery || 3)) return;
      const p = (time * 0.35 + i * 0.37) % 1;
      const x = w.x0 + (w.x1 - w.x0) * p + offsetFor(scene.wireSpeed || 18), y = w.y + 4 * (scene.wireSpeed ? w.sag / 2 : w.sag) * p * (1 - p);
      for (const wrap of [0, W, -W]) {
        if (x + wrap < -10 || x + wrap > W + 10) continue;
        g.beginPath(); g.arc(x + wrap, y, 2.4, 0, Math.PI * 2); g.fill();
      }
    });
    g.restore();
  }

  for (const l of scene.lights || []) {
    const on = l.blink ? Math.sin(time * 2.2 + l.phase) > 0.3 : true;
    for (const wrap of [0, W]) {
      const x = l.x + offsetFor(l.speed) + wrap;
      if (x < -20 || x > W + 20) continue;
      const gr = g.createRadialGradient(x, l.y, 0, x, l.y, 14);
      gr.addColorStop(0, l.color);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalAlpha = on ? 0.5 : 0.08;
      g.fillStyle = gr;
      g.fillRect(x - 14, l.y - 14, 28, 28);
      g.globalAlpha = 1;
    }
  }

  for (const l of scene.leds || []) {
    if (Math.sin(time * (2 + (l.phase % 3)) + l.phase) < -0.2) continue;
    g.fillStyle = l.color;
    g.globalAlpha = 0.9;
    g.fillRect(l.x + drift - l.size / 2, l.y - l.size / 2, l.size, l.size);
    g.globalAlpha = 1;
  }

  const haze = g.createLinearGradient(0, 520, 0, 700);
  haze.addColorStop(0, 'rgba(0,0,0,0)');
  haze.addColorStop(0.5, scene.haze);
  haze.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalAlpha = 0.1;
  g.fillStyle = haze;
  g.fillRect(0, 520, W, 180);
  g.globalAlpha = 1;
}
