// TIDEWARDEN main loop: boots the city, runs the storm clock, moves Wren
// across land and water, and paints the world back-to-front every frame.

import { VIEW_W, VIEW_H, STORM_SECONDS, clamp, dist, projectWorldToScreen } from './config-world-constants.js';
import { drawDistrictGrounds } from './world-map-districts.js';
import { drawRoadsAndBridges, isOnRoad } from './world-roads-and-route.js';
import { drawStreetLifeProps } from './world-street-life-props.js';
import { drawTerrainAndWater, isWaterAt } from './world-terrain-and-water.js';
import { generateCityBuildings, drawOneBuilding } from './world-buildings.js';
import { LANDMARKS, drawLandmarkWithBeam, drawLandmarkLabels } from './world-landmarks.js';
import { createCourierPlayer, drawCourierCharacter } from './character-player.js';
import { TOWNSFOLK, updateTownsfolkRoutines, drawTownsfolkPerson } from './character-npc-townsfolk.js';
import { createCourierBicycle, drawCourierBicycle } from './vehicle-bicycle-and-cart.js';
import { createHarborBoat, drawHarborBoat } from './vehicle-boat-and-tide.js';
import { createTideTram, updateTideTram, tramBoardable, drawTideTram } from './vehicle-tide-tram.js';
import { currentDeliveryQuest, questTargetPoint, completeDeliveryAtNpc } from './quest-delivery-tasks.js';
import { createErrandState, talkErrandAtNpc, updateErrandPickup, drawErrandMarker, errandForNpc } from './quest-side-errands.js';
import { computeEnding } from './progression-ranks-and-endings.js';
import { drawRouteGuidance } from './quest-route-guidance.js';
import { drawMinimapWithRoute } from './map-minimap.js';
import { drawFullscreenAtlas } from './map-fullscreen-atlas.js';
import { drawTaskPanelHud } from './hud-task-panel.js';
import { drawInventoryAndCoinsHud } from './hud-inventory-and-coins.js';
import { dayPhaseAt, darknessAt, drawDayNightTint } from './day-night-cycle.js';
import { weatherAt, drawWeatherOverCity } from './weather-rain-and-fog.js';
import { tideLevelAt, boatSpeedFactor } from './tide-cycle.js';
import { createFollowCamera, updateCameraFollowAndZoom } from './camera-follow-and-zoom.js';
import { createInputState, attachKeyboardMouseInput, readMoveVector, wasPressed } from './input-keyboard-mouse.js';
import { canStandAt, moveWithCollision } from './collision-and-crossing.js';
import { createDiscoveryState, updateDiscoveryPickups, drawDiscoveryMarkers } from './discovery-viewpoints.js';
import { saveGameProgress, loadGameProgress, clearGameProgress } from './save-and-load.js';
import { createProceduralAudio } from './audio-procedural-sound.js';
import { createAmbientLife, updateAmbientLife, drawAmbientLife } from './particles-and-life.js';
import { drawTitleAndHowToPlay } from './title-and-how-to-play.js';
import { drawVictoryStormEnding, drawPauseJournal } from './victory-storm-ending.js';
import { applyScreenshotScene } from './shots-screenshot-scenes.js';
import { createRescueState, RESCUE_SPOTS, nearestRescue, tryRescueAtSpot, drawRescueMarkers } from './storm-rescue-events.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const project = projectWorldToScreen;

