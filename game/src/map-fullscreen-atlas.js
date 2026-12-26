// The fullscreen atlas (M): five named districts, twelve landmark icons,
// fourteen townsfolk, roads, bridges, canal, tram, the golden quest route,
// the teal errand marker and a legend. Drawn from world data, so it never lies.

import { WORLD_W, WORLD_H, drawHudPanel, drawHudText } from './config-world-constants.js';
import { DISTRICTS } from './world-map-districts.js';
import { ROADS, CANAL, SEA_Y, BRIDGES } from './world-roads-and-route.js';
import { LANDMARKS } from './world-landmarks.js';
import { CAUSEWAY, causewayOpen } from './tide-cycle.js';
import { errandTargetPoint } from './quest-side-errands.js';

export function drawFullscreenAtlas(G, ctx) {
  ctx.fillStyle = 'rgba(8,18,34,0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  const mx = 120, my = 64, mw = 1040, mh = 560;
  drawHudPanel(ctx, mx - 18, my - 46, mw + 36, mh + 96, 'rgba(14,30,52,0.96)');
  drawHudText(ctx, 'TIDEWARDEN ATLAS — 5 Districts · 12 Landmarks · 20 Quests · 14 NPCs',
    640, my - 24, 25, '#ffe9a8', 'center', 900);

  const sx = (wx) => mx + (wx / WORLD_W) * mw;
  const sy = (wy) => my + (wy / WORLD_H) * mh;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 14); ctx.clip();
  for (const d of DISTRICTS) {
    ctx.fillStyle = d.ground;
    ctx.fillRect(sx(d.x), sy(d.y), (d.w / WORLD_W) * mw, (d.h / WORLD_H) * mh);
  }
  // Building blocks as city texture.
  ctx.fillStyle = 'rgba(255,250,238,0.5)';
  for (const b of G.buildings) {
    ctx.fillRect(sx(b.x), sy(b.y), Math.max(2, (b.w / WORLD_W) * mw), Math.max(2, (b.h / WORLD_H) * mh));
  }
  ctx.fillStyle = '#3d94c4';
  ctx.fillRect(sx(CANAL.x), my, (CANAL.w / WORLD_W) * mw, mh);
  ctx.fillRect(mx, sy(SEA_Y), mw, my + mh - sy(SEA_Y));
  drawHudText(ctx, 'CANAL', sx(CANAL.x + CANAL.w / 2), sy(860), 15, '#dff2ff', 'center', 900);
  drawHudText(ctx, 'THE STORM SEA', sx(1200), sy(1510), 19, '#dff2ff', 'center', 900);

  ctx.fillStyle = '#5d5a55';
  for (const r of ROADS) {
    ctx.fillRect(sx(r.x), sy(r.y), Math.max(3, (r.w / WORLD_W) * mw), Math.max(3, (r.h / WORLD_H) * mh));
  }
  ctx.fillStyle = '#a37f56';
  for (const b of BRIDGES) ctx.fillRect(sx(b.x), sy(b.y), (b.w / WORLD_W) * mw, Math.max(4, (b.h / WORLD_H) * mh));
  if (causewayOpen(G.tide)) {
    ctx.fillStyle = '#e8d9a8';
    ctx.fillRect(sx(CAUSEWAY.x), sy(CAUSEWAY.y), (CAUSEWAY.w / WORLD_W) * mw, Math.max(4, (CAUSEWAY.h / WORLD_H) * mh));
    drawHudText(ctx, 'causeway open!', sx(1140), sy(1150), 14, '#7a4a08', 'center');
  }

  // District names in big friendly type.
  for (const d of DISTRICTS) {
    drawHudText(ctx, d.name.toUpperCase(), sx(d.labelX), sy(d.labelY), 24, '#ffffff', 'center', 900);
  }

  // Golden route to the current delivery.
  const target = G.waypoint || G.questTarget;
  if (target) {
    ctx.strokeStyle = '#ffd23c';
    ctx.lineWidth = 6;
    ctx.setLineDash([18, 12]);
    ctx.lineDashOffset = -G.time * 40;
    ctx.beginPath();
    ctx.moveTo(sx(G.player.x), sy(G.player.y));
    ctx.quadraticCurveTo(sx((G.player.x + target.x) / 2), sy(Math.min(G.player.y, target.y) - 160),
      sx(target.x), sy(target.y));
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Landmark icons with names; lit ones star gold.
  for (const lm of LANDMARKS) {
    const lit = G.lit.has(lm.id);
    ctx.fillStyle = lit ? '#ffd23c' : 'rgba(20,40,64,0.85)';
    ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), 13, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = lit ? '#7a4a08' : '#ffffff';
    ctx.font = '900 15px Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(lit ? '★' : '☆', sx(lm.x), sy(lm.y) + 1);
    drawHudText(ctx, lm.name, sx(lm.x), sy(lm.y) + 26, 14.5, '#ffffff', 'center');
  }

  // Storm-rescue SOS markers still waiting.
  for (const spot of G.rescueSpots || []) {
    if (G.rescues.done.has(spot.id)) continue;
    drawHudText(ctx, '🆘', sx(spot.x), sy(spot.y), 20, '#ff8a70', 'center', 900);
    drawHudText(ctx, `SOS ${spot.name}`, sx(spot.x), sy(spot.y) + 22, 14, '#ffb3a8', 'center', 800);
  }

  // Townsfolk dots and vehicles.
  for (const npc of G.npcs) {
    ctx.fillStyle = npc.coat;
    ctx.beginPath(); ctx.arc(sx(npc.x), sy(npc.y), 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8; ctx.stroke();
  }
  const errandTarget = errandTargetPoint(G);
  if (errandTarget) {
    ctx.fillStyle = '#2ee6c8';
    ctx.beginPath();
    ctx.moveTo(sx(errandTarget.x), sy(errandTarget.y) - 13);
    ctx.lineTo(sx(errandTarget.x) + 10, sy(errandTarget.y));
    ctx.lineTo(sx(errandTarget.x), sy(errandTarget.y) + 13);
    ctx.lineTo(sx(errandTarget.x) - 10, sy(errandTarget.y));
    ctx.closePath(); ctx.fill();
    drawHudText(ctx, `? ${errandTarget.label}`, sx(errandTarget.x), sy(errandTarget.y) - 24, 15, '#c8fff4', 'center', 800);
  }
  ctx.font = '17px Verdana, sans-serif';
  ctx.textAlign = 'center';
  if (G.player.mode !== 'bike') ctx.fillText('🚲', sx(G.bike.x), sy(G.bike.y));
  if (G.player.mode !== 'boat') ctx.fillText('⛵', sx(G.boat.x), sy(G.boat.y));
  ctx.fillText('🚋', sx(G.tram.x), sy(G.tram.y));
  const pulse = 10 + Math.sin(G.time * 5) * 2.4;
  ctx.fillStyle = '#ff5c7a';
  ctx.beginPath(); ctx.arc(sx(G.player.x), sy(G.player.y), pulse, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(sx(G.player.x), sy(G.player.y), pulse, 0, Math.PI * 2); ctx.stroke();
  drawHudText(ctx, '▼ WREN (YOU)', sx(G.player.x), sy(G.player.y) - 26, 17, '#ffd9e2', 'center', 900);
  if (target) {
    drawHudText(ctx, `! ${target.label || 'Waypoint'}`, sx(target.x), sy(target.y) - 30, 18, '#ffe9a8', 'center', 900);
  }
  ctx.restore();

  // Legend row.
  const ly = my + mh + 30;
  const items = [
    ['★', '#ffd23c', 'lit'], ['☆', '#ffffff', 'dark'],
    ['━', '#ffd23c', 'route'], ['◆', '#2ee6c8', 'errand'], ['●', '#e0a83c', 'townsfolk'],
    ['🚲', '#fff', 'bike'], ['⛵', '#fff', 'boat'], ['🚋', '#fff', 'tram'], ['🆘', '#ff8a70', 'rescue'],
    ['●', '#ff5c7a', 'you'], ['━', '#a37f56', 'bridge'],
  ];
  let lx = 120;
  ctx.textBaseline = 'middle';
  for (const [glyph, color, label] of items) {
    ctx.fillStyle = color;
    ctx.font = '900 19px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(glyph, lx, ly);
    lx += 26;
    drawHudText(ctx, label, lx, ly, 16, '#eaf3fa');
    lx += ctx.measureText(label).width + 30;
  }
  drawHudText(ctx, 'M / Esc — close atlas · click map to set a waypoint', 640, ly + 30, 16, '#bcd6ea', 'center');
}
