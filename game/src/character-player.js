// The courier: a big, readable character with a parcel satchel, swinging
// arms, a stride cycle and a lantern that matters after dark.

export function createCourierPlayer() {
  return {
    x: 420, y: 1272, vx: 0, vy: 0, facing: 1, stride: 0,
    mode: 'foot', stamina: 100, name: 'Wren the Courier',
  };
}

export function drawCourierCharacter(G, ctx, project) {
  const p = G.player;
  if (p.mode !== 'foot' && p.mode !== 'tram') return; // bike/boat draw her seated
  const z = G.cam.zoom * 1.22; // hero scale: Wren reads at contact-sheet size
  const [x, y] = project(G, p.x, p.y);
  const moving = p.mode === 'foot' && Math.hypot(p.vx, p.vy) > 12;
  const bob = moving ? Math.abs(Math.sin(p.stride)) * 5 * z : Math.sin(G.time * 2) * 1.6 * z;
  const swing = moving ? Math.sin(p.stride) * 15 * z : 0;
  const f = p.facing;

  ctx.fillStyle = 'rgba(20,35,30,0.35)';
  ctx.beginPath(); ctx.ellipse(x, y + 3 * z, 24 * z, 8 * z, 0, 0, Math.PI * 2); ctx.fill();

  // Legs with boots, mid-stride.
  ctx.strokeStyle = '#33455e'; ctx.lineWidth = 11 * z; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 6 * z, y - 34 * z - bob); ctx.lineTo(x - 6 * z + swing, y - 2 * z); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 7 * z, y - 34 * z - bob); ctx.lineTo(x + 7 * z - swing, y - 2 * z); ctx.stroke();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath(); ctx.ellipse(x - 6 * z + swing + 4 * z * f, y - 2 * z, 9 * z, 5 * z, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 7 * z - swing + 4 * z * f, y - 2 * z, 9 * z, 5 * z, 0, 0, Math.PI * 2); ctx.fill();

  // Coat, scarf and the all-important parcel satchel.
  ctx.fillStyle = '#1f7a8c';
  ctx.beginPath();
  ctx.moveTo(x - 17 * z, y - 36 * z - bob);
  ctx.lineTo(x - 14 * z, y - 78 * z - bob);
  ctx.lineTo(x + 14 * z, y - 78 * z - bob);
  ctx.lineTo(x + 17 * z, y - 36 * z - bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(x - 15 * z, y - 84 * z - bob, 30 * z, 10 * z); // scarf
  ctx.fillStyle = '#b5793c';
  ctx.fillRect(x - 26 * z * f - 4 * z, y - 66 * z - bob, 24 * z, 28 * z); // satchel
  ctx.fillStyle = '#f6e3bb';
  ctx.fillRect(x - 26 * z * f - 1 * z, y - 62 * z - bob, 18 * z, 12 * z); // parcel label
  ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 4 * z;
  ctx.beginPath(); ctx.moveTo(x + 12 * z * f, y - 80 * z - bob); ctx.lineTo(x - 16 * z * f, y - 52 * z - bob); ctx.stroke();

  // Arms swing opposite the legs; the front hand carries a lantern at dusk.
  ctx.strokeStyle = '#1f7a8c'; ctx.lineWidth = 10 * z;
  ctx.beginPath(); ctx.moveTo(x - 13 * z, y - 74 * z - bob); ctx.lineTo(x - 18 * z - swing * 0.7, y - 44 * z - bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 13 * z, y - 74 * z - bob); ctx.lineTo(x + 19 * z + swing * 0.7, y - 44 * z - bob); ctx.stroke();
  if (G.darkness > 0.18) {
    const lx = x + 22 * z + swing * 0.7, ly = y - 36 * z - bob;
    const grad = ctx.createRadialGradient(lx, ly, 2, lx, ly, 90 * z);
    grad.addColorStop(0, 'rgba(255,214,130,0.55)');
    grad.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(lx - 90 * z, ly - 90 * z, 180 * z, 180 * z);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(lx - 6 * z, ly - 8 * z, 12 * z, 16 * z);
    ctx.strokeStyle = '#5d4030'; ctx.lineWidth = 3 * z;
    ctx.strokeRect(lx - 6 * z, ly - 8 * z, 12 * z, 16 * z);
  }

  // Head, hair bun and a determined face.
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(x, y - 96 * z - bob, 15 * z, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d3423';
  ctx.beginPath(); ctx.arc(x, y - 104 * z - bob, 15 * z, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(x - 13 * z * f, y - 108 * z - bob, 7 * z, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#26303c';
  ctx.beginPath(); ctx.arc(x + 6 * z * f, y - 96 * z - bob, 2.2 * z, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a35d3c'; ctx.lineWidth = 2.4 * z;
  ctx.beginPath(); ctx.arc(x + 5 * z * f, y - 89 * z - bob, 4.5 * z, 0.15, Math.PI * 0.75); ctx.stroke();

  // Name plate so the hero is unmistakable in every frame.
  ctx.font = `700 ${Math.max(13, 16 * z)}px Verdana, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const label = '▼ WREN — TIDEWARDEN COURIER';
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(10,24,42,0.78)';
  ctx.beginPath(); ctx.roundRect(x - tw / 2 - 9, y - 142 * z - bob, tw + 18, 26, 9); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(label, x, y - 142 * z - bob + 14);
}
