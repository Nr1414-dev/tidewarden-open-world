// Inventory HUD: coins, tide keys, parcel, errands, stamina and travel
// mode — plus the context prompt that teaches E / Space / M in context.
// Panel sits fully inside the frame; labels are short enough to never clip.

import { drawHudPanel, drawHudText, clamp } from './config-world-constants.js';

export function drawInventoryAndCoinsHud(G, ctx) {
  drawHudPanel(ctx, 1032, 214, 234, 134);
  drawHudText(ctx, `🪙 Coins ${G.coins} · 🗝 Keys ${G.keys}`, 1048, 236, 17, '#ffe9a8', 'left', 800);
  drawHudText(ctx, `📦 Parcel: ${G.parcel}`, 1048, 260, 15.5, '#bcd6ea');
  drawHudText(ctx, `✦ ${G.errands.done.size}/8 errands · ★ ${G.lit.size}/12 · 🆘 ${G.rescues.done.size}/3`, 1048, 282, 14, '#c8fff4');
  // Stamina bar.
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.roundRect(1048, 294, 202, 10, 5); ctx.fill();
  ctx.fillStyle = G.player.stamina > 30 ? '#7ae08a' : '#ff6b5c';
  ctx.beginPath(); ctx.roundRect(1048, 294, 202 * clamp(G.player.stamina / 100, 0, 1), 10, 5); ctx.fill();

  const modeLabel = G.player.mode === 'bike' ? '🚲 Bicycle — E: hop off'
    : G.player.mode === 'boat' ? '⛵ Boat — E: dock'
    : G.player.mode === 'tram' ? '🚋 Tide tram — E: hop off'
    : '🚶 On foot — E: talk / ride';
  drawHudText(ctx, modeLabel, 1149, 324, 16, '#ffffff', 'center', 800);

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
