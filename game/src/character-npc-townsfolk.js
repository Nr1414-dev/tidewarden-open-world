// Fourteen named townsfolk with daily routines and one-line stories. They
// give the deliveries and errands a face and make every district lived in.

export const TOWNSFOLK = [
  { id: 'mara', name: 'Mara the Fisher', x: 300, y: 1290, home: [300, 1290], coat: '#c94f4f', skin: '#c98a5e', hair: '#2e2a26',
    line: 'Storm tide is coming, Wren. Light the harbor first!' },
  { id: 'tobin', name: 'Tobin the Miller', x: 380, y: 330, home: [380, 330], coat: '#7fae56', skin: '#f2c49b', hair: '#8a6a48',
    line: 'My windmill sails turn for whoever brings the grain key.' },
  { id: 'sister', name: 'Sister Bell', x: 1880, y: 360, home: [1880, 360], coat: '#4d5a78', skin: '#e8b48c', hair: '#d8d3c8',
    line: 'Ring the bell tower true and the old town will follow.' },
  { id: 'lan', name: 'Lan the Lanternmaker', x: 960, y: 900, home: [960, 900], coat: '#d96a4a', skin: '#f2c49b', hair: '#26303c',
    line: 'Every lantern you light buys the market one more hour.' },
  { id: 'captain', name: 'Captain Rook', x: 1010, y: 1280, home: [1010, 1280], coat: '#3f6d8e', skin: '#a8703f', hair: '#26303c',
    line: 'Take my boat when the canal runs high, courier.' },
  { id: 'gate', name: 'Gatekeeper Odile', x: 1960, y: 1260, home: [1960, 1260], coat: '#6b4a8e', skin: '#f2c49b', hair: '#5d3423',
    line: 'The Tidegate only obeys a warden with all nine parcels done.' },
  { id: 'pip', name: 'Pip the Runner', x: 700, y: 700, home: [700, 700], coat: '#e0a83c', skin: '#c98a5e', hair: '#2e2a26',
    line: 'Race you to the clock tower! …Okay, after the storm.' },
  { id: 'vera', name: 'Vera the Astronomer', x: 900, y: 300, home: [900, 300], coat: '#2e8b8b', skin: '#e8b48c', hair: '#d8d3c8',
    line: 'The observatory saw the storm three days out. Hurry.' },
  { id: 'guild', name: 'Guildmaster Bram', x: 1440, y: 940, home: [1440, 940], coat: '#8a5a2e', skin: '#f2c49b', hair: '#8a6a48',
    line: 'The guild dome pays coin for every landmark relit.' },
  { id: 'catlady', name: 'Old Fen', x: 1980, y: 940, home: [1980, 940], coat: '#5d8a6d', skin: '#e8b48c', hair: '#d8d3c8',
    line: 'My cat Biscuit slipped out near the fountain again…' },
  { id: 'sella', name: 'Sella the Netmender', x: 700, y: 1320, home: [700, 1320], coat: '#2e8b8b', skin: '#a8703f', hair: '#2e2a26',
    line: 'Mended nets, mended sails — the harbor holds together by thread.' },
  { id: 'juno', name: 'Juno the Kite Seller', x: 1560, y: 760, home: [1560, 760], coat: '#d94f8e', skin: '#f2c49b', hair: '#5d3423',
    line: 'Kites fly best right before a storm. Business is booming!' },
  { id: 'tomas', name: 'Tomas the Tram Conductor', x: 840, y: 1180, home: [840, 1180], coat: '#177e7a', skin: '#c98a5e', hair: '#26303c',
    line: 'The tide tram runs Harbor Road all day. Hop on with E, courier!' },
  { id: 'aiko', name: 'Aiko the Tide Reader', x: 1560, y: 380, home: [1560, 380], coat: '#8e4a6b', skin: '#f2c49b', hair: '#26303c',
    line: 'I read the tide like a letter. This one says: hurry, Wren.' },
];