function createGameState() {
  const G = {
    screen: 'title',
    time: 20,
    stormTotal: STORM_SECONDS,
    stormLeft: STORM_SECONDS,
    dayT: 0.16, darkness: 0, tide: 0,
    weather: { name: 'Clear', rain: 0, fog: 0 },
    player: createCourierPlayer(),
    bike: createCourierBicycle(),
    boat: createHarborBoat(),
    tram: createTideTram(),
    errands: createErrandState(),
    rescues: createRescueState(),
    rescueSpots: RESCUE_SPOTS,
    cam: createFollowCamera(),
    input: createInputState(),
    audio: createProceduralAudio(),
    buildings: generateCityBuildings(),
    landmarks: LANDMARKS,
    npcs: TOWNSFOLK.map((n, i) => ({ ...n, tx: n.x, ty: n.y, stride: i, facing: 1, moving: false, wanderT: i * 0.7, seed: i * 0.37 + 0.11 })),
    discovery: createDiscoveryState(),
    life: createAmbientLife(),
    questIndex: 0,
    parcel: 'Tide chart',
    coins: 0, keys: 0,
    lit: new Set(),
    questTarget: null,
    waypoint: null,
    prompt: '', toast: '', toastUntil: 0,
    dialog: null, dialogUntil: 0,
    won: false, frozen: false, startRequested: false,
    stepTimer: 0, saveTimer: 0,
  };
  G.questTarget = questTargetPoint(G);
  return G;
}

const G = createGameState();
attachKeyboardMouseInput(G, canvas);

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  applyScreenshotScene(G, shot);
  G.questTarget = questTargetPoint(G);
} else if (loadGameProgress(G)) {
  const q = currentDeliveryQuest(G);
  G.parcel = q ? q.parcel : '—';
  G.cam.x = G.player.x; G.cam.y = G.player.y;
  G.questTarget = questTargetPoint(G);
}

function restartRun() {
  clearGameProgress();
  const fresh = createGameState();
  Object.assign(G, fresh);
  G.screen = 'play';
}

function nearestNpc(maxDist = 86) {
  let best = null, bestD = maxDist;
  for (const npc of G.npcs) {
    const d = dist(G.player.x, G.player.y, npc.x, npc.y);
    if (d < bestD) { bestD = d; best = npc; }
  }
  return best;
}

function interactWithWorld() {
  const p = G.player;
  if (p.mode === 'tram') {
    p.mode = 'foot';
    p.y = G.tram.y + 74; // step down to the Harbor Road pavement
    p.vx = 0; p.vy = 0;
    G.toast = 'Hopped off the tide tram.';
    G.toastUntil = G.time + 2;
    return;
  }
  if (p.mode === 'bike') {
    p.mode = 'foot';
    G.bike.x = p.x; G.bike.y = p.y;
    G.toast = 'Hopped off the bicycle.';
    G.toastUntil = G.time + 2;
    return;
  }
  if (p.mode === 'boat') {
    // Dock at the nearest bank: step ashore where land is close.
    for (const [dx, dy] of [[-90, 0], [90, 0], [0, -70], [0, 70], [-130, 0], [130, 0]]) {
      if (canStandAt(G, p.x + dx, p.y + dy, 'foot')) {
        G.boat.x = p.x; G.boat.y = p.y;
        p.x += dx; p.y += dy; p.mode = 'foot';
        G.toast = 'Docked. The canal keeps your boat safe.';
        G.toastUntil = G.time + 2.6;
        G.audio.splash();
        return;
      }
    }
    G.toast = 'No bank close enough — sail nearer a quay to dock.';
    G.toastUntil = G.time + 2.6;
    return;
  }
  if (tryRescueAtSpot(G)) { saveGameProgress(G); return; }
  const npc = nearestNpc();
  if (npc) {
    const done = completeDeliveryAtNpc(G, npc);
    if (done) {
      G.dialog = { name: npc.name, line: done.done };
      G.dialogUntil = G.time + 5;
      G.toast = `✔ Delivery ${done.id}/9 complete — +${done.coins} coins!`;
      G.toastUntil = G.time + 4;
      G.audio.deliver();
      G.audio.bell();
      G.questTarget = questTargetPoint(G);
      saveGameProgress(G);
      if (!currentDeliveryQuest(G) && G.lit.size >= 12) endRun(true);
    } else {
      // No parcel for them: they may have a side errand instead.
      const errand = talkErrandAtNpc(G, npc);
      if (errand) {
        G.dialog = { name: errand.name, line: errand.line };
        G.dialogUntil = G.time + 5;
        if (errand.toast) { G.toast = errand.toast; G.toastUntil = G.time + 4; }
        G.audio.chime();
        saveGameProgress(G);
      } else {
        G.dialog = { name: npc.name, line: npc.line };
        G.dialogUntil = G.time + 4.5;
        G.audio.chime();
      }
    }
    return;
  }
  if (tramBoardable(G)) {
    p.mode = 'tram';
    p.x = G.tram.x; p.y = G.tram.y - 6;
    G.toast = '🚋 Riding the tide tram! E hops off anywhere on Harbor Road.';
    G.toastUntil = G.time + 3;
    G.audio.bikeBell();
    return;
  }
  if (dist(p.x, p.y, G.bike.x, G.bike.y) < 84) {
    p.mode = 'bike';
    G.toast = '🚲 Riding! Avenues are fastest. Space rings the bell.';
    G.toastUntil = G.time + 3;
    G.audio.bikeBell();
    return;
  }
  if (dist(p.x, p.y, G.boat.x, G.boat.y) < 120) {
    p.x = G.boat.x; p.y = G.boat.y; p.mode = 'boat';
    G.toast = '⛵ Sailing! The tide current changes your speed.';
    G.toastUntil = G.time + 3;
    G.audio.horn();
    return;
  }
}

