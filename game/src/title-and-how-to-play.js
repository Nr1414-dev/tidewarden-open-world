// Title screen over the living city: the game world itself is the backdrop,
// with the mission, the numbers and the controls up front.

import { drawHudPanel, drawHudText } from './config-world-constants.js';

export function drawTitleAndHowToPlay(G, ctx) {
  ctx.fillStyle = 'rgba(8,20,38,0.45)';
  ctx.fillRect(0, 0, 1280, 720);
  drawHudPanel(ctx, 240, 86, 800, 548, 'rgba(10,26,46,0.92)');
  drawHudText(ctx, '🌊 TIDEWARDEN', 640, 152, 64, '#ffe9a8', 'center', 900);
  drawHudText(ctx, '5 Districts · 12 Landmarks · 17 Quests · 14 NPCs · 4 Endings', 640, 202, 26, '#aef0ff', 'center', 800);
  drawHudText(ctx, 'You are Wren, courier of the sinking harbor city. Deliver 9 parcels,', 640, 250, 20, '#ffffff', 'center');
  drawHudText(ctx, 'run 8 errands for 14 townsfolk, relight 12 landmarks, and cross by', 640, 280, 20, '#ffffff', 'center');
  drawHudText(ctx, 'foot, bicycle, boat and tide tram before the storm — 4 endings await!', 640, 310, 20, '#ffffff', 'center');

  const rows = [
    ['WASD / Arrows', 'move — on foot, bicycle or boat'],
    ['Shift', 'sprint (stamina)'],
    ['E', 'talk · errand · deliver · ride bike/tram · sail · dock'],
    ['M', 'fullscreen atlas map (click it for a waypoint)'],
    ['Mouse wheel / click', 'camera zoom / set route waypoint'],
    ['Space', 'bicycle bell · boat horn'],
    ['Esc / P', 'pause + journal'],
  ];
  rows.forEach(([key, what], i) => {
    const y = 356 + i * 34;
    drawHudText(ctx, key, 470, y, 19, '#ffd23c', 'right', 900);
    drawHudText(ctx, what, 492, y, 19, '#eaf3fa', 'left');
  });

  const pulse = 1 + Math.sin(G.time * 4) * 0.04;
  drawHudPanel(ctx, 440, 592 - 24 * pulse, 400, 48 * pulse, 'rgba(140,86,10,0.95)');
  drawHudText(ctx, '▶  PRESS ENTER OR CLICK TO START', 640, 592, 23, '#fff7e6', 'center', 900);
}
