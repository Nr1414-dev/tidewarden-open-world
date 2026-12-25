// The always-on minimap: districts, canal, roads, landmarks lit and dark,
// the quest route and Wren — the whole open world in one glance.

import { WORLD_W, WORLD_H, drawHudPanel, drawHudText } from './config-world-constants.js';
import { DISTRICTS } from './world-map-districts.js';
import { ROADS, CANAL, SEA_Y, BRIDGES } from './world-roads-and-route.js';
import { LANDMARKS } from './world-landmarks.js';
import { errandTargetPoint } from './quest-side-errands.js';

export const MINIMAP = { x: 1052, y: 14, w: 214, h: 164 };

export function drawMinimapWithRoute(G, ctx) {
  const { x, y, w, h } = MINIMAP;
  drawHudPanel(ctx, x - 8, y - 8, w + 16, h + 40);
  drawHudText(ctx, '🗺 CITY MAP — M for atlas', x + w / 2, y + h + 16, 15, '#ffe9a8', 'center');
  const sx = (wx) => x + (wx / WORLD_W) * w;
  const sy = (wy) => y + (wy / WORLD_H) * h;

  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.clip();
  for (const d of DISTRICTS) {
    ctx.fillStyle = d.ground;
    ctx.fillRect(sx(d.x), sy(d.y), (d.w / WORLD_W) * w, (d.h / WORLD_H) * h);
  }
  ctx.fillStyle = '#3d94c4';
  ctx.fillRect(sx(CANAL.x), y, (CANAL.w / WORLD_W) * w, h);
  ctx.fillRect(x, sy(SEA_Y), w, h - sy(SEA_Y) + y);
  ctx.fillStyle = '#5d5a55';
  for (const r of ROADS) ctx.fillRect(sx(r.x), sy(r.y), Math.max(2, (r.w / WORLD_W) * w), Math.max(2, (r.h / WORLD_H) * h));
  ctx.fillStyle = '#a37f56';
  for (const b of BRIDGES) ctx.fillRect(sx(b.x), sy(b.y), (b.w / WORLD_W) * w, Math.max(2, (b.h / WORLD_H) * h));

  // Quest route across the map.
  const target = G.waypoint || G.questTarget;
  if (target) {
    ctx.strokeStyle = '#ffd23c';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.lineDashOffset = -G.time * 22;
    ctx.beginPath();
    ctx.moveTo(sx(G.player.x), sy(G.player.y));
    ctx.lineTo(sx(target.x), sy(target.y));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath(); ctx.arc(sx(target.x), sy(target.y), 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a4a08';
    ctx.font = '900 10px Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', sx(target.x), sy(target.y) + 0.5);
  }
  // Landmarks: gold stars lit, hollow dots dark.
  for (const lm of LANDMARKS) {
    if (G.lit.has(lm.id)) {
      ctx.fillStyle = '#ffd23c';
      ctx.font = '13px Verdana, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('★', sx(lm.x), sy(lm.y));
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), 3.4, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // Vehicles waiting where they were left.
  ctx.font = '12px Verdana, sans-serif';
  ctx.textAlign = 'center';
  if (G.player.mode !== 'bike') ctx.fillText('🚲', sx(G.bike.x), sy(G.bike.y));
  if (G.player.mode !== 'boat') ctx.fillText('⛵', sx(G.boat.x), sy(G.boat.y));
  ctx.fillText('🚋', sx(G.tram.x), sy(G.tram.y));
  const errandTarget = errandTargetPoint(G);
  if (errandTarget) {
    ctx.fillStyle = '#2ee6c8';
    ctx.beginPath(); ctx.arc(sx(errandTarget.x), sy(errandTarget.y), 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#063c34';
    ctx.font = '900 9px Verdana, sans-serif';
    ctx.fillText('?', sx(errandTarget.x), sy(errandTarget.y) + 0.5);
  }
  // Wren, pulsing.
  const pulse = 5 + Math.sin(G.time * 5) * 1.6;
  ctx.fillStyle = '#ff5c7a';
  ctx.beginPath(); ctx.arc(sx(G.player.x), sy(G.player.y), pulse, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(sx(G.player.x), sy(G.player.y), pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,214,140,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.stroke();
}