function endRun(won) {
  G.ending = computeEnding(G); // one of four endings, by city readiness
  G.won = G.ending.won;
  G.screen = 'end';
  if (G.won) G.audio.chime(); else G.audio.thunder();
  clearGameProgress();
}

function updatePlayerMovement(dt) {
  const p = G.player;
  if (p.mode === 'tram') { // the tram carries her; legs rest, stamina refills
    p.stamina = clamp(p.stamina + dt * 15, 0, 100);
    return;
  }
  const move = readMoveVector(G.input);
  const sprinting = (G.input.keys.has('shift')) && p.mode === 'foot' && p.stamina > 2;
  let speed = 215;
  if (p.mode === 'foot') speed = sprinting ? 335 : 215;
  if (p.mode === 'bike') speed = isOnRoad(p.x, p.y) ? 470 : 330;
  if (p.mode === 'boat') speed = 380 * boatSpeedFactor(G.tide, move.dy > 0.2);

  if (sprinting && move.active) p.stamina = clamp(p.stamina - dt * 26, 0, 100);
  else p.stamina = clamp(p.stamina + dt * 15, 0, 100);

  const targetVx = move.dx * speed;
  const targetVy = move.dy * speed * 0.92;
  const accel = p.mode === 'boat' ? 2.2 : 9;
  p.vx += (targetVx - p.vx) * Math.min(1, dt * accel);
  p.vy += (targetVy - p.vy) * Math.min(1, dt * accel);
  if (Math.abs(p.vx) > 14) p.facing = p.vx > 0 ? 1 : -1;

  const moved = moveWithCollision(G, p, p.vx * dt, p.vy * dt, p.mode);
  if (!moved && move.active && p.mode === 'boat') {
    G.toast = 'Shallow bank — the boat needs open water.';
    G.toastUntil = G.time + 1.6;
  }
  const speedNow = Math.hypot(p.vx, p.vy);
  if (speedNow > 16) {
    p.stride += dt * (p.mode === 'bike' ? 9 : 11) * (speedNow / 230);
    G.stepTimer -= dt;
    if (G.stepTimer <= 0) {
      G.stepTimer = p.mode === 'boat' ? 0.55 : 0.34;
      if (p.mode === 'foot') G.audio.step();
      if (p.mode === 'boat') G.audio.splash();
    }
  }
  if (p.mode === 'bike') { G.bike.x = p.x; G.bike.y = p.y; }
  if (p.mode === 'boat') { G.boat.x = p.x; G.boat.y = p.y; }

  if (G.waypoint && dist(p.x, p.y, G.waypoint.x, G.waypoint.y) < 56) {
    G.waypoint = null;
    G.toast = 'Waypoint reached.';
    G.toastUntil = G.time + 2;
  }
}

