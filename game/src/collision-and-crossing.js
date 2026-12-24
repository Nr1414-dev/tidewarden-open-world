// Collision and crossing rules: feet and wheels stay on land and bridges,
// the boat stays on water, and nobody walks through a house.

import { WORLD_W, WORLD_H } from './config-world-constants.js';
import { isWaterAt } from './world-terrain-and-water.js';
import { LANDMARKS } from './world-landmarks.js';

export function canStandAt(G, x, y, mode) {
  if (x < 26 || y < 26 || x > WORLD_W - 26 || y > WORLD_H - 26) return false;
  const water = isWaterAt(G, x, y, mode === 'boat');
  if (mode === 'boat') {
    if (!water) return false;
  } else if (water) {
    return false;
  }
  if (mode !== 'boat') {
    for (const b of G.buildings) {
      if (x > b.x - 12 && x < b.x + b.w + 12 && y > b.y + b.h - 26 && y < b.y + b.h + 14) return false;
    }
    for (const lm of LANDMARKS) {
      if (lm.kind === 'arch' || lm.kind === 'fountain') continue;
      if (Math.abs(x - lm.x) < 40 && y > lm.y - 26 && y < lm.y + 16) return false;
    }
  }
  return true;
}

// Slide along walls instead of sticking: try full move, then each axis.
export function moveWithCollision(G, actor, dx, dy, mode) {
  if (canStandAt(G, actor.x + dx, actor.y + dy, mode)) {
    actor.x += dx; actor.y += dy; return true;
  }
  if (canStandAt(G, actor.x + dx, actor.y, mode)) { actor.x += dx; return true; }
  if (canStandAt(G, actor.x, actor.y + dy, mode)) { actor.y += dy; return true; }
  return false;
}
