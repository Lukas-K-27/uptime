// One playable phase: packets fly in from the right, the player protects the system on the left.
// Red packets must be shot, white ones must get through. The boss phase adds volleys and a beam.
import { W, H, HP_MAX, COLOR } from './config.js';
import { g, roundRect, stripes, pixelText, textWidth, icon, text, setGlow, rand, pick, clamp } from './draw.js';
import { state, addScore, shout, burst, ring, shards } from './state.js';
import { pointer, keys, takeClick, takeFire } from './input.js';
import { drawSystem, drawPlayer, drawPacket, drawPowerUp, drawBoss, BOSS_REACH, SYSTEM_EDGE, FIELD } from './entities.js';

export const PHASES = [
  { boss: false, duration: 32, spawnEvery: 0.95, speed: 230, badShare: 0.56, zigzag: 0.25 },
  { boss: true, duration: 50, spawnEvery: 0.7, speed: 290, badShare: 0.6, zigzag: 0.2 },
];

export function createLevel(cfg) {
  const theme = state.theme;
  const player = { x: 300, y: H / 2, recoil: 0, muzzle: 0, hurt: 0 };
  const packets = [], shots = [], powerUps = [];
  const boss = cfg.boss ? { x: W + 260, y: H / 2, hp: 30, max: 30, dir: 1, hit: 0, age: 0, volley: 3.5, beamIn: 6, beam: null, angry: false } : null;
  let timeLeft = cfg.duration, spawnIn = 0.6, cooldown = 0, powerUpIn = 9;

  function damage() {
    state.hp--;
    state.stats.leaked++;
    state.combo = 1;
    state.shake = 0.22;
    state.flash = 0.16;
    state.freeze = 0.06;
  }

  function spawnPacket(x, y, bad, vx) {
    const label = pick(bad ? theme.bad : theme.good);
    y = clamp(y, FIELD.top, FIELD.bottom);
    packets.push({ x, y, baseY: y, w: textWidth(label, 17) + 66, label, bad, vx, trail: [], phase: rand(0, 6), born: state.time,
      zigzag: Math.random() < cfg.zigzag ? rand(30, 70) : 0 });
  }

  function collect(u) {
    u.gone = true;
    ring(u.x, u.y, COLOR.yellow, 70);
    burst(u.x, u.y, COLOR.yellow, 16);
    if (u.type === 'coffee') state.rapidFire = 6;
    else state.hp = Math.min(HP_MAX, state.hp + 1);
  }

  function update(dt) {
    timeLeft -= dt;
    state.rapidFire = Math.max(0, state.rapidFire - dt);
    const elapsed = cfg.duration - timeLeft;

    // move the player
    if (keys.ArrowUp || keys.ArrowDown) player.y += (keys.ArrowUp ? -1 : 1) * 540 * dt;
    else if (pointer.moved) player.y += (pointer.y - player.y) * Math.min(1, dt * 14);
    player.y = clamp(player.y, 120, H - 60);
    player.recoil = Math.max(0, player.recoil - dt);
    player.muzzle = Math.max(0, player.muzzle - dt);
    player.hurt = Math.max(0, player.hurt - dt);

    // shoot
    cooldown -= dt;
    const wantsToShoot = takeClick() || takeFire() || pointer.down || keys[' '];
    if (wantsToShoot && cooldown <= 0) {
      for (const dy of state.rapidFire > 0 ? [-10, 10] : [0]) shots.push({ x: player.x + 40, y: player.y + dy });
      state.stats.shots++;
      player.recoil = 0.08;
      player.muzzle = 0.06;
      cooldown = state.rapidFire > 0 ? 0.08 : 0.15;
    }

    // spawn packets and power-ups
    spawnIn -= dt;
    if (spawnIn <= 0 && (!boss || boss.hp > 0)) {
      spawnIn = Math.max(0.3, cfg.spawnEvery - elapsed * 0.011);
      const bad = Math.random() < cfg.badShare;
      if (boss) spawnPacket(boss.x - 110, boss.y + rand(-50, 50), bad, -(cfg.speed + (boss.angry ? 80 : 0)) * rand(0.85, 1.1));
      else spawnPacket(W + 140, rand(140, H - 80), bad, -(cfg.speed + elapsed * 4) * rand(0.85, 1.15));
    }
    powerUpIn -= dt;
    if (powerUpIn <= 0) {
      powerUpIn = boss ? 13 : 11;
      const type = state.hp < HP_MAX && Math.random() < 0.5 ? 'shield' : 'coffee';
      powerUps.push({ type, x: W + 40, y: rand(150, H - 100), born: state.time });
    }

    if (boss && boss.hp > 0) updateBoss(dt);

    // movement
    for (const s of shots) s.x += 1150 * dt;
    for (const p of packets) {
      p.x += p.vx * dt;
      if (p.zigzag) p.y = clamp(p.baseY + Math.sin(state.time * 3 + p.phase) * p.zigzag, FIELD.top, FIELD.bottom);
      p.trail.push([p.x + p.w / 2, p.y]);
      if (p.trail.length > 8) p.trail.shift();
    }
    for (const u of powerUps) u.x -= 170 * dt;

    // collisions
    for (const s of shots) {
      if (boss && boss.hp > 0 && Math.hypot(s.x - boss.x, s.y - boss.y) < BOSS_REACH) { s.gone = true; hitBoss(s); continue; }
      const p = packets.find((p) => !p.gone && Math.abs(s.x - p.x) < p.w / 2 && Math.abs(s.y - p.y) < 25);
      if (p) { s.gone = p.gone = true; hitPacket(p); continue; }
      const u = powerUps.find((u) => !u.gone && Math.hypot(s.x - u.x, s.y - u.y) < 34);
      if (u) { s.gone = true; collect(u); }
    }
    for (const u of powerUps) if (!u.gone && Math.hypot(player.x - u.x, player.y - u.y) < 50) collect(u);
    for (const p of packets) {
      if (p.gone || p.x - p.w / 2 > SYSTEM_EDGE) continue;
      p.gone = true;
      if (p.bad) { damage(); ring(205, p.y, COLOR.red, 70); shards(205, p.y, COLOR.red); }
      else { state.stats.delivered++; addScore(40, 300, p.y - 24); burst(SYSTEM_EDGE, p.y, COLOR.white, 5, 120); }
    }

    removeGone(shots, (s) => s.x > W + 20);
    removeGone(packets);
    removeGone(powerUps, (u) => u.x < 180);
    if (boss && boss.hp <= 0) timeLeft = Math.min(timeLeft, 2.4);
    return timeLeft <= 0;
  }

  function hitPacket(p) {
    state.stats.hits++;
    if (p.bad) {
      state.stats.blocked++;
      addScore(100 * state.combo, p.x, p.y - 34);
      state.combo = Math.min(8, state.combo + 1);
      state.stats.bestCombo = Math.max(state.stats.bestCombo, state.combo);
      state.comboPop = 0.2;
      state.freeze = 0.02;
      ring(p.x, p.y, COLOR.red, 48);
      burst(p.x, p.y, COLOR.red, 9);
      shards(p.x, p.y, COLOR.red, 4);
    } else {
      state.stats.friendly++;
      state.combo = 1;
      state.shake = 0.15;
      addScore(-250, p.x, p.y - 34);
      burst(p.x, p.y, COLOR.white, 14);
    }
  }

  function updateBoss(dt) {
    if (boss.x > W - 200) boss.x -= 260 * dt;
    boss.angry = boss.hp <= boss.max / 2;
    boss.y += boss.dir * (boss.angry ? 180 : 90) * dt;
    if (boss.y < 200) boss.dir = 1;
    if (boss.y > H - 150) boss.dir = -1;
    boss.hit -= dt;
    boss.age += dt;

    boss.volley -= dt;
    if (boss.volley <= 0) {
      boss.volley = boss.angry ? 2.6 : 4;
      for (let k = -2; k <= 2; k++) spawnPacket(boss.x - 110, boss.y + k * 70, true, -(cfg.speed + 40));
    }

    // the beam is announced at the player's height, then fires: move away in time
    boss.beamIn -= dt;
    if (!boss.beam && boss.beamIn <= 0) boss.beam = { y: player.y, t: 0 };
    if (boss.beam) {
      boss.beam.t += dt;
      if (boss.beam.t > 0.9 && !boss.beam.fired) {
        boss.beam.fired = true;
        state.shake = 0.25;
        if (Math.abs(player.y - boss.beam.y) < 40) { damage(); player.hurt = 0.4; }
      }
      if (boss.beam.t > 1.25) { boss.beam = null; boss.beamIn = boss.angry ? 3.5 : 5.5; }
    }
  }

  function hitBoss(s) {
    state.stats.hits++;
    boss.hp--;
    boss.hit = 0.08;
    addScore(60 * state.combo);
    burst(s.x, s.y, COLOR.red, 5, 200);
    if (boss.hp > 0) return;
    state.stats.bossDown = true;
    boss.beam = null;
    addScore(3000, boss.x, boss.y - 120);
    for (let i = 0; i < 9; i++) {
      setTimeout(() => { ring(boss.x + rand(-90, 90), boss.y + rand(-70, 70), i % 2 ? COLOR.red : COLOR.yellow, 90); shards(boss.x, boss.y, COLOR.yellow, 6); }, i * 80);
    }
    burst(boss.x, boss.y, COLOR.yellow, 40, 460);
    state.shake = 0.45;
    state.flash = 0.25;
    state.freeze = 0.25;
    shout(theme.boss + ' GESTOPPT!');
  }

  function draw() {
    drawSystem(theme, state.hp, state.time);
    if (boss && boss.hp > 0) {
      if (boss.beam) drawBeam();
      drawBoss(boss, theme, player.y);
      const barX = W / 2 - 120;
      pixelText(theme.boss, W / 2 + 90, 106, 18, boss.angry ? COLOR.red : COLOR.white, 'center');
      roundRect(barX, 124, 420, 14, 7, COLOR.panel2);
      setGlow(COLOR.red, 10);
      roundRect(barX, 124, 420 * (boss.hp / boss.max), 14, 7, COLOR.red);
      setGlow(null);
    }
    for (const u of powerUps) drawPowerUp(u, state.time);
    for (const p of packets) drawPacket(p, theme, state.time);
    for (const s of shots) {
      setGlow(COLOR.yellow, 12);
      roundRect(s.x - 14, s.y - 4, 28, 8, 4, COLOR.yellow);
      setGlow(null);
      roundRect(s.x - 4, s.y - 2, 14, 4, 2, '#fff7c2');
    }
    drawPlayer(player, state.time);
    roundRect(240, H - 22, W - 280, 6, 3, 'rgba(36,48,85,.8)');
    roundRect(240, H - 22, (W - 280) * clamp(timeLeft / cfg.duration, 0, 1), 6, 3, COLOR.yellow);
    if (state.rapidFire > 0) {
      roundRect(240, H - 54, 220, 24, 12, 'rgba(13,19,40,.9)', COLOR.yellow);
      icon('cup', 258, H - 42, 16, COLOR.yellow);
      text(`SCHNELLFEUER ${Math.ceil(state.rapidFire)}s`, 276, H - 41, 13, COLOR.yellow);
    }
  }

  function drawBeam() {
    const b = boss.beam, length = boss.x - 300;
    if (!b.fired) {
      g.globalAlpha = 0.35 + 0.35 * Math.sin(state.time * 40);
      stripes(SYSTEM_EDGE, b.y - 3, length, 6, (state.time * 80) % 24, COLOR.red);
      g.globalAlpha = 1;
      pixelText('!', boss.x - 170, b.y - 34, 28, COLOR.red, 'center');
    } else {
      g.globalAlpha = clamp(1 - (b.t - 0.9) / 0.35, 0, 1);
      setGlow(COLOR.red, 30);
      roundRect(SYSTEM_EDGE, b.y - 22, length, 44, 22, COLOR.red);
      roundRect(SYSTEM_EDGE, b.y - 8, length, 16, 8, '#ffe0dc');
      setGlow(null);
      g.globalAlpha = 1;
    }
  }

  return { cfg, player, update, draw };
}

function removeGone(list, outOfRange = () => false) {
  for (let i = list.length - 1; i >= 0; i--) if (list[i].gone || outOfRange(list[i])) list.splice(i, 1);
}