function updateContextPrompt() {
  const p = G.player;
  if (G.screen !== 'play') { G.prompt = ''; return; }
  if (p.mode === 'tram') { G.prompt = 'E — hop off the tide tram'; return; }
  if (p.mode === 'bike') { G.prompt = 'E — hop off bicycle'; return; }
  if (p.mode === 'boat') { G.prompt = 'E — dock at the nearest bank'; return; }
  const rescue = nearestRescue(G);
  if (rescue) { G.prompt = `E — rescue ${rescue.name} (storm rescue ${G.rescues.done.size + 1}/3)`; return; }
  const npc = nearestNpc();
  if (npc) {
    const q = currentDeliveryQuest(G);
    if (q && q.npcId === npc.id) G.prompt = `E — deliver the ${q.parcel} to ${npc.name}`;
    else if (errandForNpc(G, npc.id)) G.prompt = `E — errand: talk to ${npc.name}`;
    else G.prompt = `E — talk to ${npc.name}`;
    return;
  }
  if (tramBoardable(G)) { G.prompt = 'E — ride the tide tram'; return; }
  if (dist(p.x, p.y, G.bike.x, G.bike.y) < 84) { G.prompt = 'E — ride the courier bicycle'; return; }
  if (dist(p.x, p.y, G.boat.x, G.boat.y) < 120) { G.prompt = 'E — sail Rook’s boat'; return; }
  G.prompt = '';
}

function updateGame(dt) {
  if (G.frozen) {
    // Screenshot scenes: one deterministic frame state, gently breathing.
    G.dayT = dayPhaseAt(G.time);
    G.darkness = darknessAt(G.dayT);
    G.tide = tideLevelAt(G.time);
    G.weather = weatherAt(G.stormLeft, G.stormTotal);
    G.questTarget = questTargetPoint(G);
    return;
  }
  G.time += dt;
  G.dayT = dayPhaseAt(G.time);
  G.darkness = darknessAt(G.dayT);
  G.tide = tideLevelAt(G.time);
  G.weather = weatherAt(G.stormLeft, G.stormTotal);
  updateAmbientLife(G, dt);
  G.audio.updateAmbient(dt, G.stormLeft / G.stormTotal);

  if (G.screen === 'title') {
    // Slow pan over the harbor behind the title card.
    G.cam.x = 700 + Math.sin(G.time * 0.05) * 420;
    G.cam.y = 1000 + Math.cos(G.time * 0.04) * 260;
    G.cam.zoom = 0.72;
    updateTownsfolkRoutines(G, dt);
    updateTideTram(G, dt);
    if (wasPressed(G.input, 'enter') || G.startRequested) {
      G.screen = 'play';
      G.startRequested = false;
      G.cam.zoom = 0.92; G.cam.targetZoom = 0.92;
      G.cam.x = G.player.x; G.cam.y = G.player.y;
      G.toast = 'Follow the golden route — first delivery: Mara at the harbor!';
      G.toastUntil = G.time + 5;
    }
    return;
  }
  if (G.screen === 'end') {
    if (wasPressed(G.input, 'r') || wasPressed(G.input, 'enter')) restartRun();
    return;
  }
  if (wasPressed(G.input, 'm')) {
    G.screen = G.screen === 'atlas' ? 'play' : 'atlas';
    G.audio.chime();
  }
  if (wasPressed(G.input, 'escape') || wasPressed(G.input, 'p')) {
    if (G.screen === 'atlas') G.screen = 'play';
    else G.screen = G.screen === 'pause' ? 'play' : 'pause';
  }
  if (G.screen === 'pause') {
    if (wasPressed(G.input, 'r')) restartRun();
    return;
  }

  // The storm clock only runs while playing (atlas included — no free time).
  G.stormLeft -= dt;
  if (G.stormLeft <= 0) {
    G.stormLeft = 0;
    endRun(G.questIndex >= 9 && G.lit.size >= 12);
    return;
  }
  if (G.screen === 'atlas') return;

  if (wasPressed(G.input, 'e')) interactWithWorld();
  if (wasPressed(G.input, ' ')) {
    if (G.player.mode === 'bike' || G.player.mode === 'tram') G.audio.bikeBell();
    else if (G.player.mode === 'boat') G.audio.horn();
  }
  if (wasPressed(G.input, 'r') && G.input.keys.has('shift')) restartRun();

  updatePlayerMovement(dt);
  updateTideTram(G, dt);
  updateTownsfolkRoutines(G, dt);
  updateDiscoveryPickups(G);
  updateErrandPickup(G);
  G.questTarget = questTargetPoint(G);
  updateCameraFollowAndZoom(G, dt);
  updateContextPrompt();

  G.saveTimer -= dt;
  if (G.saveTimer <= 0) { G.saveTimer = 8; saveGameProgress(G); }
}

