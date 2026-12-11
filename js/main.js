// UPTIME: entry point. Loads the mission, runs the game loop and switches between screens.
import { W, H, COLOR } from './config.js';
import { THEMES } from './themes.js';
import { g, fitCanvas, rand } from './draw.js';
import { buildScene, drawScene } from './scene.js';
import { state, setMode, resetRun, shout, confetti, updateAndDrawEffects } from './state.js';
import { listen, takeClick, takeFire, clearInput } from './input.js';
import { createLevel, PHASES } from './level.js';
import { drawHud, drawTitle, drawBriefing, drawPhaseCard, drawCountdown, drawWarning, drawResultBanner,
  drawCallout, transition, drawTransition, transitionRunning, drawCrt, START_BUTTON } from './screens.js';
import { showResult, hideResult, wireEndScreen } from './end.js';

// The company name and theme come from the URL, e.g. ?firma=Beispiel+GmbH&thema=technik
function readSettings() {
  const params = new URLSearchParams(location.search);
  // Short links (/thema/Name-Firma) arrive as "name" with hyphens instead of spaces.
  const name = params.get('firma') || (params.get('name') || '').replace(/-/g, ' ');
  const company = name.replace(/[^\p{L}\p{N} .&-]/gu, '').trim().slice(0, 48);
  let theme = THEMES[params.get('thema')] || THEMES.it;
  // Public authorities get the matching scenario even from a generic link.
  if (theme === THEMES.it && /^(Landkreis|Stadt|Gemeinde|Amt) /.test(company)) theme = THEMES.verwaltung;
  return { company, theme };
}

function startGame() {
  resetRun();
  transition(() => setMode('briefing'));
}

function nextPhase() {
  const cfg = PHASES[state.phase];
  state.level = createLevel(cfg);
  setMode(cfg.boss ? 'warning' : 'card');
}

function goHome() {
  hideResult();
  if (state.mode !== 'title') transition(() => setMode('title'));
}

function backdrop() {
  drawScene(g, state.time, 1 / 60);
}

const COUNTDOWN_AT = 1.9, COUNTDOWN_LENGTH = 0.55 * 3.6;

function frame(dt) {
  const t = state.time - state.modeStart;
  const level = state.level;

  switch (state.mode) {
    case 'title': {
      drawTitle(backdrop);
      const c = takeClick(), b = START_BUTTON;
      const onButton = c && c.x > b.x - 10 && c.x < b.x + b.w + 10 && c.y > b.y - 10 && c.y < b.y + b.h + 10;
      if (!transitionRunning() && (onButton || takeFire())) startGame();
      return;
    }
    case 'briefing':
      drawBriefing(backdrop);
      if (!transitionRunning() && t > 0.4 && (takeClick() || takeFire())) transition(nextPhase);
      return;
    case 'end':
      return;
  }

  drawScene(g, state.time, dt, state.mode === 'play' ? 1.6 : 1);
  if (state.mode === 'play' && level.update(dt)) phaseCleared();
  level.draw();
  drawHud();

  if (state.mode === 'warning') {
    drawWarning(state.theme.boss);
    if (t > 2.6) setMode('card');
  } else if (state.mode === 'card') {
    const title = level.cfg.boss ? state.theme.boss : state.theme.wave;
    if (t < COUNTDOWN_AT) drawPhaseCard(title, level.cfg.boss, t);
    else drawCountdown(t - COUNTDOWN_AT);
    if (t > COUNTDOWN_AT + COUNTDOWN_LENGTH) { clearInput(); setMode('play'); }
  } else if (state.mode === 'play' && state.hp <= 0) {
    setMode('lost');
  } else if (state.mode === 'cleared' && t > 1.6) {
    transition(nextPhase);
    setMode('waiting');
  } else if (state.mode === 'won' || state.mode === 'lost') {
    drawResultBanner(state.mode === 'won', t);
    if (t > 2.2 && !transitionRunning()) {
      const won = state.mode === 'won';
      transition(() => { setMode('end'); showResult(won); });
    }
  }
  drawCallout();
}

function phaseCleared() {
  state.score += state.hp * 300;
  state.phase++;
  if (state.phase >= PHASES.length) {
    setMode('won');
    confetti(70, W);
  } else {
    setMode('cleared');
    shout('PHASE GESCHAFFT');
  }
}

let last = performance.now();
function loop(now) {
  let dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  if (state.freeze > 0) { state.freeze -= dt; dt = 0; }
  state.comboPop = Math.max(0, state.comboPop - dt);

  g.save();
  g.fillStyle = COLOR.bg;
  g.fillRect(0, 0, W, H);
  if (state.shake > 0) {
    state.shake -= Math.max(dt, 1 / 120);
    const k = state.shake * 12;
    g.translate(rand(-k, k), rand(-k, k));
  }
  frame(dt);
  updateAndDrawEffects(dt);
  if (state.flash > 0) {
    state.flash -= Math.max(dt, 1 / 120);
    g.globalAlpha = Math.min(0.3, Math.max(0, state.flash));
    g.fillStyle = COLOR.red;
    g.fillRect(-20, -20, W + 40, H + 40);
    g.globalAlpha = 1;
  }
  drawTransition(1 / 60);
  drawCrt();
  g.restore();

  document.getElementById('home').hidden = state.mode === 'title';
  document.querySelector('.footer').hidden = !['title', 'end'].includes(state.mode);
  requestAnimationFrame(loop);
}

async function boot() {
  const { company, theme } = readSettings();
  state.company = company;
  state.theme = theme;

  fitCanvas();
  addEventListener('resize', fitCanvas);
  listen(goHome);
  wireEndScreen({ onAgain: () => { hideResult(); startGame(); }, onHome: goHome });
  await Promise.all([document.fonts.load('900 20px "Inter Tight"'), document.fonts.load('20px "Pixel"')]);
  buildScene(theme.scene);
  setMode('title');
  requestAnimationFrame(loop);
}

boot();
