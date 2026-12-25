// Endings: the storm arrives either way — four endings by how ready the
// city was. Deliveries, landmarks, errands, discoveries and coins count.

import { drawHudPanel, drawHudText } from './config-world-constants.js';
import { DELIVERY_QUESTS } from './quest-delivery-tasks.js';
import { computeEnding, wardenRank } from './progression-ranks-and-endings.js';

export function computeStormScore(G) {
  const deliveries = G.questIndex * 100;
  const landmarks = G.lit.size * 60;
  const errands = G.errands.done.size * 50;
  const discoveries = G.discovery.found.size * 40;
  const coins = G.coins * 2;
  const timeBonus = G.won ? Math.round(G.stormLeft) : 0;
  return {
    deliveries, landmarks, errands, discoveries, coins, timeBonus,
    total: deliveries + landmarks + errands + discoveries + coins + timeBonus,
  };
}

export function drawVictoryStormEnding(G, ctx) {
  ctx.fillStyle = G.won ? 'rgba(10,40,30,0.55)' : 'rgba(30,16,40,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  const ending = G.ending || computeEnding(G);
  drawHudPanel(ctx, 290, 92, 700, 536, 'rgba(10,26,46,0.94)');
  drawHudText(ctx, ending.title, 640, 150, 33,
    ending.won ? '#aef0b8' : '#ffb3a8', 'center', 900);
  drawHudText(ctx, ending.line, 640, 196, 17, '#ffffff', 'center');
  drawHudText(ctx, `Wren ends the storm as: ♜ ${wardenRank(G)}`, 640, 226, 18, '#ffe9a8', 'center', 800);

  const s = computeStormScore(G);
  const rows = [
    [`Deliveries ${G.questIndex}/${DELIVERY_QUESTS.length}`, s.deliveries],
    [`Landmarks lit ${G.lit.size}/12`, s.landmarks],
    [`Side errands ${G.errands.done.size}/8`, s.errands],
    [`Discoveries ${G.discovery.found.size}/6`, s.discoveries],
    [`Coins ${G.coins}`, s.coins],
    ['Time to spare', s.timeBonus],
  ];
  rows.forEach(([label, value], i) => {
    const y = 268 + i * 38;
    drawHudText(ctx, label, 470, y, 21, '#eaf3fa', 'left');
    drawHudText(ctx, String(value), 810, y, 21, '#ffe9a8', 'right', 900);
  });
  ctx.strokeStyle = 'rgba(255,214,140,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(440, 492); ctx.lineTo(840, 492); ctx.stroke();
  drawHudText(ctx, 'WARDEN SCORE', 470, 528, 24, '#ffffff', 'left', 900);
  drawHudText(ctx, String(s.total), 810, 528, 30, '#ffd23c', 'right', 900);
  drawHudText(ctx, 'Press R to run the storm again', 640, 576, 19, '#bcd6ea', 'center');
}

export function drawPauseJournal(G, ctx) {
  ctx.fillStyle = 'rgba(8,18,34,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  drawHudPanel(ctx, 340, 120, 600, 480, 'rgba(10,26,46,0.95)');
  drawHudText(ctx, '📓 WARDEN JOURNAL', 640, 172, 34, '#ffe9a8', 'center', 900);
  const lines = [
    `Deliveries done: ${G.questIndex}/9 · Errands: ${G.errands.done.size}/8`,
    `Landmarks lit: ${G.lit.size}/12  ${[...G.lit].length ? '★'.repeat(G.lit.size) : ''}`,
    `Discoveries: ${G.discovery.found.size}/6 · Rank: ♜ ${wardenRank(G)}`,
    `Coins: ${G.coins} · Tide keys: ${G.keys}`,
    '',
    'Routes: avenues by bicycle, the canal by boat (current',
    'helps at ebb), Harbor Road by tide tram, and the low-tide',
    'causeway under Harbor Bridge when the water drops.',
    'Four endings wait: help neighbours, not just landmarks.',
    '',
    'Esc / P — resume · M — atlas · R — restart run',
  ];
  lines.forEach((line, i) => {
    drawHudText(ctx, line, 640, 228 + i * 34, 19.5, '#eaf3fa', 'center');
  });
}
