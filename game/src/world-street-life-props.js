// Street life: trees, lantern posts, market stalls, crates, barrels and
// festival bunting lining every avenue — the open world feels lived-in at
// street level, not like an empty diagram, and every district reads apart.

const TREES = [];
for (let x = 120; x < 2380; x += 170) {
  TREES.push([x + ((x * 7) % 60), 586], [x + 80, 1030], [x + 40, 1226]);
}
for (let y = 120; y < 1400; y += 190) {
  TREES.push([486, y + ((y * 3) % 50)], [594, y + 90], [1686, y + 40], [1794, y + 120]);
}
const LAMPS = [];
for (let x = 90; x < 2400; x += 150) {
  LAMPS.push([x, 606], [x + 75, 1114], [x + 30, 1298]);
}
for (let y = 90; y < 1420; y += 170) {
  LAMPS.push([512, y], [568, y + 85], [1712, y + 40], [1768, y + 120]);
}
// Market stalls with striped canopies crowd Lantern Avenue and the quay.
const STALLS = [
  [300, 700, '#c94f4f'], [470, 716, '#2a9d8f'], [660, 700, '#e0a83c'],
  [830, 720, '#7d5aa0'], [1330, 706, '#c94f4f'], [1520, 722, '#2a9d8f'],
  [1880, 704, '#e0a83c'], [2100, 720, '#3f6d8e'], [360, 1180, '#3f6d8e'],
  [1500, 1186, '#c94f4f'], [1980, 1180, '#2a9d8f'], [700, 430, '#e0a83c'],
  [1980, 430, '#c94f4f'],
];
const CRATES = [
  [250, 1260], [920, 1266], [1400, 1256], [2050, 1264], [620, 760],
  [1600, 766], [420, 470], [1850, 470], [1050, 1150], [1250, 1160],
];
const BUNTING = [
  [200, 640, 500, 640], [620, 640, 920, 640], [1300, 640, 1600, 640],
  [1820, 640, 2120, 640], [500, 1080, 800, 1080], [1500, 1080, 1800, 1080],
];
const FLAG_COLORS = ['#ff6b5c', '#ffd23c', '#2a9d8f', '#4c9cdb', '#ff8fab'];

