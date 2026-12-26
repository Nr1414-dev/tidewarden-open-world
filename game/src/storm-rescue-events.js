// Storm rescues: three neighbours stranded by the rising tide, marked SOS.
// Reach one and press E to pull them to safety — +30 coins, warden points,
// and a city that remembers. Optional depth beside the 17 other quests:
// 20 quests in all, and the perfect dawn asks for rescues too.

import { dist } from './config-world-constants.js';

export const RESCUE_SPOTS = [
  { id: 'pier-fisher', name: 'Old Tam', x: 860, y: 1330, coat: '#e07a2e',
    line: 'My skiff swamped, courier! You pulled me off the pier just in time.' },
  { id: 'windmill-kid', name: 'Little Noor', x: 520, y: 448, coat: '#d94f8e',
    line: 'I climbed up to watch the storm… thank you for bringing me down!' },
  { id: 'dock-rigger', name: 'Bram the Rigger', x: 2050, y: 1150, coat: '#3f6d8e',
    line: 'Tide took the gangplank. A warden who rescues — the docks owe you.' },
];

export function createRescueState() {
  return { done: new Set() };
}

export function nearestRescue(G, maxDist = 96) {
  let best = null, bestD = maxDist;
  for (const spot of RESCUE_SPOTS) {
    if (G.rescues.done.has(spot.id)) continue;
    const d = dist(G.player.x, G.player.y, spot.x, spot.y);
    if (d < bestD) { bestD = d; best = spot; }
  }
  return best;
}

// Returns the rescued neighbour, or null when nobody is in reach.
export function tryRescueAtSpot(G) {
  const spot = nearestRescue(G);
  if (!spot) return null;
  G.rescues.done.add(spot.id);
  G.coins += 30;
  G.toast = `🆘 Rescued ${spot.name}! ${G.rescues.done.size}/3 storm rescues — +30 coins`;
  G.toastUntil = G.time + 4.5;
  G.dialog = { name: spot.name, line: spot.line };
  G.dialogUntil = G.time + 5;
  G.audio.bell();
  G.audio.chime();
  return spot;
}

export function drawRescueMarkers(G, ctx, project) {
  const z = G.cam.zoom;
  for (const spot of RESCUE_SPOTS) {
    if (G.rescues.done.has(spot.id)) continue;
    const [x, y] = project(G, spot.x, spot.y);
    if (x < -90 || x > 1370 || y < -140 || y > 800) continue;
    const wave = Math.sin(G.time * 6 + spot.x) * 0.5;
    // Pulsing SOS ring so the eye finds the emergency first.
    const pulse = (26 + Math.sin(G.time * 4) * 5) * z;
    ctx.strokeStyle = 'rgba(255,92,60,0.85)';
    ctx.lineWidth = 4 * z;
    ctx.beginPath(); ctx.ellipse(x, y + 2 * z, pulse, pulse * 0.38, 0, 0, Math.PI * 2); ctx.stroke();
    // The stranded neighbour, waving both arms.
    ctx.fillStyle = 'rgba(20,35,30,0.32)';
    ctx.beginPath(); ctx.ellipse(x, y + 3 * z, 18 * z, 6 * z, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3c4654'; ctx.lineWidth = 8 * z; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 5 * z, y - 28 * z); ctx.lineTo(x - 6 * z, y - 2 * z); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 6 * z, y - 28 * z); ctx.lineTo(x + 7 * z, y - 2 * z); ctx.stroke();
    ctx.fillStyle = spot.coat;
    ctx.beginPath();
    ctx.moveTo(x - 14 * z, y - 30 * z); ctx.lineTo(x - 11 * z, y - 64 * z);
    ctx.lineTo(x + 11 * z, y - 64 * z); ctx.lineTo(x + 14 * z, y - 30 * z);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = spot.coat; ctx.lineWidth = 8 * z;
    ctx.beginPath(); ctx.moveTo(x - 10 * z, y - 60 * z);
    ctx.lineTo(x - 22 * z, y - (88 + wave * 10) * z); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 10 * z, y - 60 * z);
    ctx.lineTo(x + 22 * z, y - (88 - wave * 10) * z); ctx.stroke();
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath(); ctx.arc(x, y - 77 * z, 12 * z, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#26303c';
    ctx.beginPath(); ctx.arc(x, y - 84 * z, 12 * z, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    // SOS plate — one word, readable at thumbnail size.
    ctx.font = `900 ${Math.max(14, 19 * z)}px Verdana, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const label = '🆘 SOS — E to rescue';
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(140,30,10,0.92)';
    ctx.beginPath(); ctx.roundRect(x - tw / 2 - 9, y - 132 * z, tw + 18, 28, 9); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, x, y - 132 * z + 15);
  }
}
