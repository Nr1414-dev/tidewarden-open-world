// Day-night cycle: dawn gold, noon clarity, dusk amber, night with lit
// windows and sweeping landmark beams. Time is a system, not a backdrop.

import { DAY_SECONDS, clamp } from './config-world-constants.js';

// dayT: 0 = dawn, 0.25 = noon, 0.5 = dusk, 0.75 = midnight.
export function dayPhaseAt(time) {
  return ((time / DAY_SECONDS) + 0.08) % 1;
}

export function darknessAt(dayT) {
  // Smooth darkness curve peaking at midnight.
  const sun = Math.sin(dayT * Math.PI * 2); // 1 at noon-ish, -1 at midnight
  return clamp(0.45 - sun * 0.62, 0, 0.78);
}

export function clockLabel(dayT) {
  const hours = (6 + dayT * 24) % 24;
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function phaseName(dayT) {
  if (dayT < 0.12) return 'Dawn';
  if (dayT < 0.38) return 'Day';
  if (dayT < 0.56) return 'Dusk';
  if (dayT < 0.88) return 'Night';
  return 'First light';
}

export function drawDayNightTint(G, ctx) {
  const d = G.darkness;
  if (d <= 0.02) {
    // Warm dawn/dusk wash when the sun is low but darkness has not fallen.
    const warm = clamp(1 - Math.abs(Math.sin(G.dayT * Math.PI * 2)) * 2.2, 0, 0.35);
    if (warm > 0.02) {
      ctx.fillStyle = `rgba(255,150,70,${warm * 0.5})`;
      ctx.fillRect(0, 0, 1280, 720);
    }
    return;
  }
  ctx.fillStyle = `rgba(10,18,52,${d * 0.62})`;
  ctx.fillRect(0, 0, 1280, 720);
  // Dusk amber under the blue while the sun sets.
  if (G.dayT > 0.4 && G.dayT < 0.62) {
    ctx.fillStyle = 'rgba(255,120,60,0.13)';
    ctx.fillRect(0, 0, 1280, 720);
  }
}