export function drawStreetLifeProps(G, ctx, project) {
  const z = G.cam.zoom;
  const onScreen = (x, y, m = 140) => x > -m && x < 1280 + m && y > -m && y < 720 + m;

  // Festival bunting strung across the avenues.
  for (const [ax, ay, bx, by] of BUNTING) {
    const [x0, y0] = project(G, ax, ay);
    const [x1, y1] = project(G, bx, by);
    if (!onScreen((x0 + x1) / 2, (y0 + y1) / 2, 320)) continue;
    const top0 = y0 - 96 * z, top1 = y1 - 96 * z;
    ctx.strokeStyle = 'rgba(40,40,50,0.75)';
    ctx.lineWidth = Math.max(1.5, 2.4 * z);
    ctx.beginPath();
    ctx.moveTo(x0, top0);
    ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(top0, top1) + 34 * z, x1, top1);
    ctx.stroke();
    for (let i = 1; i < 12; i++) {
      const t = i / 12;
      const fx = x0 + (x1 - x0) * t;
      const fy = (1 - t) * (1 - t) * top0 + 2 * (1 - t) * t * (Math.max(top0, top1) + 34 * z) + t * t * top1;
      ctx.fillStyle = FLAG_COLORS[i % FLAG_COLORS.length];
      ctx.beginPath();
      ctx.moveTo(fx - 9 * z, fy);
      ctx.lineTo(fx + 9 * z, fy);
      ctx.lineTo(fx, fy + 20 * z);
      ctx.closePath(); ctx.fill();
    }
  }

  // Trees: trunk, layered canopy, long ground shadow.
  for (const [wx, wy] of TREES) {
    if (wx > 1050 && wx < 1230) continue; // keep the canal clear
    const [x, y] = project(G, wx, wy);
    if (!onScreen(x, y)) continue;
    ctx.fillStyle = 'rgba(20,45,30,0.30)';
    ctx.beginPath();
    ctx.ellipse(x + 16 * z, y + 4 * z, 34 * z, 10 * z, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6d4a2f';
    ctx.fillRect(x - 4 * z, y - 34 * z, 8 * z, 34 * z);
    const sway = Math.sin(G.time * 1.3 + wx * 0.05) * 2.4 * z;
    for (const [dx, dy, r, c] of [
      [0, -62, 30, '#3e7d44'], [-20, -48, 22, '#4c9455'], [20, -50, 23, '#35703d'],
      [0, -82, 21, '#57a862'],
    ]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x + dx * z + sway, y + dy * z, r * z, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,214,120,0.85)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(x + ((wx + i * 37) % 41 - 20) * z + sway, y - (52 + (i * 13) % 30) * z, 3 * z, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Market stalls: counter, goods, striped canopy on poles.
  for (const [wx, wy, hue] of STALLS) {
    const [x, y] = project(G, wx, wy);
    if (!onScreen(x, y)) continue;
    ctx.fillStyle = 'rgba(20,35,30,0.28)';
    ctx.beginPath();
    ctx.ellipse(x + 8 * z, y + 4 * z, 52 * z, 12 * z, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6a48';
    ctx.fillRect(x - 44 * z, y - 30 * z, 88 * z, 30 * z);
    ctx.fillStyle = '#a37f56';
    ctx.fillRect(x - 44 * z, y - 30 * z, 88 * z, 8 * z);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = FLAG_COLORS[(i + wx) % FLAG_COLORS.length];
      ctx.beginPath();
      ctx.arc(x - 34 * z + i * 14 * z, y - 36 * z, 7 * z, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#5d4030';
    ctx.lineWidth = Math.max(2, 4 * z);
    for (const px of [-42, 42]) {
      ctx.beginPath(); ctx.moveTo(x + px * z, y); ctx.lineTo(x + px * z, y - 74 * z); ctx.stroke();
    }
    for (let s = 0; s < 6; s++) {
      ctx.fillStyle = s % 2 ? '#fff6e6' : hue;
      ctx.beginPath();
      ctx.moveTo(x - 54 * z + s * 18 * z, y - 62 * z);
      ctx.lineTo(x - 36 * z + s * 18 * z, y - 62 * z);
      ctx.lineTo(x - 30 * z + s * 18 * z, y - 84 * z);
      ctx.lineTo(x - 48 * z + s * 18 * z, y - 84 * z);
      ctx.closePath(); ctx.fill();
    }
  }

  // Crates and barrels stacked on the quays.
  for (const [wx, wy] of CRATES) {
    const [x, y] = project(G, wx, wy);
    if (!onScreen(x, y)) continue;
    ctx.fillStyle = '#b5793c';
    ctx.fillRect(x - 20 * z, y - 26 * z, 26 * z, 26 * z);
    ctx.fillRect(x + 4 * z, y - 20 * z, 22 * z, 20 * z);
    ctx.fillRect(x - 10 * z, y - 46 * z, 22 * z, 20 * z);
    ctx.strokeStyle = '#8a5a2e';
    ctx.lineWidth = Math.max(1.5, 2.4 * z);
    ctx.strokeRect(x - 20 * z, y - 26 * z, 26 * z, 26 * z);
    ctx.strokeRect(x - 10 * z, y - 46 * z, 22 * z, 20 * z);
    ctx.fillStyle = '#7d5a38';
    ctx.beginPath();
    ctx.ellipse(x + 38 * z, y - 14 * z, 12 * z, 15 * z, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5d4030';
    ctx.beginPath();
    ctx.ellipse(x + 38 * z, y - 22 * z, 12 * z, 5 * z, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Lantern posts: slim poles, warm globes that bloom after dark.
  for (const [wx, wy] of LAMPS) {
    if (wx > 1050 && wx < 1230) continue;
    const [x, y] = project(G, wx, wy);
    if (!onScreen(x, y)) continue;
    if (G.darkness > 0.15) {
      const grad = ctx.createRadialGradient(x, y - 58 * z, 2, x, y - 58 * z, 62 * z);
      grad.addColorStop(0, 'rgba(255,205,110,0.50)');
      grad.addColorStop(1, 'rgba(255,205,110,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - 62 * z, y - 120 * z, 124 * z, 124 * z);
    }
    ctx.strokeStyle = '#33404e';
    ctx.lineWidth = Math.max(2, 4.4 * z);
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 54 * z); ctx.stroke();
    ctx.fillStyle = G.darkness > 0.15 ? '#ffd98a' : '#fff3cf';
    ctx.beginPath(); ctx.arc(x, y - 60 * z, 8.5 * z, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#33404e';
    ctx.lineWidth = Math.max(1.5, 2.2 * z);
    ctx.beginPath(); ctx.arc(x, y - 60 * z, 8.5 * z, 0, Math.PI * 2); ctx.stroke();
  }
}
