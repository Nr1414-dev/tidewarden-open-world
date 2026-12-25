// The tide tram: a lantern-lit carriage that runs Harbor Road east-west
// across the canal bridge, all day, storm or not. Board it with E when it
// passes, ride free, hop off with E — the fourth way to travel, after
// foot, bicycle and boat. It never stops for long, so time your boarding.

import { dist } from './config-world-constants.js';

export const TRAM_Y = 1080; // Harbor Road centre line
export const TRAM_MIN_X = 260;
export const TRAM_MAX_X = 2140;
export const TRAM_SPEED = 255;

export function createTideTram() {
  return { x: 900, y: TRAM_Y, dir: 1, pauseT: 0, bellT: 0 };
}

// The tram rolls end to end, pausing at each terminus to turn around.
export function updateTideTram(G, dt) {
  const tram = G.tram;
  if (tram.pauseT > 0) {
    tram.pauseT -= dt;
    if (tram.pauseT <= 0) tram.dir *= -1;
  } else {
    tram.x += tram.dir * TRAM_SPEED * dt;
    if (tram.x >= TRAM_MAX_X) { tram.x = TRAM_MAX_X; tram.pauseT = 2.4; }
    if (tram.x <= TRAM_MIN_X) { tram.x = TRAM_MIN_X; tram.pauseT = 2.4; }
  }
  tram.y = TRAM_Y;
  // A rider stands on the deck and goes where the tram goes.
  if (G.player.mode === 'tram') {
    G.player.x = tram.x;
    G.player.y = tram.y - 6;
    G.player.vx = tram.dir * TRAM_SPEED;
    G.player.vy = 0;
    G.player.facing = tram.dir;
    tram.bellT -= dt;
    if (tram.bellT <= 0) { tram.bellT = 3.2; G.audio.bikeBell(); }
  }
}

export function tramBoardable(G) {
  return G.player.mode === 'foot' && dist(G.player.x, G.player.y, G.tram.x, G.tram.y) < 118;
}

export function drawTideTram(G, ctx, project) {
  const tram = G.tram;
  const z = G.cam.zoom * 1.12;
  const [x, y] = project(G, tram.x, tram.y);
  if (x < -260 || x > 1540 || y < -220 || y > 920) return;
  const dir = tram.dir;

  // Rails under the wheels, drawn as part of the carriage shadow pass.
  ctx.strokeStyle = 'rgba(40,48,58,0.55)';
  ctx.lineWidth = 4 * z;
  ctx.beginPath(); ctx.moveTo(x - 150 * z, y + 8 * z); ctx.lineTo(x + 150 * z, y + 8 * z); ctx.stroke();

  ctx.fillStyle = 'rgba(20,35,30,0.34)';
  ctx.beginPath(); ctx.ellipse(x, y + 6 * z, 104 * z, 15 * z, 0, 0, Math.PI * 2); ctx.fill();

  // Wheels with spokes that turn as it rolls.
  for (const wx of [-72, -30, 30, 72]) {
    ctx.fillStyle = '#2c3542';
    ctx.beginPath(); ctx.arc(x + wx * z, y - 4 * z, 17 * z, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c8b280'; ctx.lineWidth = 3 * z;
    const a = tram.x / 17;
    ctx.beginPath();
    ctx.moveTo(x + wx * z - Math.cos(a) * 13 * z, y - 4 * z - Math.sin(a) * 13 * z);
    ctx.lineTo(x + wx * z + Math.cos(a) * 13 * z, y - 4 * z + Math.sin(a) * 13 * z);
    ctx.stroke();
  }

  // Carriage body: teal panels, cream trim, open windows with passengers.
  ctx.fillStyle = '#177e7a';
  ctx.beginPath(); ctx.roundRect(x - 98 * z, y - 96 * z, 196 * z, 78 * z, 12 * z); ctx.fill();
  ctx.fillStyle = '#0f5f5c';
  ctx.beginPath(); ctx.roundRect(x - 98 * z, y - 40 * z, 196 * z, 22 * z, 10 * z); ctx.fill();
  ctx.fillStyle = '#f3e2c2';
  ctx.beginPath(); ctx.roundRect(x - 104 * z, y - 112 * z, 208 * z, 20 * z, 10 * z); ctx.fill();
  ctx.fillStyle = '#b5563c';
  ctx.beginPath(); ctx.roundRect(x - 88 * z, y - 128 * z, 176 * z, 18 * z, 9 * z); ctx.fill();

  const coats = ['#c94f4f', '#e0a83c', '#4d5a78', '#7fae56'];
  for (let i = 0; i < 4; i++) {
    const wx = x + (-72 + i * 48) * z;
    ctx.fillStyle = '#ffe9b8';
    ctx.beginPath(); ctx.roundRect(wx - 17 * z, y - 90 * z, 34 * z, 42 * z, 7 * z); ctx.fill();
    ctx.fillStyle = coats[i];
    ctx.beginPath(); ctx.arc(wx, y - 58 * z, 11 * z, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath(); ctx.arc(wx, y - 72 * z, 9 * z, 0, Math.PI * 2); ctx.fill();
  }

  // Headlamp at the leading end + name board everyone can read.
  const lampX = x + dir * 104 * z;
  const glow = ctx.createRadialGradient(lampX, y - 70 * z, 4, lampX, y - 70 * z, 54 * z);
  glow.addColorStop(0, 'rgba(255,224,140,0.85)');
  glow.addColorStop(1, 'rgba(255,224,140,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(lampX, y - 70 * z, 54 * z, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd23c';
  ctx.beginPath(); ctx.arc(lampX, y - 70 * z, 9 * z, 0, Math.PI * 2); ctx.fill();

  ctx.font = `900 ${Math.max(13, 16 * z)}px Verdana, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const label = '🚋 TIDE TRAM — E to ride';
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(10,24,42,0.78)';
  ctx.beginPath(); ctx.roundRect(x - tw / 2 - 9, y - 162 * z, tw + 18, 26, 9); ctx.fill();
  ctx.fillStyle = '#c8fff4';
  ctx.fillText(label, x, y - 162 * z + 14);
}
