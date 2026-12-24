// The delivery chain: 9 parcels that tour every district and relight the
// landmarks, plus 6 discoveries for couriers who leave the route.

import { LANDMARKS } from './world-landmarks.js';
import { TOWNSFOLK } from './character-npc-townsfolk.js';

export const DELIVERY_QUESTS = [
  { id: 1, title: 'Deliver the tide chart to Mara', parcel: 'Tide chart', npcId: 'mara', landmark: 'lighthouse', coins: 12,
    done: 'Mara pins the chart up. The Harbor Lighthouse blazes to life!' },
  { id: 2, title: 'Carry the grain key to Tobin', parcel: 'Grain key', npcId: 'tobin', landmark: 'windmill', coins: 14,
    done: 'Tobin unlocks the sails. The Great Windmill turns again!' },
  { id: 3, title: 'Bring star maps to Vera', parcel: 'Star maps', npcId: 'vera', landmark: 'observatory', coins: 14,
    done: 'Vera charts the storm. The Observatory lamp burns bright!' },
  { id: 4, title: 'Deliver lantern oil to Lan', parcel: 'Lantern oil', npcId: 'lan', landmark: 'lanternarch', coins: 16,
    done: 'Lan fills every lantern. The Lantern Arch glows over the bridge!' },
  { id: 5, title: 'Take the clock spring to Pip', parcel: 'Clock spring', npcId: 'pip', landmark: 'clocktower', coins: 16,
    done: 'Pip winds the spring. The Market Clock Tower ticks true!' },
  { id: 6, title: 'Ferry the guild seal to Bram', parcel: 'Guild seal', npcId: 'guild', landmark: 'dome', coins: 18,
    done: 'Bram stamps the ledger. The Guild Dome shines teal and gold!' },
  { id: 7, title: 'Carry the bell rope to Sister Bell', parcel: 'Bell rope', npcId: 'sister', landmark: 'belltower', coins: 20,
    done: 'Sister Bell pulls. The Bell Tower rings across Old Town!' },
  { id: 8, title: 'Bring the tide key to Odile', parcel: 'Tide key', npcId: 'gate', landmark: 'tidegate', coins: 24,
    done: 'Odile turns the key. The Tidegate answers the tide!' },
  { id: 9, title: 'Final parcel: the storm lantern to Rook', parcel: 'Storm lantern', npcId: 'captain', landmark: 'crane', coins: 30,
    done: 'Rook hoists the storm lantern. The harbor is ready!' },
];

export const DISCOVERY_TASKS = [
  { id: 'view-heights', title: 'Viewpoint: Windmill Heights', x: 540, y: 120 },
  { id: 'view-oldtown', title: 'Viewpoint: Bell Tower Old Town', x: 2100, y: 150 },
  { id: 'view-docks', title: 'Viewpoint: Tidegate Docks', x: 1500, y: 1360 },
  { id: 'cat', title: 'Find Biscuit the cat for Old Fen', x: 2130, y: 800 },
  { id: 'wheel', title: 'Relight the Tide Wheel', landmark: 'tidewheel' },
  { id: 'fountain', title: 'Relight the Old Town Fountain', landmark: 'fountain' },
];

export function currentDeliveryQuest(G) {
  return DELIVERY_QUESTS[G.questIndex] || null;
}

export function questTargetPoint(G) {
  const q = currentDeliveryQuest(G);
  if (!q) return null;
  const npc = G.npcs.find((n) => n.id === q.npcId);
  return npc ? { x: npc.x, y: npc.y, npcId: npc.id, label: npc.name } : null;
}

export function completeDeliveryAtNpc(G, npc) {
  const q = currentDeliveryQuest(G);
  if (!q || q.npcId !== npc.id) return null;
  G.questIndex++;
  G.coins += q.coins;
  G.lit.add(q.landmark);
  G.parcel = currentDeliveryQuest(G) ? currentDeliveryQuest(G).parcel : '—';
  return q;
}

export function landmarkById(id) {
  return LANDMARKS.find((l) => l.id === id);
}

export function npcById(id) {
  return TOWNSFOLK.find((n) => n.id === id);
}
