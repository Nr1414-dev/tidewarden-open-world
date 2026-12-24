// Route guidance: a dashed golden route across the real streets, a bouncing
// destination beacon, and an edge arrow when the goal is off-screen.

import { dist, VIEW_W, VIEW_H } from './config-world-constants.js';

export function drawRouteGuidance(G, ctx, project) {
  const target = G.waypoint || G.questTarget;
  if (!target) return;
  const p = G.player;
  const [px, py] = project(G, p.x, p.y);
  const [tx, ty] = project(G, target.x, target.y);
  const z = G.cam.zoom;

  // Dashed route with a gentle curve so it reads as a journey, not a ruler.
  const mx = (px + tx) / 2, my = Math.min(py, ty) - 70;
  ctx.strokeStyle = 'rgba(255,210,60,0.95)';
  ctx.lineWidth = 5;
  ctx.setLineDash([16, 12]);
  ctx.lineDashOffset = -G.time * 46;
  ctx.beginPath();
  ctx.moveTo(px, py - 10);
  ctx.quadraticCurveTo(mx, my, tx, ty - 16);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(120,72,10,0.55)';
  ctx.lineWidth = 9;
  ctx.globalCompositeOperation = 'destination-over';
  ctx.beginPath();
  ctx.moveTo(px, py - 10);
  ctx.quadraticCurveTo(mx, my, tx, ty - 16);
  ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';

  // Destination beacon: pulsing ring + bouncing pin + distance.
  const onScreen = tx > 30 && tx < VIEW_W - 30 && ty > 30 && ty < VIEW_H - 30;
  const d = Math.round(dist(p.x, p.y, target.x, target.y) / 4);
  if (onScreen) {
    const pulse = 1 + Math.sin(G.time * 4) * 0.18;
    ctx.strokeStyle = '#ffd23c';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(tx, ty + 4, 34 * z * pulse, 13 * z * pulse, 0, 0, Math.PI * 2); ctx.stroke();
    const bounce = Math.abs(Math.sin(G.time * 3.4)) * 14;
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath();
    ctx.moveTo(tx, ty - 34 - bounce);
    ctx.lineTo(tx - 15, ty - 62 - bounce);
    ctx.lineTo(tx + 15, ty - 62 - bounce);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(tx, ty - 68 - bounce, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a4a08';
    ctx.font = '900 16px Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', tx, ty - 67 - bounce);
  } else {
    // Edge arrow pointing the way, with the distance beside it.
    const cx = VIEW_W / 2, cy = VIEW_H / 2;
    const a = Math.atan2(ty - cy, tx - cx);
    const ex = Math.max(56, Math.min(VIEW_W - 56, cx + Math.cos(a) * 560));
    const ey = Math.max(96, Math.min(VIEW_H - 70, cy + Math.sin(a) * 290));
    ctx.save();
    ctx.translate(ex, ey); ctx.rotate(a);
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath();
    ctx.moveTo(30, 0); ctx.lineTo(-16, -17); ctx.lineTo(-6, 0); ctx.lineTo(-16, 17);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.font = '800 19px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,24,42,0.8)';
    const label = `${target.label || 'Waypoint'} · ${d} m`;
    const tw = ctx.measureText(label).width;
    ctx.beginPath(); ctx.roundRect(ex - tw / 2 - 10, ey + 24, tw + 20, 28, 9); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(label, ex, ey + 39);
  }
}
