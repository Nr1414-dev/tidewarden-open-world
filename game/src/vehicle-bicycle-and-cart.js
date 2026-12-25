// The courier bicycle: twice walking speed on avenues, a bell that scatters
// pigeons, and a headlamp that cuts the night streets.

export function createCourierBicycle() {
  return { x: 492, y: 1272, angle: 0, wheel: 0, parked: true };
}

export function drawCourierBicycle(G, ctx, project) {
  const bike = G.bike;
  const riding = G.player.mode === 'bike';
  const bx = riding ? G.player.x : bike.x;
  const by = riding ? G.player.y : bike.y;
  const z = G.cam.zoom * 1.18;
  const [x, y] = project(G, bx, by);
  if (x < -120 || x > 1400 || y < -160 || y > 840) return;
  const f = riding ? G.player.facing : 1;
  const spin = riding ? G.player.stride * 2.4 : 0;

  ctx.fillStyle = 'rgba(20,35,30,0.35)';
  ctx.beginPath(); ctx.ellipse(x, y + 4 * z, 46 * z, 10 * z, 0, 0, Math.PI * 2); ctx.fill();

  // Headlamp cone at dusk and night.
  if (riding && G.darkness > 0.15) {
    ctx.fillStyle = 'rgba(255,232,160,0.20)';
    ctx.beginPath();
    ctx.moveTo(x + 40 * z * f, y - 44 * z);
    ctx.lineTo(x + 240 * z * f, y - 6 * z);
    ctx.lineTo(x + 240 * z * f, y + 44 * z);
    ctx.closePath(); ctx.fill();
  }

  // Wheels with spokes that visibly spin.
  for (const wx of [-34, 36]) {
    ctx.strokeStyle = '#26303c'; ctx.lineWidth = 5 * z;
    ctx.beginPath(); ctx.arc(x + wx * z * f, y - 20 * z, 20 * z, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#9fb4c0'; ctx.lineWidth = 2.4 * z;
    for (let s = 0; s < 3; s++) {
      const a = spin + s * Math.PI / 3;
      ctx.beginPath();
      ctx.moveTo(x + wx * z * f - Math.cos(a) * 18 * z, y - 20 * z - Math.sin(a) * 18 * z);
      ctx.lineTo(x + wx * z * f + Math.cos(a) * 18 * z, y - 20 * z + Math.sin(a) * 18 * z);
      ctx.stroke();
    }
  }
  // Frame, saddle, handlebar, delivery crate.
  ctx.strokeStyle = '#c94f4f'; ctx.lineWidth = 6 * z; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 34 * z * f, y - 20 * z); ctx.lineTo(x - 4 * z * f, y - 48 * z);
  ctx.lineTo(x + 30 * z * f, y - 52 * z); ctx.lineTo(x + 36 * z * f, y - 20 * z);
  ctx.moveTo(x - 4 * z * f, y - 48 * z); ctx.lineTo(x + 2 * z * f, y - 22 * z);
  ctx.lineTo(x + 30 * z * f, y - 52 * z);
  ctx.stroke();
  ctx.fillStyle = '#5d4030';
  ctx.fillRect(x - 16 * z * f - 10 * z, y - 58 * z, 22 * z, 7 * z); // saddle
  ctx.strokeStyle = '#33404f'; ctx.lineWidth = 5 * z;
  ctx.beginPath(); ctx.moveTo(x + 30 * z * f, y - 52 * z); ctx.lineTo(x + 36 * z * f, y - 68 * z); ctx.stroke();
  ctx.fillStyle = '#b5793c';
  ctx.fillRect(x - 58 * z * f - 2 * z, y - 62 * z, 30 * z, 26 * z); // parcel crate
  ctx.fillStyle = '#f6e3bb';
  ctx.fillRect(x - 54 * z * f - 2 * z, y - 58 * z, 22 * z, 10 * z);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(x + 42 * z * f, y - 52 * z, 6 * z, 0, Math.PI * 2); ctx.fill(); // lamp

  if (riding) {
    // Wren seated, legs pedalling, scarf streaming.
    const pedal = Math.sin(G.player.stride * 2.4) * 13 * z;
    ctx.strokeStyle = '#33455e'; ctx.lineWidth = 10 * z;
    ctx.beginPath(); ctx.moveTo(x - 6 * z * f, y - 62 * z); ctx.lineTo(x + 2 * z * f + pedal, y - 26 * z); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 6 * z * f, y - 62 * z); ctx.lineTo(x + 2 * z * f - pedal, y - 26 * z); ctx.stroke();
    ctx.fillStyle = '#1f7a8c';
    ctx.beginPath();
    ctx.moveTo(x - 18 * z * f, y - 60 * z); ctx.lineTo(x - 12 * z * f, y - 102 * z);
    ctx.lineTo(x + 14 * z * f, y - 100 * z); ctx.lineTo(x + 10 * z * f, y - 62 * z);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1f7a8c'; ctx.lineWidth = 9 * z;
    ctx.beginPath(); ctx.moveTo(x + 10 * z * f, y - 96 * z); ctx.lineTo(x + 34 * z * f, y - 68 * z); ctx.stroke();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.moveTo(x - 12 * z * f, y - 104 * z);
    ctx.quadraticCurveTo(x - 44 * z * f, y - 100 * z + Math.sin(G.time * 9) * 5 * z, x - 58 * z * f, y - 92 * z);
    ctx.lineTo(x - 12 * z * f, y - 94 * z);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath(); ctx.arc(x + 2 * z * f, y - 118 * z, 14 * z, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5d3423';
    ctx.beginPath(); ctx.arc(x + 2 * z * f, y - 126 * z, 14 * z, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 11 * z * f, y - 130 * z, 6.5 * z, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.font = `700 ${Math.max(12, 14 * z)}px Verdana, sans-serif`;
    ctx.textAlign = 'center';
    const label = '🚲 Courier bicycle — E to ride';
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(10,24,42,0.72)';
    ctx.beginPath(); ctx.roundRect(x - tw / 2 - 8, y - 104 * z, tw + 16, 24, 8); ctx.fill();
    ctx.fillStyle = '#eaf3fa';
    ctx.fillText(label, x, y - 104 * z + 13);
  }
}
