// Captain Rook's boat: the canal and sea are roads too. Current and tide
// change its speed, and its wake proves the water is really crossed.

export function createHarborBoat() {
  return { x: 1140, y: 1210, angle: -Math.PI / 2, wake: [] };
}

export function drawHarborBoat(G, ctx, project) {
  const boat = G.boat;
  const sailing = G.player.mode === 'boat';
  const bx = sailing ? G.player.x : boat.x;
  const by = sailing ? G.player.y : boat.y;
  const z = G.cam.zoom * 1.18;
  const [x, y] = project(G, bx, by);
  if (x < -160 || x > 1440 || y < -200 || y > 880) return;
  const bob = Math.sin(G.time * 2.1) * 3 * z;
  const f = sailing ? G.player.facing : 1;

  // Wake and hull shadow.
  ctx.fillStyle = 'rgba(10,40,60,0.4)';
  ctx.beginPath(); ctx.ellipse(x, y + 16 * z, 62 * z, 15 * z, 0, 0, Math.PI * 2); ctx.fill();
  if (sailing && Math.hypot(G.player.vx, G.player.vy) > 30) {
    ctx.strokeStyle = 'rgba(220,245,255,0.75)';
    ctx.lineWidth = 3.5 * z;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.ellipse(x - G.player.vx * 0.16 * i * z, y + 12 * z - G.player.vy * 0.1 * i * z,
        (34 + i * 22) * z, (8 + i * 5) * z, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Hull with painted stripe, mast and lantern sail.
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath();
  ctx.moveTo(x - 64 * z * f, y - 6 * z + bob);
  ctx.lineTo(x + 64 * z * f, y - 6 * z + bob);
  ctx.lineTo(x + 44 * z * f, y + 22 * z + bob);
  ctx.lineTo(x - 44 * z * f, y + 22 * z + bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c94f4f';
  ctx.fillRect(x - 64 * z * f, y - 12 * z + bob, 128 * z, 9 * z);
  ctx.fillStyle = '#6d4525';
  ctx.fillRect(x - 4 * z, y - 118 * z + bob, 8 * z, 112 * z); // mast
  ctx.fillStyle = '#fdf6e0';
  ctx.beginPath();
  ctx.moveTo(x + 6 * z * f, y - 114 * z + bob);
  ctx.quadraticCurveTo(x + 58 * z * f, y - 74 * z + bob, x + 8 * z * f, y - 26 * z + bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1f7a8c';
  ctx.beginPath(); ctx.arc(x + 26 * z * f, y - 72 * z + bob, 13 * z, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fdf6e0';
  ctx.font = `900 ${17 * z}px Verdana, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('~', x + 26 * z * f, y - 72 * z + bob);
  // Stern lantern.
  const lx = x - 56 * z * f, ly = y - 40 * z + bob;
  if (G.darkness > 0.15) {
    const grad = ctx.createRadialGradient(lx, ly, 2, lx, ly, 80 * z);
    grad.addColorStop(0, 'rgba(255,214,130,0.55)');
    grad.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(lx - 80 * z, ly - 80 * z, 160 * z, 160 * z);
  }
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(lx - 6 * z, ly - 8 * z, 12 * z, 16 * z);
  ctx.strokeStyle = '#5d4030'; ctx.lineWidth = 3 * z;
  ctx.strokeRect(lx - 6 * z, ly - 8 * z, 12 * z, 16 * z);

  if (sailing) {
    // Wren at the tiller.
    ctx.fillStyle = '#1f7a8c';
    ctx.beginPath();
    ctx.moveTo(x - 30 * z * f, y - 8 * z + bob);
    ctx.lineTo(x - 26 * z * f, y - 52 * z + bob);
    ctx.lineTo(x - 6 * z * f, y - 52 * z + bob);
    ctx.lineTo(x - 4 * z * f, y - 8 * z + bob);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.fillRect(x - 27 * z * f, y - 58 * z + bob, 24 * z, 8 * z);
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath(); ctx.arc(x - 15 * z * f, y - 70 * z + bob, 13 * z, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5d3423';
    ctx.beginPath(); ctx.arc(x - 15 * z * f, y - 77 * z + bob, 13 * z, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  } else {
    ctx.font = `700 ${Math.max(12, 14 * z)}px Verdana, sans-serif`;
    ctx.textAlign = 'center';
    const label = '⛵ Rook’s boat — E to sail the canal';
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(10,24,42,0.72)';
    ctx.beginPath(); ctx.roundRect(x - tw / 2 - 8, y - 152 * z, tw + 16, 24, 8); ctx.fill();
    ctx.fillStyle = '#eaf3fa';
    ctx.fillText(label, x, y - 152 * z + 13);
  }
}
