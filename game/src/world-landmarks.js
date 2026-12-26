// The 12 landmarks: tall silhouettes that pull the player across the map.
// Each starts dark; delivering its parcel (or visiting) relights it, and a
// lit landmark throws a visible beam/glow over its district.

export const LANDMARKS = [
  { id: 'lighthouse', name: 'Harbor Lighthouse', kind: 'lighthouse', x: 210, y: 1345, district: 'Harbor Steps' },
  { id: 'windmill', name: 'Great Windmill', kind: 'windmill', x: 300, y: 215, district: 'Windmill Heights' },
  { id: 'belltower', name: 'Bell Tower', kind: 'belltower', x: 1960, y: 230, district: 'Bell Tower Old Town' },
  { id: 'tidegate', name: 'Tidegate', kind: 'tidegate', x: 2050, y: 1330, district: 'Tidegate Docks' },
  { id: 'lanternarch', name: 'Lantern Arch', kind: 'arch', x: 1140, y: 640, district: 'Lantern Market' },
  { id: 'clocktower', name: 'Market Clock Tower', kind: 'clock', x: 760, y: 860, district: 'Lantern Market' },
  { id: 'tidewheel', name: 'Tide Wheel', kind: 'wheel', x: 1252, y: 900, district: 'Lantern Market' },
  { id: 'crane', name: 'Harbor Crane', kind: 'crane', x: 880, y: 1330, district: 'Harbor Steps' },
  { id: 'dome', name: 'Guild Dome', kind: 'dome', x: 1520, y: 830, district: 'Lantern Market' },
  { id: 'observatory', name: 'Heights Observatory', kind: 'observatory', x: 820, y: 180, district: 'Windmill Heights' },
  { id: 'statue', name: 'Warden Statue', kind: 'statue', x: 1500, y: 460, district: 'Bell Tower Old Town' },
  { id: 'fountain', name: 'Old Town Fountain', kind: 'fountain', x: 2050, y: 860, district: 'Lantern Market' },
];

