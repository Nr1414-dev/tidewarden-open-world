// Inventory HUD: coins, tide keys, parcel, stamina and travel mode —
// plus the context prompt that teaches E / Space / M in context.

import { drawHudPanel, drawHudText, clamp } from './config-world-constants.js';

export function drawInventoryAndCoinsHud(G, ctx) {
  drawHudPanel(ctx, 1012, 252, 252, 118);
  drawHudText(ctx, `🪙 Coins ${G.coins}`, 1030, 278, 20, '#ffe9a8', 'left', 800);
  drawHudText(ctx, `🗝 Tide keys ${G.keys} · ★ ${G.lit.size}/12`, 1030, 308, 17.5, '#ffffff');
  drawHudText(ctx, `📦 Parcel: ${G.parcel}`, 1030, 336, 16.5, '#bcd6ea');
  // Stamina bar.
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.roundRect(1030, 350, 216, 11, 5); ctx.fill();
  ctx.fillStyle = G.player.stamina > 30 ? '#7ae08a' : '#ff6b5c';
  ctx.beginPath(); ctx.roundRect(1030, 350, 216 * clamp(G.player.stamina / 100, 0, 1), 11, 5); ctx.fill();

  const modeLabel = G.player.mode === 'bike' ? '🚲 Riding bicycle — Space: bell · E: hop off'
    : G.player.mode === 'boat' ? '⛵ Sailing — Space: horn · E: dock at a bank'
    : '🚶 On foot — Shift: sprint · E: talk / ride / sail';
  drawHudPanel(ctx, 1012, 382, 252, 52);
  drawHudText(ctx, modeLabel.split(' — ')[0], 1138, 400, 18, '#ffffff', 'center', 800);
  drawHudText(ctx, modeLabel.split(' — ')[1] || '', 1138, 422, 14.5, '#bcd6ea', 'center');

  if (G.prompt) {
    ctx.font = '800 20px Verdana, sans-serif';
    const tw = ctx.measureText(G.prompt).width;
    drawHudPanel(ctx, 640 - tw / 2 - 18, 588, tw + 36, 44, 'rgba(90,58,8,0.9)');
    drawHudText(ctx, G.prompt, 640, 611, 20, '#ffe9a8', 'center', 800);
  }
  if (G.toast && G.time < G.toastUntil) {
    ctx.font = '800 21px Verdana, sans-serif';
    const tw = Math.min(900, ctx.measureText(G.toast).width);
    drawHudPanel(ctx, 640 - tw / 2 - 20, 508, tw + 40, 48, 'rgba(16,60,36,0.92)');
    drawHudText(ctx, G.toast, 640, 533, 21, '#d8ffd8', 'center', 800);
  }
  if (G.dialog && G.time < G.dialogUntil) {
    drawHudPanel(ctx, 290, 470, 700, 74);
    drawHudText(ctx, G.dialog.name, 314, 494, 18, '#ffe9a8', 'left', 900);
    drawHudText(ctx, `“${G.dialog.line}”`, 314, 522, 18.5, '#ffffff');
  }
}
