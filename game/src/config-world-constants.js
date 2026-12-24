// TIDEWARDEN world constants: one dense, crossable harbor city.
// 5 districts, 12 landmarks, 9 deliveries, 1 storm — every number on the HUD.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const WORLD_W = 2400;
export const WORLD_H = 1600;
export const Y_SQUASH = 0.8; // oblique projection: ground tilts, buildings stand tall

export const STORM_SECONDS = 12 * 60; // the storm tide arrives in 12 minutes
export const DAY_SECONDS = 240; // one full day-night cycle
export const TIDE_SECONDS = 150; // one full tide cycle

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
export const TAU = Math.PI * 2;

// Project a world point to screen space through the camera.
export function projectWorldToScreen(G, x, y) {
  const z = G.cam.zoom;
  return [
    (x - G.cam.x) * z + VIEW_W / 2,
    (y - G.cam.y) * z * Y_SQUASH + VIEW_H / 2,
  ];
}

export function screenToWorld(G, sx, sy) {
  const z = G.cam.zoom;
  return [
    (sx - VIEW_W / 2) / z + G.cam.x,
    (sy - VIEW_H / 2) / (z * Y_SQUASH) + G.cam.y,
  ];
}

// Rounded panel used by every HUD card so the interface reads as one system.
export function drawHudPanel(ctx, x, y, w, h, fill = 'rgba(10,24,42,0.82)') {
  ctx.fillStyle = fill;
  ctx.strokeStyle = 'rgba(255,214,140,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
}

export function drawHudText(ctx, text, x, y, size = 20, color = '#fff7e6', align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px Verdana, Geneva, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(6,16,30,0.65)';
  ctx.fillText(text, x + 2, y + 2);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}
