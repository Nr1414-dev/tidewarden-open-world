// Terrain and water: the canal, the southern sea, quays and the tide line
// that visibly rises and falls on every dock stair.

import { CANAL, SEA_Y, isOnBridge, pointInRect } from './world-roads-and-route.js';
import { CAUSEWAY, causewayOpen } from './tide-cycle.js';

export function isWaterAt(G, x, y, forBoat = false) {
  // Boats sail under bridges and over the low causeway shelf.
  if (!forBoat && isOnBridge(x, y)) return false;
  if (!forBoat && causewayOpen(G.tide) && pointInRect(x, y, CAUSEWAY)) return false;
  if (x >= CANAL.x && x <= CANAL.x + CANAL.w) return true;
  if (y >= SEA_Y) return true;
  return false;
}

export function drawTerrainAndWater(G, ctx, project) {
  const z = G.cam.zoom;
  const t = G.time;
  const water = G.darkness > 0.5 ? '#1d4e6e' : G.darkness > 0.2 ? '#2a6d94' : '#3d94c4';
  const waterLight = G.darkness > 0.5 ? '#2a6d94' : '#63b4dc';

  const paintWater = (rx, ry, rw, rh) => {
    const [x0, y0] = project(G, rx, ry);
    const [x1, y1] = project(G, rx + rw, ry + rh);
    if (x1 < 0 || y1 < 0 || x0 > 1280 || y0 > 720) return;
    ctx.fillStyle = water;
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    // Moving wave strokes — the current is visible, not implied.
    ctx.strokeStyle = waterLight;
    ctx.lineWidth = Math.max(1.5, 3 * z);
    const rows = Math.ceil(rh / 46);
    for (let j = 0; j < rows; j++) {
      const wy = ry + j * 46 + ((t * 22 + j * 13) % 46);
      const [sx, sy] = project(G, rx + 10, wy);
      if (sy < -20 || sy > 740) continue;
      ctx.beginPath();
      for (let px = 0; px <= rw - 20; px += 28) {
        const [wx2, wy2] = project(G, rx + 10 + px, wy + Math.sin(px * 0.05 + t * 2.2 + j) * 4);
        if (px === 0) ctx.moveTo(wx2, wy2); else ctx.lineTo(wx2, wy2);
      }
      ctx.stroke();
    }
  };

  paintWater(CANAL.x, 0, CANAL.w, 1600);
  paintWater(0, SEA_Y, 2400, 1600 - SEA_Y);

  // Quay edges with a tide stain that tracks the water level.
  const stain = (G.tide + 1) / 2; // 0 low .. 1 high
  ctx.fillStyle = '#cfd6d2';
  for (const qx of [CANAL.x - 14, CANAL.x + CANAL.w]) {
    const [x0, y0] = project(G, qx, 0);
    const [x1, y1] = project(G, qx + 14, 1600);
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.fillStyle = 'rgba(38,90,110,0.55)';
    ctx.fillRect(x0, y0, (x1 - x0) * (0.25 + stain * 0.6), y1 - y0);
    ctx.fillStyle = '#cfd6d2';
  }
  const [sx0, sy0] = project(G, 0, SEA_Y - 14);
  const [sx1, sy1] = project(G, 2400, SEA_Y);
  ctx.fillStyle = '#cfd6d2';
  ctx.fillRect(sx0, sy0, sx1 - sx0, sy1 - sy0);

  // The low-tide causeway surfaces as the water drops.
  if (G.tide < 0.15) {
    const [x0, y0] = project(G, CAUSEWAY.x, CAUSEWAY.y);
    const [x1, y1] = project(G, CAUSEWAY.x + CAUSEWAY.w, CAUSEWAY.y + CAUSEWAY.h);
    ctx.fillStyle = causewayOpen(G.tide) ? '#b8a888' : 'rgba(150,140,110,0.6)';
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.fillStyle = '#8f8163';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(x0 + (x1 - x0) * (i / 6) + 3, y0 + 3, (x1 - x0) / 6 - 6, (y1 - y0) - 6);
    }
  }

  // Moored rowboats bobbing along the canal banks.
  for (const [bx, by, hue] of [[1110, 760, '#c94f4f'], [1170, 900, '#3f6d8e'], [1112, 1300, '#e0a83c'], [700, 1460, '#4c9c6d'], [1900, 1470, '#8e5aa8']]) {
    const [px, py] = project(G, bx, by + Math.sin(t * 1.6 + bx) * 3);
    if (px < -80 || px > 1360 || py < -80 || py > 800) continue;
    ctx.fillStyle = 'rgba(10,40,60,0.35)';
    ctx.beginPath(); ctx.ellipse(px, py + 10 * z, 34 * z, 10 * z, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hue;
    ctx.beginPath();
    ctx.moveTo(px - 36 * z, py); ctx.lineTo(px + 36 * z, py);
    ctx.lineTo(px + 24 * z, py + 14 * z); ctx.lineTo(px - 24 * z, py + 14 * z);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f3e2c2';
    ctx.fillRect(px - 4 * z, py - 26 * z, 8 * z, 26 * z);
  }
}
