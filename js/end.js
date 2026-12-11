// Result screen (plain HTML over the canvas) and the invitation dialog.
import { AUTHOR } from './config.js';
import { state } from './state.js';

const $ = (id) => document.getElementById(id);

const RANKS = [
  { min: 95, grade: 'S', name: 'Ausgezeichnet', line: 'Besser geht es kaum.' },
  { min: 82, grade: 'A', name: 'Sehr gut', line: 'Fast nichts durchgelassen.' },
  { min: 65, grade: 'B', name: 'Gut', line: 'Das System lief stabil.' },
  { min: 45, grade: 'C', name: 'Solide', line: 'Ein paar Störungen kamen durch.' },
  { min: 0, grade: 'D', name: 'Knapp', line: 'Der zweite Versuch läuft meist besser.' },
];

function rate(won) {
  const s = state.stats;
  const accuracy = s.shots ? s.hits / s.shots : 0;
  const protection = s.blocked / Math.max(1, s.blocked + s.leaked);
  const fairness = 1 - s.friendly / Math.max(1, s.friendly + s.delivered);
  const points = (won ? 40 : 0) + protection * 30 + fairness * 20 + Math.min(1, accuracy * 1.3) * 10;
  const rank = RANKS.find((r) => points >= r.min);
  return { ...rank, stars: Math.max(1, Math.min(5, Math.round(points / 20))), accuracy: Math.round(accuracy * 100) };
}

function countUp(el, to, suffix = '') {
  const start = performance.now();
  const step = () => {
    const p = Math.min(1, (performance.now() - start) / 900);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  step();
}

export function showResult(won) {
  const previousBest = Number(localStorage.getItem('uptime-best')) || 0;
  const best = Math.max(previousBest, state.score);
  localStorage.setItem('uptime-best', String(best));
  const r = rate(won);

  $('result').textContent = won ? state.theme.win : state.theme.lose;
  $('result').className = won ? 'won' : 'lost';
  $('blocked-label').textContent = state.theme.blockedLabel;
  $('grade').textContent = r.grade;
  $('grade').className = `grade grade-${r.grade}`;
  $('rank').textContent = r.name;
  $('rank-line').textContent = r.line;
  $('stars').replaceChildren(...[1, 2, 3, 4, 5].map((i) => {
    const star = document.createElement('i');
    if (i <= r.stars) star.className = 'on';
    return star;
  }));
  countUp($('stat-score'), state.score);
  countUp($('stat-accuracy'), r.accuracy, ' %');
  countUp($('stat-blocked'), state.stats.blocked);
  $('stat-combo').textContent = 'x' + state.stats.bestCombo;
  countUp($('stat-friendly'), state.stats.friendly);
  countUp($('stat-best'), best);
  $('new-best').hidden = !(state.score > previousBest && state.score > 0);

  prepareInvite(r.grade);
  $('end').classList.add('show');
}

export function hideResult() {
  $('end').classList.remove('show');
  $('invite').classList.remove('show');
}

function prepareInvite(grade) {
  const subject = `Einladung zum Gespräch${state.company ? ' | ' + state.company : ''}`;
  const body = `Hallo ${AUTHOR.name},\n\nwir haben UPTIME gespielt (Note ${grade}, ${state.score} Punkte) und möchten Sie gern zu einem Gespräch einladen.\n\nViele Grüße\n`;
  const q = encodeURIComponent;
  $('invite-address').textContent = AUTHOR.email;
  $('invite-gmail').href = `https://mail.google.com/mail/?view=cm&fs=1&to=${AUTHOR.email}&su=${q(subject)}&body=${q(body)}`;
  $('invite-outlook').href = `https://outlook.office.com/mail/deeplink/compose?to=${AUTHOR.email}&subject=${q(subject)}&body=${q(body)}`;
  $('invite-mail').href = `mailto:${AUTHOR.email}?subject=${q(subject)}&body=${q(body)}`;
  $('copy-address').onclick = () => copy(AUTHOR.email, $('copy-address'));
  $('copy-message').onclick = () => copy(`An: ${AUTHOR.email}\nBetreff: ${subject}\n\n${body}`, $('copy-message'));
}

async function copy(value, button) {
  const label = button.textContent;
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const area = Object.assign(document.createElement('textarea'), { value });
    document.body.append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
  button.textContent = 'Kopiert ✓';
  setTimeout(() => { button.textContent = label; }, 1800);
}

export function wireEndScreen({ onAgain, onHome }) {
  $('open-invite').onclick = () => $('invite').classList.add('show');
  $('close-invite').onclick = () => $('invite').classList.remove('show');
  $('invite').addEventListener('pointerdown', (e) => { if (e.target.id === 'invite') $('invite').classList.remove('show'); });
  $('again').onclick = onAgain;
  $('home-end').onclick = onHome;
  $('home').onclick = onHome;
}
