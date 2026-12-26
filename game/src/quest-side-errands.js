// Side errands: 8 named townsfolk lose something somewhere in the city.
// Talk to them (E), follow the teal marker to the lost item, carry it back.
// Errands are optional depth beside the 9 deliveries — 20 quests in all with rescues —
// and every one finished raises Wren's warden rank and ending.

import { dist } from './config-world-constants.js';

export const SIDE_ERRANDS = [
  { id: 'net-float', npcId: 'mara', item: 'lost net float', x: 540, y: 1272, coins: 18,
    ask: 'My net float washed up by Harbor Road. Bring it back, Wren?',
    thanks: 'Mara ties the float on. The nets will ride the storm tide!' },
  { id: 'grain-sack', npcId: 'tobin', item: 'split grain sack', x: 540, y: 640, coins: 18,
    ask: 'A grain sack split on Lantern Avenue. Fetch it before the gulls do!',
    thanks: 'Tobin hefts the sack. Bread for the whole Heights tonight.' },
  { id: 'comet-lens', npcId: 'vera', item: 'comet lens', x: 1740, y: 328, coins: 22,
    ask: 'My comet lens was left in Old Town. I need it to read the storm.',
    thanks: 'Vera slots the lens in. Now the storm has nowhere to hide.' },
  { id: 'paper-lantern', npcId: 'lan', item: 'festival paper lantern', x: 1400, y: 1080, coins: 20,
    ask: 'A festival lantern blew east down Harbor Road. Catch it for me?',
    thanks: 'Lan hangs it high. One more light for the market.' },
  { id: 'runner-shoe', npcId: 'pip', item: 'lost running shoe', x: 1740, y: 640, coins: 16,
    ask: 'I lost my fast shoe on Bell Street. A runner is nothing with one shoe!',
    thanks: 'Pip laces up and grins. Race you after the storm, Wren!' },
  { id: 'guild-stamp', npcId: 'guild', item: 'guild stamp pad', x: 540, y: 1080, coins: 22,
    ask: 'The guild stamp pad went missing near Harbor Road. Find it, courier.',
    thanks: 'Bram stamps the ledger twice. Every coin accounted for.' },
  { id: 'bell-ribbon', npcId: 'sister', item: 'bell ribbon', x: 900, y: 640, coins: 20,
    ask: 'The bell ribbon tore loose toward the canal. Bring it home, child.',
    thanks: 'Sister Bell ties it fast. The tower will ring true.' },
  { id: 'gate-crank', npcId: 'gate', item: 'spare gate crank', x: 1740, y: 1272, coins: 24,
    ask: 'A spare gate crank lies on Tidegate Quay. The gate may need it.',
    thanks: 'Odile oils the crank. Let the storm try the gate now.' },
];

export function createErrandState() {
  return { activeId: null, carrying: false, done: new Set() };
}

export function activeErrand(G) {
  return SIDE_ERRANDS.find((e) => e.id === G.errands.activeId) || null;
}

export function errandForNpc(G, npcId) {
  return SIDE_ERRANDS.find((e) => e.npcId === npcId && !G.errands.done.has(e.id)) || null;
}

// Where the teal marker points: the lost item, then back to its owner.
export function errandTargetPoint(G) {
  const e = activeErrand(G);
  if (!e) return null;
  if (!G.errands.carrying) return { x: e.x, y: e.y, label: e.item };
  const npc = G.npcs.find((n) => n.id === e.npcId);
  return npc ? { x: npc.x, y: npc.y, label: npc.name } : null;
}

// Talk handling for one NPC. Returns a dialog {name, line, toast} or null
// when this NPC has no errand business right now.
export function talkErrandAtNpc(G, npc) {
  const e = errandForNpc(G, npc.id);
  if (!e) return null;
  if (G.errands.activeId === e.id && G.errands.carrying) {
    G.errands.done.add(e.id);
    G.errands.activeId = null;
    G.errands.carrying = false;
    G.coins += e.coins;
    return {
      name: npc.name, line: e.thanks,
      toast: `✔ Errand ${G.errands.done.size}/8 done — +${e.coins} coins!`,
    };
  }
  if (G.errands.activeId === e.id) {
    return { name: npc.name, line: `It is still out there — follow the teal marker to my ${e.item}.`, toast: null };
  }
  if (G.errands.activeId) {
    const other = activeErrand(G);
    return { name: npc.name, line: `Finish the ${other.item} first, then come back to me.`, toast: null };
  }
  G.errands.activeId = e.id;
  G.errands.carrying = false;
  return {
    name: npc.name, line: e.ask,
    toast: `✦ Errand started: find the ${e.item} (teal marker)`,
  };
}

// Walking over the lost item picks it up; the marker swings back to town.
export function updateErrandPickup(G) {
  const e = activeErrand(G);
  if (!e || G.errands.carrying) return;
  if (dist(G.player.x, G.player.y, e.x, e.y) < 58) {
    G.errands.carrying = true;
    const npc = G.npcs.find((n) => n.id === e.npcId);
    G.toast = `✦ Picked up the ${e.item} — take it back to ${npc ? npc.name : 'its owner'}!`;
    G.toastUntil = G.time + 4;
    G.audio.chime();
  }
}

// Teal diamond marker over the errand goal, distinct from the gold route.
export function drawErrandMarker(G, ctx, project) {
  const target = errandTargetPoint(G);
  if (!target) return;
  const [x, y] = project(G, target.x, target.y);
  const z = G.cam.zoom;
  if (x < -60 || x > 1340 || y < -80 || y > 800) return;
  const bob = Math.sin(G.time * 4.2) * 7 * z;
  ctx.fillStyle = '#2ee6c8';
  ctx.strokeStyle = 'rgba(6,60,52,0.85)';
  ctx.lineWidth = 2.5 * z;
  ctx.beginPath();
  ctx.moveTo(x, y - 92 * z + bob);
  ctx.lineTo(x + 17 * z, y - 66 * z + bob);
  ctx.lineTo(x, y - 40 * z + bob);
  ctx.lineTo(x - 17 * z, y - 66 * z + bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#063c34';
  ctx.font = `900 ${17 * z}px Verdana, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('?', x, y - 65 * z + bob);
  ctx.font = `800 ${Math.max(12, 14 * z)}px Verdana, sans-serif`;
  const label = G.errands.carrying ? `return: ${target.label}` : target.label;
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(6,60,52,0.85)';
  ctx.beginPath(); ctx.roundRect(x - tw / 2 - 8, y - 128 * z + bob, tw + 16, 24, 8); ctx.fill();
  ctx.fillStyle = '#c8fff4';
  ctx.fillText(label, x, y - 128 * z + bob + 13);
}
