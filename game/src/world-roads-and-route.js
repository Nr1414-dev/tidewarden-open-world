// Roads, bridges and the canal: three ways across the city — fast toll-free
// avenues, narrow market lanes, and water that only a boat can use.

export const CANAL = { x: 1080, w: 120, y: 0, h: 1600 }; // vertical canal, full height
export const SEA_Y = 1420; // open sea along the south edge

export const ROADS = [
  { x: 0, y: 600, w: 2400, h: 80, name: 'Lantern Avenue' },
  { x: 0, y: 1040, w: 2400, h: 80, name: 'Harbor Road' },
  { x: 500, y: 0, w: 80, h: 1420, name: 'Windmill Lane' },
  { x: 1700, y: 0, w: 80, h: 1420, name: 'Bell Street' },
  { x: 0, y: 300, w: 1080, h: 56, name: 'Heights Row' },
  { x: 1200, y: 300, w: 1200, h: 56, name: 'Old Town Row' },
  { x: 200, y: 1240, w: 880, h: 64, name: 'Harbor Steps' },
  { x: 1320, y: 1240, w: 1080, h: 64, name: 'Tidegate Quay' },
];

// Bridges carry the two avenues over the canal; a third footbridge links the
// market banks. Crossing anywhere else means swimming — which couriers refuse.
export const BRIDGES = [
  { x: 1040, y: 592, w: 200, h: 96, name: 'Lantern Bridge' },
  { x: 1040, y: 1032, w: 200, h: 96, name: 'Harbor Bridge' },
  { x: 1064, y: 838, w: 152, h: 44, name: 'Market Footbridge' },
];

export function pointInRect(x, y, r, pad = 0) {
  return x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
}

export function isOnBridge(x, y) {
  return BRIDGES.some((b) => pointInRect(x, y, b));
}

export function isOnRoad(x, y) {
  return ROADS.some((r) => pointInRect(x, y, r)) || isOnBridge(x, y);
}

export function drawRoadsAndBridges(G, ctx, project) {
  const z = G.cam.zoom;
  for (const r of ROADS) {
    const [x0, y0] = project(G, r.x, r.y);
    const [x1, y1] = project(G, r.x + r.w, r.y + r.h);
    if (x1 < 0 || y1 < 0 || x0 > 1280 || y0 > 720) continue;
    ctx.fillStyle = '#5d5a55';
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.fillStyle = '#6d6a64';
    ctx.fillRect(x0, y0 + 4 * z, x1 - x0, (y1 - y0) - 8 * z);
    // Centre dashes show direction and speed.
    ctx.fillStyle = '#f2d98c';
    const horiz = r.w >= r.h;
    const step = 64;
    const from = horiz ? r.x : r.y;
    const to = horiz ? r.x + r.w : r.y + r.h;
    for (let p = Math.floor(from / step) * step; p < to; p += step) {
      const [sx, sy] = horiz
        ? project(G, p + 8, r.y + r.h / 2 - 3)
        : project(G, r.x + r.w / 2 - 3, p + 8);
      if (sx < -60 || sx > 1340 || sy < -60 || sy > 780) continue;
      ctx.fillRect(sx, sy, (horiz ? 34 : 6) * z, (horiz ? 6 : 34) * z * 0.8);
    }
  }
  for (const b of BRIDGES) {
    const [x0, y0] = project(G, b.x, b.y);
    const [x1, y1] = project(G, b.x + b.w, b.y + b.h);
    if (x1 < 0 || y1 < 0 || x0 > 1280 || y0 > 720) continue;
    ctx.fillStyle = '#8a6a48';
    ctx.fillRect(x0, y0 - 10 * z, x1 - x0, (y1 - y0) + 20 * z);
    ctx.fillStyle = '#a37f56';
    ctx.fillRect(x0, y0 - 4 * z, x1 - x0, (y1 - y0) + 8 * z);
    ctx.strokeStyle = '#6d5233';
    ctx.lineWidth = Math.max(2, 5 * z);
    ctx.strokeRect(x0, y0 - 10 * z, x1 - x0, (y1 - y0) + 20 * z);
    // Lamp posts on every bridge — they glow at night and mark the crossing.
    for (const fx of [0.08, 0.5, 0.92]) {
      const [lx, ly] = project(G, b.x + b.w * fx, b.y + 6);
      ctx.strokeStyle = '#3a3f4a';
      ctx.lineWidth = Math.max(2, 4 * z);
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly - 44 * z); ctx.stroke();
      ctx.fillStyle = G.darkness > 0.25 ? '#ffd98a' : '#fff3cf';
      ctx.beginPath(); ctx.arc(lx, ly - 50 * z, 8 * z, 0, Math.PI * 2); ctx.fill();
    }
  }
}
