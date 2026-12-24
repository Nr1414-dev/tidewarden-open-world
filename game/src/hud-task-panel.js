// The task panel: current delivery, distance, storm countdown, clock, tide
// and weather — the whole game state readable in two seconds.

import { drawHudPanel, drawHudText, dist, clamp } from './config-world-constants.js';
import { currentDeliveryQuest, DELIVERY_QUESTS } from './quest-delivery-tasks.js';
import { clockLabel, phaseName } from './day-night-cycle.js';
import { tideLabel } from './tide-cycle.js';
import { districtAtPoint } from './world-map-districts.js';

export function formatStormClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function drawTaskPanelHud(G, ctx) {
  const q = currentDeliveryQuest(G);
  drawHudPanel(ctx, 16, 16, 560, 148);
  drawHudText(ctx, '📦 TIDEWARDEN — 5 Districts · 12 Landmarks · 9 Deliveries',
    32, 40, 17.5, '#ffe9a8', 'left', 900);
  if (q) {
    const target = G.questTarget;
    const d = target ? Math.round(dist(G.player.x, G.player.y, target.x, target.y) / 4) : 0;
    drawHudText(ctx, `Delivery ${q.id}/9: ${q.title} — ${d} m`, 32, 72, 20, '#ffffff', 'left', 800);
    drawHudText(ctx, `Carrying: ${q.parcel} · reward ${q.coins} coins · relights a landmark`,
      32, 100, 16.5, '#bcd6ea');
  } else {
    drawHudText(ctx, 'All 9 deliveries done — light the last landmarks!', 32, 72, 20, '#aef0b8', 'left', 800);
    drawHudText(ctx, `Landmarks lit: ${G.lit.size}/12`, 32, 100, 16.5, '#bcd6ea');
  }
  // Delivery progress pips.
  for (let i = 0; i < DELIVERY_QUESTS.length; i++) {
    ctx.fillStyle = i < G.questIndex ? '#7ae08a' : i === G.questIndex ? '#ffd23c' : 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.arc(44 + i * 26, 134, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#10233c';
    ctx.font = '900 10px Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), 44 + i * 26, 134.5);
  }
  drawHudText(ctx, `★ landmarks ${G.lit.size}/12`, 300, 134, 16.5, '#ffe9a8');

  // Storm countdown, top centre — urgency you can feel.
  const urgent = G.stormLeft < 120;
  drawHudPanel(ctx, 592, 16, 296, 76, urgent ? 'rgba(90,20,20,0.88)' : 'rgba(10,24,42,0.82)');
  const pulse = urgent ? 1 + Math.sin(G.time * 6) * 0.05 : 1;
  drawHudText(ctx, `⛈ STORM IN ${formatStormClock(G.stormLeft)}`, 740, 44, 27 * pulse,
    urgent ? '#ffb3a8' : '#ffe9a8', 'center', 900);
  const frac = clamp(G.stormLeft / G.stormTotal, 0, 1);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.roundRect(616, 66, 248, 12, 6); ctx.fill();
  ctx.fillStyle = frac > 0.5 ? '#7ae08a' : frac > 0.25 ? '#ffd23c' : '#ff6b5c';
  ctx.beginPath(); ctx.roundRect(616, 66, 248 * frac, 12, 6); ctx.fill();

  // Clock, tide, weather, district — bottom-left world strip.
  drawHudPanel(ctx, 16, 640, 620, 64);
  const district = districtAtPoint(G.player.x, G.player.y).name;
  drawHudText(ctx, `📍 ${district} · 🕐 ${clockLabel(G.dayT)} ${phaseName(G.dayT)} · ${G.weather.name}`,
    32, 662, 17.5, '#ffffff', 'left', 800);
  drawHudText(ctx, `🌊 ${tideLabel(G.tide)}`, 32, 688, 16, '#bcd6ea');
}
