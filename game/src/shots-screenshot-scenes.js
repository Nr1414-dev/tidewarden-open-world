// Deterministic screenshot scenes (?shot=cover|map|boat|night): fixed time,
// place, quest state and camera, so every render shows the real game at its
// most readable — character, route, landmark, task, vehicle and map.

export function applyScreenshotScene(G, shot) {
  G.screen = 'play';
  G.frozen = true;
  if (shot === 'cover') {
    // Bright noon in Harbor Steps: Wren beside her bicycle, golden route to
    // Mara, lighthouse on the horizon, task panel + minimap + storm timer.
    G.time = 62; G.stormLeft = 9 * 60 + 41;
    G.questIndex = 3; G.parcel = 'Lantern oil'; G.coins = 48; G.keys = 2;
    G.lit = new Set(['lighthouse', 'windmill', 'observatory']);
    G.errands.done = new Set(['grain-sack', 'bell-ribbon']);
    G.errands.activeId = 'net-float'; G.errands.carrying = false;
    G.rescues.done = new Set(['windmill-kid']);
    G.player.x = 620; G.player.y = 1078; G.player.mode = 'foot'; G.player.facing = 1;
    G.bike.x = 706; G.bike.y = 1088;
    G.boat.x = 1140; G.boat.y = 1210;
    G.tram.x = 300; G.tram.dir = 1;
    G.cam.x = 725; G.cam.y = 1052; G.cam.zoom = 1.08; G.cam.targetZoom = 1.08;
    G.waypoint = null;
  } else if (shot === 'map') {
    // The fullscreen atlas mid-run: districts, landmarks, route, legend.
    G.time = 150; G.stormLeft = 7 * 60 + 5;
    G.questIndex = 3; G.parcel = 'Lantern oil'; G.coins = 64; G.keys = 2;
    G.lit = new Set(['lighthouse', 'windmill', 'observatory', 'clocktower']);
    G.errands.done = new Set(['grain-sack', 'bell-ribbon']);
    G.errands.activeId = 'net-float'; G.errands.carrying = false;
    G.rescues.done = new Set(['windmill-kid']);
    G.tram.x = 1500; G.tram.dir = -1;
    G.discovery.found = new Set(['view-heights']);
    G.player.x = 620; G.player.y = 1010; G.player.mode = 'bike'; G.player.facing = 1;
    G.bike.x = 620; G.bike.y = 1010;
    G.boat.x = 1140; G.boat.y = 900;
    G.cam.x = 620; G.cam.y = 1010; G.cam.zoom = 0.9; G.cam.targetZoom = 0.9;
    G.screen = 'atlas';
    G.waypoint = null;
  } else if (shot === 'boat') {
    // Dusk on the canal in Lantern Market: sailing past lanterns toward the
    // Tide Wheel, bell tower beyond, delivery panel up.
    G.time = 104; G.stormLeft = 5 * 60 + 32;
    G.questIndex = 5; G.parcel = 'Guild seal'; G.coins = 92; G.keys = 3;
    G.lit = new Set(['lighthouse', 'windmill', 'observatory', 'lanternarch', 'clocktower']);
    G.player.x = 1140; G.player.y = 880; G.player.mode = 'boat'; G.player.facing = 1;
    G.player.vx = 60; G.player.vy = -40;
    G.errands.done = new Set(['grain-sack', 'bell-ribbon', 'net-float']);
    G.rescues.done = new Set(['windmill-kid', 'pier-fisher']);
    G.errands.activeId = 'paper-lantern'; G.errands.carrying = false;
    G.boat.x = 1140; G.boat.y = 880;
    G.bike.x = 1010; G.bike.y = 1080;
    G.tram.x = 880; G.tram.dir = 1;
    G.cam.x = 1130; G.cam.y = 850; G.cam.zoom = 1.04; G.cam.targetZoom = 1.04;
    G.waypoint = null;
  } else if (shot === 'night') {
    // Storm rain at night in Tidegate Docks: bicycle headlamp, lit windows,
    // the Tidegate ahead, timer nearly out.
    G.time = 172; G.stormLeft = 96;
    G.questIndex = 7; G.parcel = 'Tide key'; G.coins = 141; G.keys = 4;
    G.lit = new Set(['lighthouse', 'windmill', 'observatory', 'lanternarch', 'clocktower', 'dome', 'belltower', 'tidewheel']);
    G.player.x = 1720; G.player.y = 1272; G.player.mode = 'bike'; G.player.facing = 1;
    G.player.vx = 180; G.player.vy = 0; G.player.stride = 2.2;
    G.errands.done = new Set(['grain-sack', 'bell-ribbon', 'net-float', 'paper-lantern', 'runner-shoe']);
    G.rescues.done = new Set(['windmill-kid', 'pier-fisher']);
    G.errands.activeId = 'gate-crank'; G.errands.carrying = true;
    G.bike.x = 1720; G.bike.y = 1272;
    G.boat.x = 1140; G.boat.y = 1330;
    G.tram.x = 2050; G.tram.dir = -1;
    G.cam.x = 1880; G.cam.y = 1246; G.cam.zoom = 0.94; G.cam.targetZoom = 0.94;
    G.waypoint = null;
  }
  return G;
}
