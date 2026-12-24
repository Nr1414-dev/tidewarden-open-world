// Ambient life: gulls over the harbor, chimney smoke, drifting leaves and
// lantern sparkles — the city breathes even when Wren stands still.

export function createAmbientLife() {
  const gulls = [];
  for (let i = 0; i < 14; i++) {
    gulls.push({ x: (i * 173) % 2400, y: 120 + (i * 97) % 900, phase: i * 1.7, speed: 26 + (i % 5) * 7 });
  }
  const leaves = [];
  for (let i = 0; i < 40; i++) {
    leaves.push({ x: (i * 311) % 2400, y: (i * 197) % 1400, phase: i * 2.3 });
  }
  return { gulls, leaves };
}

export function updateAmbientLife(G, dt) {
  for (const g of G.life.gulls) {
    g.x += g.speed * dt;
    g.y += Math.sin(G.time * 0.9 + g.phase) * 14 * dt;
    if (g.x > 2460) { g.x = -60; g.y = 100 + (g.phase * 131) % 1000; }
  }
  for (const leaf of G.life.leaves) {
    leaf.x += (18 + Math.sin(G.time + leaf.phase) * 12) * dt;
    leaf.y += (10 + Math.cos(G.time * 0.8 + leaf.phase) * 8) * dt;
    if (leaf.x > 2430) leaf.x = -30;
    if (leaf.y > 1430) leaf.y = 30;
  }
}

export function drawAmbientLife(G, ctx, project) {
  const z = G.cam.zoom;
  // Chimney smoke puffs.
  for (const b of G.buildings) {
    if (!b.chimney) continue;
    const [x, y] = project(G, b.x + b.w * 0.78, b.y + b.h);
    if (x < -60 || x > 1340 || y < -220 || y > 780) continue;
    const topY = y - (b.height + 26) * z;
    for (let i = 0; i < 3; i++) {
      const rise = ((G.time * 16 + b.seed * 90 + i * 22) % 66);
      ctx.fillStyle = `rgba(240,244,248,${0.34 - rise / 220})`;
      ctx.beginPath();
      ctx.arc(x + rise * 0.35 * z, topY - rise * z, (6 + rise * 0.22) * z, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Gulls: two flapping arcs.
  ctx.strokeStyle = G.darkness > 0.4 ? 'rgba(200,215,230,0.8)' : 'rgba(50,70,90,0.85)';
  ctx.lineWidth = Math.max(2, 3 * z);
  ctx.lineCap = 'round';
  for (const g of G.life.gulls) {
    const [x, y] = project(G, g.x, g.y);
    if (x < -50 || x > 1330 || y < -50 || y > 770) continue;
    const flap = Math.sin(G.time * 7 + g.phase) * 8 * z;
    const lift = 90 * z + Math.sin(G.time * 0.7 + g.phase) * 16 * z;
    ctx.beginPath();
    ctx.moveTo(x - 17 * z, y - lift + flap);
    ctx.quadraticCurveTo(x - 6 * z, y - lift - 7 * z, x, y - lift);
    ctx.quadraticCurveTo(x + 6 * z, y - lift - 7 * z, x + 17 * z, y - lift + flap);
    ctx.stroke();
  }
  // Drifting leaves / petals.
  for (const leaf of G.life.leaves) {
    const [x, y] = project(G, leaf.x, leaf.y);
    if (x < -30 || x > 1310 || y < -30 || y > 750) continue;
    ctx.fillStyle = leaf.phase % 2 < 1 ? 'rgba(122,190,90,0.85)' : 'rgba(255,190,120,0.9)';
    ctx.save();
    ctx.translate(x, y - 26 * z + Math.sin(G.time * 2.4 + leaf.phase) * 7 * z);
    ctx.rotate(G.time * 1.6 + leaf.phase);
    ctx.beginPath(); ctx.ellipse(0, 0, 7 * z, 3.6 * z, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Lantern sparkles over the market at dusk.
  if (G.darkness > 0.18) {
    for (let i = 0; i < 26; i++) {
      const wx = 240 + (i * 173) % 1950;
      const wy = 700 + (i * 89) % 330;
      const [x, y] = project(G, wx, wy);
      if (x < 0 || x > 1280 || y < 0 || y > 720) continue;
      const tw = 0.5 + Math.sin(G.time * 3 + i * 2.1) * 0.5;
      ctx.fillStyle = `rgba(255,214,130,${0.35 + tw * 0.55})`;
      ctx.beginPath(); ctx.arc(x, y - 60 * z, (2.6 + tw * 2.4) * z, 0, Math.PI * 2); ctx.fill();
    }
  }
}
