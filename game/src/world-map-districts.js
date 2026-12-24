// The five districts of the sinking harbor city. Each has its own palette,
// skyline and reason to travel there — density over empty size.

export const DISTRICTS = [
  { id: 'windmill', name: 'Windmill Heights', x: 0, y: 0, w: 1080, h: 640,
    ground: '#7fae56', groundAlt: '#74a24e', roofs: ['#b5563c', '#c96f4a', '#9c4a34'],
    walls: ['#f3e2c2', '#ecd3ac', '#f7ecd4'], labelX: 430, labelY: 150 },
  { id: 'belltower', name: 'Bell Tower Old Town', x: 1200, y: 0, w: 1200, h: 640,
    ground: '#9a8f7a', groundAlt: '#8f8470', roofs: ['#5d6b8a', '#4d5a78', '#6d7a99'],
    walls: ['#e8ddc8', '#dccdb2', '#efe6d4'], labelX: 1830, labelY: 140 },
  { id: 'lantern', name: 'Lantern Market', x: 0, y: 640, w: 2400, h: 440,
    ground: '#c2a06b', groundAlt: '#b5945f', roofs: ['#c94f4f', '#d96a4a', '#b03e4e'],
    walls: ['#f6dfba', '#efcf9f', '#f9e8c8'], labelX: 660, labelY: 730 },
  { id: 'harbor', name: 'Harbor Steps', x: 0, y: 1080, w: 1080, h: 520,
    ground: '#8d9aa5', groundAlt: '#80909c', roofs: ['#3f6d8e', '#35607f', '#4c7d9c'],
    walls: ['#eef0ea', '#dde5e2', '#f4f1e4'], labelX: 430, labelY: 1160 },
  { id: 'tidegate', name: 'Tidegate Docks', x: 1200, y: 1080, w: 1200, h: 520,
    ground: '#7d8b84', groundAlt: '#718079', roofs: ['#6b4a8e', '#5a3f7a', '#7d5aa0'],
    walls: ['#e6ddda', '#d8ccc8', '#efe8e2'], labelX: 1830, labelY: 1160 },
];

export function districtAtPoint(x, y) {
  // Lantern Market is the band across the middle; the canal splits the rest.
  if (y >= 640 && y < 1080) return DISTRICTS[2];
  if (y < 640) return x < 1140 ? DISTRICTS[0] : DISTRICTS[1];
  return x < 1140 ? DISTRICTS[3] : DISTRICTS[4];
}

export function drawDistrictGrounds(G, ctx, project) {
  for (const d of DISTRICTS) {
    const [x0, y0] = project(G, d.x, d.y);
    const [x1, y1] = project(G, d.x + d.w, d.y + d.h);
    if (x1 < 0 || y1 < 0 || x0 > 1280 || y0 > 720) continue;
    ctx.fillStyle = d.ground;
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    // Checker of worn paving so motion over ground is readable.
    const cell = 120 * G.cam.zoom;
    ctx.fillStyle = d.groundAlt;
    const startI = Math.floor((G.cam.x - 900 / G.cam.zoom) / 120);
    const startJ = Math.floor((G.cam.y - 700 / G.cam.zoom) / 120);
    for (let i = startI; i < startI + 26; i++) {
      for (let j = startJ; j < startJ + 18; j++) {
        if ((i + j) % 2 !== 0) continue;
        const wx = i * 120, wy = j * 120;
        if (wx < d.x || wy < d.y || wx >= d.x + d.w || wy >= d.y + d.h) continue;
        const [sx, sy] = project(G, wx, wy);
        ctx.fillRect(sx, sy, cell, cell * 0.8);
      }
    }
  }
}