function renderWorld() {
  // Sky-colored backdrop beyond the city edge.
  const sky = G.darkness > 0.5 ? '#16283f' : G.darkness > 0.2 ? '#7d94b8' : '#8fc7e8';
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  drawDistrictGrounds(G, ctx, project);
  drawTerrainAndWater(G, ctx, project);
  drawRoadsAndBridges(G, ctx, project);
  drawStreetLifeProps(G, ctx, project);
  drawDiscoveryMarkers(G, ctx, project);

  // Painter's algorithm: everything standing sorts by its ground line.
  // Buildings and landmarks sort by ground line; people and vehicles draw
  // last so the courier is never swallowed by a roofline.
  const drawables = [];
  for (const b of G.buildings) drawables.push({ y: b.y + b.h, draw: () => drawOneBuilding(G, ctx, project, b) });
  for (const lm of LANDMARKS) drawables.push({ y: lm.y, draw: () => drawLandmarkWithBeam(G, ctx, project, lm) });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();
  const actors = [];
  for (const npc of G.npcs) actors.push({ y: npc.y, draw: () => drawTownsfolkPerson(G, ctx, project, npc) });
  actors.push({ y: G.bike.y, draw: () => drawCourierBicycle(G, ctx, project) });
  actors.push({ y: G.boat.y, draw: () => drawHarborBoat(G, ctx, project) });
  actors.push({ y: G.tram.y, draw: () => drawTideTram(G, ctx, project) });
  actors.push({ y: G.player.y + 1, draw: () => drawCourierCharacter(G, ctx, project) });
  actors.sort((a, b) => a.y - b.y);
  for (const d of actors) d.draw();

  drawAmbientLife(G, ctx, project);
  drawDayNightTint(G, ctx);
  drawWeatherOverCity(G, ctx);
}

function renderFrame() {
  renderWorld();
  if (G.screen === 'title') {
    drawTitleAndHowToPlay(G, ctx);
    return;
  }
  drawRouteGuidance(G, ctx, project);
  drawErrandMarker(G, ctx, project);
  drawLandmarkLabels(G, ctx, project);
  drawRescueMarkers(G, ctx, project);
  drawTaskPanelHud(G, ctx);
  drawMinimapWithRoute(G, ctx);
  drawInventoryAndCoinsHud(G, ctx);
  if (G.screen === 'atlas') drawFullscreenAtlas(G, ctx);
  if (G.screen === 'pause') drawPauseJournal(G, ctx);
  if (G.screen === 'end') drawVictoryStormEnding(G, ctx);
}

let lastStamp = performance.now();
function mainLoopFrame(stamp) {
  const dt = clamp((stamp - lastStamp) / 1000, 0, 0.05);
  lastStamp = stamp;
  updateGame(dt);
  renderFrame();
  G.input.pressed.clear();
  requestAnimationFrame(mainLoopFrame);
}
requestAnimationFrame(mainLoopFrame);

// Exposed for automated play-tests and screenshot verification.
window.__tidewarden = G;