export function drawLandmarkWithBeam(G, ctx, project, lm) {
  const z = G.cam.zoom;
  const [x, y] = project(G, lm.x, lm.y);
  if (x < -260 || x > 1540 || y < -320 || y > 900) return;
  const lit = G.lit.has(lm.id);
  const t = G.time;

  // Ground glow + name plate: landmarks are destinations, always labelled.
  if (lit || G.darkness > 0.3) {
    const grad = ctx.createRadialGradient(x, y, 4, x, y, 130 * z);
    grad.addColorStop(0, lit ? 'rgba(255,205,110,0.5)' : 'rgba(255,190,90,0.22)');
    grad.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - 130 * z, y - 130 * z, 260 * z, 260 * z);
  }
  ctx.fillStyle = 'rgba(20,35,30,0.3)';
  ctx.beginPath(); ctx.ellipse(x + 8 * z, y + 4 * z, 52 * z, 15 * z, 0, 0, Math.PI * 2); ctx.fill();

  const tower = (w, h, wall, roof) => {
    ctx.fillStyle = wall;
    ctx.fillRect(x - w / 2 * z, y - h * z, w * z, h * z);
    ctx.fillStyle = 'rgba(90,60,30,0.18)';
    ctx.fillRect(x - w / 2 * z, y - h * z, w * 0.22 * z, h * z);
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.68 * z, y - h * z);
    ctx.lineTo(x, y - (h + w * 0.72) * z);
    ctx.lineTo(x + w * 0.68 * z, y - h * z);
    ctx.closePath(); ctx.fill();
  };
  const lamp = (lx, ly, r) => {
    ctx.fillStyle = lit ? '#ffe9a8' : '#9fb4c0';
    ctx.beginPath(); ctx.arc(lx, ly, r * z, 0, Math.PI * 2); ctx.fill();
    if (lit) {
      ctx.fillStyle = 'rgba(255,220,140,0.35)';
      ctx.beginPath(); ctx.arc(lx, ly, r * 2.6 * z, 0, Math.PI * 2); ctx.fill();
    }
  };

  switch (lm.kind) {
    case 'lighthouse': {
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#e8e2d4' : '#c94f4f';
        const w = (64 - i * 7) * z;
        ctx.fillRect(x - w / 2, y - (i + 1) * 52 * z, w, 52 * z);
      }
      ctx.fillStyle = '#33404f';
      ctx.fillRect(x - 26 * z, y - 292 * z, 52 * z, 34 * z);
      lamp(x, y - 275 * z, 15);
      ctx.fillStyle = '#c94f4f';
      ctx.beginPath(); ctx.moveTo(x - 32 * z, y - 292 * z); ctx.lineTo(x, y - 332 * z); ctx.lineTo(x + 32 * z, y - 292 * z); ctx.closePath(); ctx.fill();
      if (lit) { // sweeping beam
        const a = t * 0.55;
        ctx.fillStyle = 'rgba(255,235,170,0.20)';
        ctx.beginPath();
        ctx.moveTo(x, y - 275 * z);
        ctx.lineTo(x + Math.cos(a) * 520 * z, y - 275 * z + Math.sin(a) * 150 * z - 42 * z);
        ctx.lineTo(x + Math.cos(a) * 520 * z, y - 275 * z + Math.sin(a) * 150 * z + 42 * z);
        ctx.closePath(); ctx.fill();
      }
      break;
    }
    case 'windmill': {
      tower(92, 210, '#f3e2c2', '#b5563c');
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 7 * z; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const a = t * 0.7 + i * Math.PI / 2;
        const ex = x + Math.cos(a) * 118 * z, ey = y - 238 * z + Math.sin(a) * 118 * z;
        ctx.beginPath(); ctx.moveTo(x, y - 238 * z); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.fillStyle = '#fdf6e0';
        ctx.save(); ctx.translate(ex, ey); ctx.rotate(a);
        ctx.fillRect(-8 * z, -34 * z, 34 * z, 44 * z); ctx.restore();
      }
      lamp(x, y - 238 * z, 11);
      break;
    }
    case 'belltower': {
      tower(84, 280, '#e8ddc8', '#4d5a78');
      ctx.fillStyle = '#33404f';
      ctx.beginPath(); ctx.arc(x, y - 252 * z, 26 * z, Math.PI, 0); ctx.fill();
      ctx.fillRect(x - 26 * z, y - 252 * z, 52 * z, 40 * z);
      const swing = Math.sin(t * 1.8) * (lit ? 0.35 : 0.06);
      ctx.save(); ctx.translate(x, y - 248 * z); ctx.rotate(swing);
      ctx.fillStyle = lit ? '#f2c14e' : '#a8894e';
      ctx.beginPath(); ctx.moveTo(-17 * z, 34 * z); ctx.quadraticCurveTo(-14 * z, 2 * z, 0, 0);
      ctx.quadraticCurveTo(14 * z, 2 * z, 17 * z, 34 * z); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#fff7e6';
      ctx.beginPath(); ctx.arc(x, y - 170 * z, 21 * z, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#33404f'; ctx.lineWidth = 3.5 * z;
      ctx.beginPath(); ctx.moveTo(x, y - 170 * z);
      ctx.lineTo(x + Math.cos(G.dayT * Math.PI * 4 - Math.PI / 2) * 14 * z, y - 170 * z + Math.sin(G.dayT * Math.PI * 4 - Math.PI / 2) * 14 * z);
      ctx.stroke();
      lamp(x, y - 330 * z, 9);
      break;
    }
    case 'tidegate': {
      ctx.fillStyle = '#5a6d7a';
      ctx.fillRect(x - 96 * z, y - 190 * z, 40 * z, 190 * z);
      ctx.fillRect(x + 56 * z, y - 190 * z, 40 * z, 190 * z);
      ctx.fillRect(x - 108 * z, y - 232 * z, 216 * z, 48 * z);
      ctx.fillStyle = '#6b4a8e';
      ctx.beginPath(); ctx.moveTo(x - 118 * z, y - 232 * z); ctx.lineTo(x, y - 292 * z); ctx.lineTo(x + 118 * z, y - 232 * z); ctx.closePath(); ctx.fill();
      // Gate doors rise with the tide when lit.
      const open = lit ? (G.tide + 1) / 2 : 0.12;
      ctx.fillStyle = '#3f6d8e';
      ctx.fillRect(x - 56 * z, y - 184 * z, 112 * z, (150 - open * 110) * z);
      ctx.strokeStyle = '#2c4f66'; ctx.lineWidth = 4 * z;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(x + i * 22 * z, y - 184 * z); ctx.lineTo(x + i * 22 * z, y - (34 + open * 110) * z); ctx.stroke();
      }
      lamp(x - 76 * z, y - 206 * z, 10); lamp(x + 76 * z, y - 206 * z, 10);
      break;
    }
    case 'arch': {
      ctx.fillStyle = '#a8433c';
      ctx.fillRect(x - 88 * z, y - 150 * z, 26 * z, 150 * z);
      ctx.fillRect(x + 62 * z, y - 150 * z, 26 * z, 150 * z);
      ctx.beginPath(); ctx.arc(x, y - 150 * z, 88 * z, Math.PI, 0); ctx.lineTo(x + 62 * z, y - 150 * z);
      ctx.arc(x, y - 150 * z, 62 * z, 0, Math.PI, true); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 7; i++) {
        const a = Math.PI - (i / 6) * Math.PI;
        const lx = x + Math.cos(a) * 75 * z, ly = y - 150 * z - Math.sin(a) * 75 * z + 16 * z;
        ctx.fillStyle = ['#ffcf5c', '#ff8a5c', '#ff5c7a'][i % 3];
        ctx.beginPath(); ctx.ellipse(lx, ly, 11 * z, 14 * z, 0, 0, Math.PI * 2); ctx.fill();
        if (lit || G.darkness > 0.25) lamp(lx, ly, 5);
      }
      break;
    }
    case 'clock': {
      tower(66, 230, '#f6dfba', '#c94f4f');
      ctx.fillStyle = '#fff7e6';
      ctx.beginPath(); ctx.arc(x, y - 196 * z, 25 * z, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#33404f'; ctx.lineWidth = 4 * z; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y - 196 * z);
      ctx.lineTo(x + Math.cos(G.dayT * Math.PI * 4 - 1.57) * 16 * z, y - 196 * z + Math.sin(G.dayT * Math.PI * 4 - 1.57) * 16 * z);
      ctx.moveTo(x, y - 196 * z);
      ctx.lineTo(x + Math.cos(G.dayT * Math.PI * 48 - 1.57) * 11 * z, y - 196 * z + Math.sin(G.dayT * Math.PI * 48 - 1.57) * 11 * z);
      ctx.stroke();
      lamp(x, y - 268 * z, 9);
      break;
    }
    case 'wheel': {
      ctx.strokeStyle = '#5d4030'; ctx.lineWidth = 8 * z;
      ctx.beginPath(); ctx.moveTo(x - 40 * z, y); ctx.lineTo(x, y - 110 * z); ctx.lineTo(x + 40 * z, y); ctx.stroke();
      ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 7 * z;
      ctx.beginPath(); ctx.arc(x, y - 110 * z, 82 * z, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = t * (lit ? 0.5 : 0.12) + i * Math.PI / 4;
        ctx.beginPath(); ctx.moveTo(x, y - 110 * z);
        ctx.lineTo(x + Math.cos(a) * 82 * z, y - 110 * z + Math.sin(a) * 82 * z); ctx.stroke();
        ctx.fillStyle = ['#ffcf5c', '#5cb8ff', '#ff8a5c', '#7ae08a'][i % 4];
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * 82 * z, y - 110 * z + Math.sin(a) * 82 * z, 13 * z, 0, Math.PI * 2); ctx.fill();
      }
      lamp(x, y - 110 * z, 12);
      break;
    }
    case 'crane': {
      ctx.strokeStyle = '#c96f2e'; ctx.lineWidth = 11 * z; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 230 * z); ctx.lineTo(x + 150 * z, y - 230 * z); ctx.stroke();
      ctx.lineWidth = 4 * z;
      ctx.beginPath(); ctx.moveTo(x, y - 230 * z); ctx.lineTo(x - 70 * z, y - 150 * z); ctx.stroke();
      const sway = Math.sin(t * 0.9) * 16 * z;
      ctx.beginPath(); ctx.moveTo(x + 128 * z, y - 230 * z); ctx.lineTo(x + 128 * z + sway, y - 120 * z); ctx.stroke();
      ctx.fillStyle = '#3f6d8e';
      ctx.fillRect(x + 96 * z + sway, y - 120 * z, 64 * z, 44 * z);
      lamp(x, y - 242 * z, 9);
      break;
    }
    case 'dome': {
      ctx.fillStyle = '#f6dfba';
      ctx.fillRect(x - 84 * z, y - 104 * z, 168 * z, 104 * z);
      ctx.fillStyle = '#2e8b8b';
      ctx.beginPath(); ctx.arc(x, y - 104 * z, 84 * z, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.beginPath(); ctx.arc(x - 26 * z, y - 128 * z, 34 * z, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f2c14e';
      ctx.fillRect(x - 4 * z, y - 226 * z, 8 * z, 42 * z);
      lamp(x, y - 232 * z, 11);
      for (let i = -2; i <= 2; i++) {
        ctx.fillStyle = G.darkness > 0.22 ? '#ffd98a' : '#2e5a6e';
        ctx.fillRect(x + i * 32 * z - 8 * z, y - 76 * z, 16 * z, 44 * z);
      }
      break;
    }
    case 'observatory': {
      tower(88, 150, '#e8ddc8', '#4d5a78');
      ctx.fillStyle = '#5d6b8a';
      ctx.beginPath(); ctx.arc(x, y - 150 * z, 52 * z, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.translate(x + 10 * z, y - 186 * z); ctx.rotate(-0.6);
      ctx.fillStyle = '#c9a24e'; ctx.fillRect(0, -11 * z, 96 * z, 22 * z);
      ctx.fillStyle = '#33404f'; ctx.fillRect(84 * z, -13 * z, 14 * z, 26 * z);
      ctx.restore();
      lamp(x - 30 * z, y - 196 * z, 9);
      break;
    }
    case 'statue': {
      ctx.fillStyle = '#8d9aa5';
      ctx.fillRect(x - 44 * z, y - 56 * z, 88 * z, 56 * z);
      ctx.fillStyle = '#aab6bf';
      ctx.fillRect(x - 34 * z, y - 74 * z, 68 * z, 20 * z);
      // The first tidewarden, lantern raised over the old town.
      ctx.fillStyle = '#7d8b96';
      ctx.beginPath(); ctx.moveTo(x - 20 * z, y - 74 * z); ctx.lineTo(x - 12 * z, y - 168 * z);
      ctx.lineTo(x + 14 * z, y - 168 * z); ctx.lineTo(x + 22 * z, y - 74 * z); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 1 * z, y - 186 * z, 17 * z, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7d8b96'; ctx.lineWidth = 13 * z; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + 12 * z, y - 156 * z); ctx.lineTo(x + 52 * z, y - 196 * z); ctx.stroke();
      lamp(x + 58 * z, y - 206 * z, 12);
      break;
    }
    case 'fountain': {
      ctx.fillStyle = '#aab6bf';
      ctx.beginPath(); ctx.ellipse(x, y, 86 * z, 30 * z, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3d94c4';
      ctx.beginPath(); ctx.ellipse(x, y - 6 * z, 74 * z, 24 * z, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8d9aa5';
      ctx.fillRect(x - 10 * z, y - 84 * z, 20 * z, 78 * z);
      ctx.beginPath(); ctx.ellipse(x, y - 84 * z, 34 * z, 12 * z, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(160,220,250,0.85)'; ctx.lineWidth = 3.5 * z;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(x, y - 96 * z);
        ctx.quadraticCurveTo(x + i * 26 * z, y - 130 * z, x + i * 34 * z, y - 14 * z);
        ctx.stroke();
      }
      lamp(x, y - 108 * z, 9);
      break;
    }
  }

}

// Name plates in a top pass, only for lit landmarks and ones near Wren —
// far plates used to leak from behind the HUD and bury the street.
export function drawLandmarkLabels(G, ctx, project) {
  const z = G.cam.zoom;
  for (const lm of LANDMARKS) {
    const lit = G.lit.has(lm.id);
    const near = Math.hypot(G.player.x - lm.x, G.player.y - lm.y) < 480;
    if (!lit && !near) continue;
    const [x, y] = project(G, lm.x, lm.y);
    if (x < -160 || x > 1440 || y < -60 || y > 780) continue;
    if (x < 480 && y < 185) continue; // under the task panel
    if (x > 1010 && y < 365) continue; // under minimap / inventory
    if (x < 600 && y > 655) continue; // under the bottom strip
    ctx.font = `700 ${Math.max(13, 17 * z)}px Verdana, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const label = `${lit ? '★ ' : ''}${lm.name}`;
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(10,24,42,0.72)';
    ctx.beginPath(); ctx.roundRect(x - tw / 2 - 9, y + 14 * z, tw + 18, 26, 9); ctx.fill();
    ctx.fillStyle = lit ? '#ffe9a8' : '#eaf3fa';
    ctx.fillText(label, x, y + 14 * z + 14);
  }
}
