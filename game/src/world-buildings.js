// Procedural buildings: dense blocks in each district's palette, tall enough
// to read as a city skyline, with windows that light up at night.

import { districtAtPoint } from './world-map-districts.js';
import { ROADS, CANAL, SEA_Y, pointInRect } from './world-roads-and-route.js';
import { makeSeededRandom, pickFrom, rangeFrom } from './random-seeded.js';
import { LANDMARKS } from './world-landmarks.js';

export function generateCityBuildings(seed = 20261224) {
  const random = makeSeededRandom(seed);
  const buildings = [];
  const blocked = (x, y, w, h) => {
    const r = { x, y, w, h };
    if (x < 30 || y < 30 || x + w > 2370 || y + h > SEA_Y - 26) return true;
    if (x + w > CANAL.x - 26 && x < CANAL.x + CANAL.w + 26) return true;
    for (const road of ROADS) {
      if (x < road.x + road.w + 18 && x + w > road.x - 18 &&
          y < road.y + road.h + 18 && y + h > road.y - 18) return true;
    }
    for (const lm of LANDMARKS) {
      if (Math.abs(lm.x - (x + w / 2)) < 120 && Math.abs(lm.y - (y + h / 2)) < 120) return true;
    }
    for (const b of buildings) {
      if (x < b.x + b.w + 14 && x + w > b.x - 14 && y < b.y + b.h + 14 && y + h > b.y - 14) return true;
    }
    return false;
  };
  let attempts = 0;
  while (buildings.length < 210 && attempts < 6000) {
    attempts++;
    const w = rangeFrom(random, 64, 118);
    const h = rangeFrom(random, 52, 92);
    const x = rangeFrom(random, 40, 2400 - w - 40);
    const y = rangeFrom(random, 40, SEA_Y - h - 40);
    if (blocked(x, y, w, h)) continue;
    const d = districtAtPoint(x + w / 2, y + h / 2);
    buildings.push({
      x, y, w, h,
      height: rangeFrom(random, 44, 118),
      wall: pickFrom(random, d.walls),
      roof: pickFrom(random, d.roofs),
      district: d.id,
      seed: random(),
      awning: random() < 0.4,
      chimney: random() < 0.45,
    });
  }
  return buildings;
}

export function drawOneBuilding(G, ctx, project, b) {
  const z = G.cam.zoom;
  const [x0, yBase] = project(G, b.x, b.y + b.h);
  const [x1] = project(G, b.x + b.w, b.y + b.h);
  const [, yBack] = project(G, b.x, b.y);
  const w = x1 - x0;
  const depth = yBase - yBack;
  const hgt = b.height * z;
  if (x1 < -40 || x0 > 1320 || yBase < -160 || yBack - hgt > 760) return;

  // Long ground shadow anchors the block to its street and sells height.
  ctx.fillStyle = 'rgba(20,35,30,0.34)';
  ctx.beginPath();
  ctx.ellipse((x0 + x1) / 2 + 26 * z, yBase + 8 * z, w * 0.66, depth * 0.40, 0, 0, Math.PI * 2);
  ctx.fill();

  // Front wall with a sunlit gradient, darker at the street.
  const wallGrad = ctx.createLinearGradient(0, yBase - hgt, 0, yBase);
  wallGrad.addColorStop(0, b.wall);
  wallGrad.addColorStop(1, shade(b.wall, 0.82));
  ctx.fillStyle = wallGrad;
  ctx.fillRect(x0, yBase - hgt, w, hgt);
  ctx.strokeStyle = 'rgba(60,40,25,0.35)';
  ctx.lineWidth = Math.max(1, 1.6 * z);
  ctx.strokeRect(x0, yBase - hgt, w, hgt);
  ctx.fillStyle = 'rgba(90,60,30,0.16)';
  ctx.fillRect(x0, yBase - hgt, w * 0.14, hgt);
  // Side wall (right) for oblique depth.
  ctx.fillStyle = shade(b.wall, 0.78);
  ctx.beginPath();
  ctx.moveTo(x1, yBase); ctx.lineTo(x1 + depth * 0.5, yBack);
  ctx.lineTo(x1 + depth * 0.5, yBack - hgt); ctx.lineTo(x1, yBase - hgt);
  ctx.closePath(); ctx.fill();
  // Roof slab + ridge.
  ctx.fillStyle = b.roof;
  ctx.beginPath();
  ctx.moveTo(x0 - 4 * z, yBase - hgt);
  ctx.lineTo(x0 + w * 0.5, yBase - hgt - depth * 0.52);
  ctx.lineTo(x1 + 4 * z, yBase - hgt);
  ctx.lineTo(x1 + depth * 0.5, yBack - hgt);
  ctx.lineTo(x0 + depth * 0.5, yBack - hgt);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.moveTo(x0 - 4 * z, yBase - hgt);
  ctx.lineTo(x0 + w * 0.5, yBase - hgt - depth * 0.52);
  ctx.lineTo(x1 + 4 * z, yBase - hgt);
  ctx.closePath(); ctx.fill();

  // Windows: dark glass by day, warm lamps by night.
  const cols = Math.max(2, Math.floor(b.w / 30));
  const rows = Math.max(1, Math.floor(b.height / 38));
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const lit = G.darkness > 0.22 && ((b.seed * 97 + c * 13 + r * 29) % 1) < 0.72;
      ctx.fillStyle = lit ? '#ffd98a' : 'rgba(46,74,96,0.85)';
      const wx = x0 + w * (0.14 + c * (0.72 / Math.max(1, cols - 1 || 1))) - 6 * z;
      const wy = yBase - hgt + hgt * (0.18 + r * (0.62 / Math.max(1, rows))) - 8 * z;
      ctx.fillRect(wx, wy, 12 * z, 16 * z);
    }
  }
  // Door + market awning.
  ctx.fillStyle = '#5d4030';
  ctx.fillRect(x0 + w / 2 - 9 * z, yBase - 30 * z, 18 * z, 30 * z);
  if (b.awning) {
    ctx.fillStyle = b.roof;
    ctx.beginPath();
    ctx.moveTo(x0 + w * 0.16, yBase - 38 * z);
    ctx.lineTo(x0 + w * 0.84, yBase - 38 * z);
    ctx.lineTo(x0 + w * 0.9, yBase - 24 * z);
    ctx.lineTo(x0 + w * 0.1, yBase - 24 * z);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let s = 0; s < 5; s++) {
      ctx.fillRect(x0 + w * (0.2 + s * 0.13), yBase - 37 * z, w * 0.06, 12 * z);
    }
  }
  if (b.chimney) {
    ctx.fillStyle = '#8a5a48';
    ctx.fillRect(x0 + w * 0.72, yBase - hgt - depth * 0.4 - 18 * z, 12 * z, 22 * z);
  }
}

export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * f);
  const g = Math.round(((n >> 8) & 255) * f);
  const b = Math.round((n & 255) * f);
  return `rgb(${r},${g},${b})`;
}
