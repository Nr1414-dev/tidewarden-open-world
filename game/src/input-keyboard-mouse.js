// Keyboard + mouse input: WASD/arrows move, Shift sprints, E interacts,
// M opens the atlas, wheel zooms, click drops a route waypoint.

import { screenToWorld } from './config-world-constants.js';

export function createInputState() {
  return { keys: new Set(), pressed: new Set(), clickWorld: null };
}

export function attachKeyboardMouseInput(G, canvas) {
  const input = G.input;
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (!input.keys.has(k)) input.pressed.add(k);
    input.keys.add(k);
    G.audio.unlock();
  });
  window.addEventListener('keyup', (e) => input.keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    G.cam.targetZoom *= e.deltaY < 0 ? 1.12 : 0.89;
  }, { passive: false });
  canvas.addEventListener('click', (e) => {
    G.audio.unlock();
    const rect = canvas.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * 1280;
    const sy = ((e.clientY - rect.top) / rect.height) * 720;
    if (G.screen === 'title') { G.startRequested = true; return; }
    if (G.screen === 'atlas') {
      // Clicking the atlas sets a waypoint in world space.
      const wx = ((sx - 120) / 1040) * 2400;
      const wy = ((sy - 64) / 560) * 1600;
      if (wx >= 0 && wx <= 2400 && wy >= 0 && wy <= 1600) {
        G.waypoint = { x: wx, y: wy, label: 'Waypoint' };
        G.toast = 'Waypoint set — follow the golden route!';
        G.toastUntil = G.time + 3;
      }
      return;
    }
    const [wx, wy] = screenToWorld(G, sx, sy);
    G.waypoint = { x: wx, y: wy, label: 'Waypoint' };
  });
}

export function readMoveVector(input) {
  let dx = 0, dy = 0;
  if (input.keys.has('a') || input.keys.has('arrowleft')) dx -= 1;
  if (input.keys.has('d') || input.keys.has('arrowright')) dx += 1;
  if (input.keys.has('w') || input.keys.has('arrowup')) dy -= 1;
  if (input.keys.has('s') || input.keys.has('arrowdown')) dy += 1;
  const len = Math.hypot(dx, dy) || 1;
  return { dx: dx / len, dy: dy / len, active: dx !== 0 || dy !== 0 };
}

export function wasPressed(input, key) {
  return input.pressed.has(key);
}
