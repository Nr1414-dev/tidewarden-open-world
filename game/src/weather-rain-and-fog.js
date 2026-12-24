// Weather that escalates with the storm timer: clear skies, drizzle, fog
// banks on the canal, then driving rain as the storm tide closes in.

import { clamp } from './config-world-constants.js';

export function weatherAt(stormLeft, stormTotal) {
  const frac = stormLeft / stormTotal;
  if (frac > 0.72) return { name: 'Clear', rain: 0, fog: 0 };
  if (frac > 0.5) return { name: 'Drizzle', rain: 0.35, fog: 0.15 };
  if (frac > 0.28) return { name: 'Fog + rain', rain: 0.6, fog: 0.55 };
  return { name: 'Storm rain', rain: 1, fog: 0.35 };
}

export function drawWeatherOverCity(G, ctx) {
  const { rain, fog } = G.weather;
  if (fog > 0) {
    for (let i = 0; i < 5; i++) {
      const fx = ((i * 340 + G.time * 14) % 1600) - 160;
      const fy = 90 + i * 130 + Math.sin(G.time * 0.3 + i * 2) * 24;
      const grad = ctx.createRadialGradient(fx, fy, 10, fx, fy, 300);
      grad.addColorStop(0, `rgba(225,235,242,${0.34 * fog})`);
      grad.addColorStop(1, 'rgba(225,235,242,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(fx - 300, fy - 300, 600, 600);
    }
  }
  if (rain > 0) {
    const drops = Math.floor(240 * rain);
    ctx.strokeStyle = `rgba(190,220,245,${0.35 + rain * 0.3})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < drops; i++) {
      // Deterministic streaks from index + time — no per-frame allocation.
      const seed = i * 7919;
      const x = ((seed % 1400) + G.time * 260) % 1400 - 60;
      const y = ((seed * 31) % 760 + G.time * 620) % 760 - 20;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 7, y + 22);
    }
    ctx.stroke();
    // Puddle ripples where rain lands.
    ctx.strokeStyle = 'rgba(200,230,250,0.5)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < Math.floor(26 * rain); i++) {
      const seed = i * 104729;
      const x = (seed % 1280);
      const y = ((seed >> 3) % 720);
      const r = 3 + ((G.time * 26 + i * 7) % 12);
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.4, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  const gloom = clamp(rain * 0.16 + fog * 0.1, 0, 0.26);
  if (gloom > 0) {
    ctx.fillStyle = `rgba(40,55,80,${gloom})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
}
