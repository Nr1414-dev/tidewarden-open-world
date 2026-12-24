// Camera with velocity lookahead and mouse-wheel zoom: it frames the road
// ahead and lets landmarks pull the player forward across districts.

import { clamp, WORLD_W, WORLD_H } from './config-world-constants.js';

export function createFollowCamera() {
  return { x: 420, y: 1272, zoom: 0.92, targetZoom: 0.92 };
}

export function updateCameraFollowAndZoom(G, dt) {
  const cam = G.cam;
  const p = G.player;
  cam.targetZoom = clamp(cam.targetZoom, 0.52, 1.45);
  cam.zoom += (cam.targetZoom - cam.zoom) * Math.min(1, dt * 6);
  // Look ahead in the direction of travel so routes stay visible.
  const lookX = clamp(p.vx * 0.55, -190, 190);
  const lookY = clamp(p.vy * 0.55, -140, 140);
  const tx = clamp(p.x + lookX, 420, WORLD_W - 420);
  const ty = clamp(p.y + lookY, 330, WORLD_H - 300);
  const k = Math.min(1, dt * 4.2);
  cam.x += (tx - cam.x) * k;
  cam.y += (ty - cam.y) * k;
}