export function updateTownsfolkRoutines(G, dt) {
  for (const npc of G.npcs) {
    npc.wanderT -= dt;
    if (npc.wanderT <= 0) {
      npc.wanderT = 2.5 + (npc.seed * 7 % 3);
      const a = (G.time * 0.37 + npc.seed * 19) % (Math.PI * 2);
      npc.tx = npc.home[0] + Math.cos(a) * 70;
      npc.ty = npc.home[1] + Math.sin(a) * 44;
    }
    const dx = npc.tx - npc.x, dy = npc.ty - npc.y;
    const d = Math.hypot(dx, dy);
    if (d > 6) {
      const sp = 34 * dt;
      npc.x += (dx / d) * Math.min(sp, d);
      npc.y += (dy / d) * Math.min(sp, d);
      npc.stride += dt * 7;
      npc.facing = dx >= 0 ? 1 : -1;
      npc.moving = true;
    } else npc.moving = false;
  }
}

export function drawTownsfolkPerson(G, ctx, project, npc) {
  const z = G.cam.zoom * 1.18;
  const [x, y] = project(G, npc.x, npc.y);
  if (x < -70 || x > 1350 || y < -140 || y > 800) return;
  const bob = npc.moving ? Math.abs(Math.sin(npc.stride)) * 4 * z : Math.sin(G.time * 1.8 + npc.seed * 9) * 1.4 * z;
  const swing = npc.moving ? Math.sin(npc.stride) * 11 * z : 0;

  ctx.fillStyle = 'rgba(20,35,30,0.32)';
  ctx.beginPath(); ctx.ellipse(x, y + 3 * z, 20 * z, 7 * z, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3c4654'; ctx.lineWidth = 9 * z; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 5 * z, y - 30 * z - bob); ctx.lineTo(x - 5 * z + swing, y - 2 * z); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6 * z, y - 30 * z - bob); ctx.lineTo(x + 6 * z - swing, y - 2 * z); ctx.stroke();
  ctx.fillStyle = npc.coat;
  ctx.beginPath();
  ctx.moveTo(x - 15 * z, y - 32 * z - bob);
  ctx.lineTo(x - 12 * z, y - 70 * z - bob);
  ctx.lineTo(x + 12 * z, y - 70 * z - bob);
  ctx.lineTo(x + 15 * z, y - 32 * z - bob);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = npc.coat; ctx.lineWidth = 8.5 * z;
  ctx.beginPath(); ctx.moveTo(x - 11 * z, y - 66 * z - bob); ctx.lineTo(x - 16 * z - swing * 0.6, y - 40 * z - bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 11 * z, y - 66 * z - bob); ctx.lineTo(x + 16 * z + swing * 0.6, y - 40 * z - bob); ctx.stroke();
  ctx.fillStyle = npc.skin;
  ctx.beginPath(); ctx.arc(x, y - 84 * z - bob, 13 * z, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = npc.hair;
  ctx.beginPath(); ctx.arc(x, y - 91 * z - bob, 13 * z, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillStyle = '#26303c';
  ctx.beginPath(); ctx.arc(x + 5 * z * npc.facing, y - 84 * z - bob, 2 * z, 0, Math.PI * 2); ctx.fill();

  // Quest givers wear a bouncing marker. Name plates only for the target
  // and neighbours near Wren — far labels used to bury the whole street.
  const isTarget = G.questTarget && G.questTarget.npcId === npc.id;
  const nearPlayer = Math.hypot(G.player.x - npc.x, G.player.y - npc.y) < 320;
  if (!isTarget && !nearPlayer) return;
  ctx.font = `700 ${Math.max(12, 14.5 * z)}px Verdana, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tw = ctx.measureText(npc.name).width;
  ctx.fillStyle = isTarget ? 'rgba(120,72,10,0.88)' : 'rgba(10,24,42,0.66)';
  ctx.beginPath(); ctx.roundRect(x - tw / 2 - 8, y - 122 * z - bob, tw + 16, 23, 8); ctx.fill();
  ctx.fillStyle = isTarget ? '#ffe9a8' : '#eaf3fa';
  ctx.fillText(npc.name, x, y - 122 * z - bob + 12.5);
  if (isTarget) {
    const bounce = Math.sin(G.time * 5) * 6 * z;
    ctx.fillStyle = '#ffd23c';
    ctx.font = `900 ${30 * z}px Verdana, sans-serif`;
    ctx.fillText('!', x, y - 142 * z - bob + bounce);
  }
}
