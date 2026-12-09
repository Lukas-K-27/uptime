// Mouse and keyboard. Positions are converted into the 1280x720 game space.
import { canvas, scale } from './draw.js';

export const pointer = { x: 640, y: 360, moved: false, down: false, click: null };
export const keys = {};
let firePressed = false;

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale };
}

export function listen(onEscape) {
  addEventListener('pointermove', (e) => Object.assign(pointer, toGame(e), { moved: true }));
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    Object.assign(pointer, p, { down: true, click: p });
  });
  addEventListener('pointerup', () => { pointer.down = false; });
  addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if ([' ', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
    if (e.key === ' ' || e.key === 'Enter') firePressed = true;
    if (e.key.startsWith('Arrow')) pointer.moved = false;
    if (e.key === 'Escape') onEscape();
  });
  addEventListener('keyup', (e) => { keys[e.key] = false; });
}

export function takeClick() {
  const c = pointer.click;
  pointer.click = null;
  return c;
}

export function takeFire() {
  const f = firePressed;
  firePressed = false;
  return f;
}

export function clearInput() {
  pointer.click = null;
  firePressed = false;
}
