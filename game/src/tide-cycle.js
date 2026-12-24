// The tide breathes twice per cycle: high water speeds the boat and floods
// the low causeway; low water opens a muddy shortcut under Harbor Bridge.

import { TIDE_SECONDS, clamp } from './config-world-constants.js';

// Low-tide causeway: a stone shelf across the canal, walkable only at low tide.
export const CAUSEWAY = { x: 1064, y: 1180, w: 152, h: 40, name: 'Low-Tide Causeway' };

export function tideLevelAt(time) {
  // -1 = low tide, +1 = high tide.
  return Math.sin((time / TIDE_SECONDS) * Math.PI * 2);
}

export function causewayOpen(tide) {
  return tide < -0.25;
}

export function boatSpeedFactor(tide, headingSouth) {
  // The current carries boats seaward at ebb, inland at flood.
  const current = -tide * 0.45;
  return clamp(1 + (headingSouth ? current : -current), 0.55, 1.5);
}

export function tideLabel(tide) {
  if (tide > 0.6) return 'High tide — canal fast, causeway drowned';
  if (tide < -0.6) return 'Low tide — causeway open under Harbor Bridge';
  return tide > 0 ? 'Tide rising' : 'Tide falling';
}
