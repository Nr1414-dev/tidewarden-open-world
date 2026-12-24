// Discoveries off the route: viewpoints, tide coins, a lost cat and two
// landmarks that only explorers relight. Exploration pays.

import { dist } from './config-world-constants.js';
import { DISCOVERY_TASKS } from './quest-delivery-tasks.js';

export function createDiscoveryState() {
  const coins = [];
  const spots = [
    [640, 470], [900, 640], [1140, 760], [1500, 640], [1740, 470], [2050, 640],
    [540, 900], [960, 1080], [1400, 1080], [1900, 1080], [300, 1080], [1140, 1330],
    [700, 300], [1700, 860], [420, 760], [2200, 1240],
  ];
  for (const [x, y] of spots) coins.push({ x, y, taken: false });
  return { coins, found: new Set(), cat: { x: 2130, y: 800, rescued: false } };
}

export function updateDiscoveryPickups(G) {
  const p = G.player;
  for (const coin of G.discovery.coins) {
    if (!coin.taken && dist(p.x, p.y, coin.x, coin.y) < 44) {
      coin.taken = true;
      G.coins += 3;
      G.toast = '🪙 Tide coin +3 — explorers get paid!';
      G.toastUntil = G.time + 2.6;
      G.audio.coin();
    }
  }
  for (const task of DISCOVERY_TASKS) {
    if (G.discovery.found.has(task.id)) continue;
    if (task.x !== undefined && dist(p.x, p.y, task.x, task.y) < 70) {
      G.discovery.found.add(task.id);
      if (task.id === 'cat') {
        G.discovery.cat.rescued = true;
        G.coins += 25;
        G.toast = '🐱 Found Biscuit! Old Fen pays 25 coins.';
      } else {
        G.coins += 10;
        G.keys += 1;
        G.toast = `🔭 ${task.title} — +10 coins, +1 tide key!`;
      }
      G.toastUntil = G.time + 4;
      G.audio.chime();
    }
    if (task.landmark && !G.lit.has(task.landmark)) {
      const lm = G.landmarks.find((l) => l.id === task.landmark);
      if (lm && dist(p.x, p.y, lm.x, lm.y) < 95) {
        G.lit.add(task.landmark);
        G.discovery.found.add(task.id);
        G.coins += 15;
        G.toast = `★ ${lm.name} relit by an explorer — +15 coins!`;
        G.toastUntil = G.time + 4;
        G.audio.bell();
      }
    }
  }
}

export function drawDiscoveryMarkers(G, ctx, project) {
  const z = G.cam.zoom;
  for (const coin of G.discovery.coins) {
    if (coin.taken) continue;
    const [x, y] = project(G, coin.x, coin.y);
    if (x < -40 || x > 1320 || y < -40 || y > 760) continue;
    const bob = Math.sin(G.time * 3.4 + coin.x) * 4 * z;
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath(); ctx.arc(x, y - 18 * z + bob, 11 * z, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2.5 * z;
    ctx.beginPath(); ctx.arc(x, y - 18 * z + bob, 11 * z, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#7a4a08';
    ctx.font = `900 ${13 * z}px Verdana, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('~', x, y - 18 * z + bob);
  }
  for (const task of DISCOVERY_TASKS) {
    if (task.x === undefined || G.discovery.found.has(task.id)) continue;
    const [x, y] = project(G, task.x, task.y);
    if (x < -60 || x > 1340 || y < -80 || y > 800) continue;
    if (task.id === 'cat') {
      // Biscuit, sitting by the fountain, tail flicking.
      ctx.fillStyle = '#e08a3c';
      ctx.beginPath(); ctx.ellipse(x, y - 12 * z, 17 * z, 12 * z, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 14 * z, y - 24 * z, 10 * z, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 7 * z, y - 32 * z); ctx.lineTo(x + 10 * z, y - 42 * z); ctx.lineTo(x + 14 * z, y - 32 * z);
      ctx.moveTo(x + 15 * z, y - 32 * z); ctx.lineTo(x + 20 * z, y - 42 * z); ctx.lineTo(x + 22 * z, y - 31 * z);
      ctx.fill();
      ctx.strokeStyle = '#e08a3c'; ctx.lineWidth = 5 * z; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 16 * z, y - 14 * z);
      ctx.quadraticCurveTo(x - 30 * z, y - 30 * z + Math.sin(G.time * 4) * 5 * z, x - 24 * z, y - 42 * z);
      ctx.stroke();
      ctx.font = `700 ${Math.max(12, 14 * z)}px Verdana, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(10,24,42,0.72)';
      const label = '🐱 Biscuit (lost cat)';
      const tw = ctx.measureText(label).width;
      ctx.beginPath(); ctx.roundRect(x - tw / 2 - 8, y - 78 * z, tw + 16, 24, 8); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.fillText(label, x, y - 78 * z + 13);
    } else {
      ctx.strokeStyle = '#aef0ff';
      ctx.lineWidth = 3.5 * z;
      ctx.beginPath(); ctx.arc(x, y - 26 * z, 17 * z, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#aef0ff';
      ctx.font = `900 ${19 * z}px Verdana, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🔭', x, y - 26 * z);
    }
  }
}
