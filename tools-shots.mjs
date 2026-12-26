// Local screenshot + play-test driver (not part of the game): drives the
// installed Chromium over CDP, captures the four ?shot= scenes as JPEG and
// runs a scripted playthrough checking state, errors and network requests.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const CHROME = process.env.HOME + '/.cache/ms-playwright/chromium-1148/chrome-linux/chrome';
const PORT = 9333;
const BASE = 'http://127.0.0.1:8917';

const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-sandbox',
  `--remote-debugging-port=${PORT}`, '--window-size=1280,720',
  '--hide-scrollbars', 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function connectCdp() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const targets = await res.json();
      const page = targets.find((t) => t.type === 'page');
      if (page) {
        const ws = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((r) => ws.addEventListener('open', r, { once: true }));
        return ws;
      }
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error('chrome CDP did not start');
}

let msgId = 0;
const pending = new Map();
const events = [];
function send(ws, method, params = {}) {
  const id = ++msgId;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve) => pending.set(id, resolve));
}

async function main() {
  const ws = await connectCdp();
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
    else if (m.method) events.push(m);
  });
  await send(ws, 'Page.enable');
  await send(ws, 'Runtime.enable');
  await send(ws, 'Network.enable');
  await send(ws, 'Emulation.setDeviceMetricsOverride',
    { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });

  const errors = [];
  const requests = [];
  const collect = () => {
    for (const e of events.splice(0)) {
      if (e.method === 'Runtime.exceptionThrown') errors.push(e.params.exceptionDetails.text);
      if (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') {
        errors.push(e.params.args.map((a) => a.value || a.description).join(' '));
      }
      if (e.method === 'Network.requestWillBeSent') requests.push(e.params.request.url);
    }
  };

  const evaluate = async (expr) => {
    const r = await send(ws, 'Runtime.evaluate',
      { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400));
    return r.result.value;
  };
  const navigate = async (url) => {
    await send(ws, 'Page.navigate', { url });
    await sleep(1400);
    collect();
  };
  const key = async (k, code, vk) => {
    await send(ws, 'Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk });
    await sleep(90);
    await send(ws, 'Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk });
    await sleep(120);
  };
  const holdKey = async (k, code, vk, ms) => {
    await send(ws, 'Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk });
    await sleep(ms);
    await send(ws, 'Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk });
    await sleep(150);
  };

  mkdirSync('screenshots', { recursive: true });
  const shots = [
    ['1-cover-harbor-route.jpg', 'cover'],
    ['2-fullscreen-map-atlas.jpg', 'map'],
    ['3-boat-canal-landmark.jpg', 'boat'],
    ['4-night-storm-quest.jpg', 'night'],
  ];
  for (const [name, shot] of shots) {
    await navigate(`${BASE}/?shot=${shot}&seed=1`);
    const state = await evaluate(`(() => { const G = window.__tidewarden;
      return G ? {screen: G.screen, mode: G.player.mode, quest: G.questIndex, lit: G.lit.size} : null; })()`);
    const cap = await send(ws, 'Page.captureScreenshot', { format: 'jpeg', quality: 86 });
    writeFileSync('screenshots/' + name, Buffer.from(cap.data, 'base64'));
    console.log('shot', name, JSON.stringify(state));
  }

  // ---- Scripted playthrough on the real game ----
  await navigate(`${BASE}/`);
  await evaluate('localStorage.clear()');
  await navigate(`${BASE}/`);
  const checks = [];
  const check = (label, ok) => { checks.push([label, !!ok]); console.log(ok ? 'PASS' : 'FAIL', label); };

  check('title screen', await evaluate(`window.__tidewarden.screen === 'title'`));
  await key('Enter', 'Enter', 13);
  check('enter starts play', await evaluate(`window.__tidewarden.screen === 'play'`));
  const x0 = await evaluate('window.__tidewarden.player.x');
  await holdKey('d', 'KeyD', 68, 700);
  check('D moves east', await evaluate('window.__tidewarden.player.x') > x0 + 60);
  // Walk to Mara and deliver parcel 1 (teleport near, then real E press).
  await evaluate(`(() => { const G = window.__tidewarden; const m = G.npcs.find(n=>n.id==='mara');
    G.player.x = m.x + 40; G.player.y = m.y; })()`);
  await sleep(200);
  await key('e', 'KeyE', 69);
  check('delivery 1 completes + lighthouse lit', await evaluate(
    `window.__tidewarden.questIndex === 1 && window.__tidewarden.lit.has('lighthouse')`));
  // Ride the bicycle.
  await evaluate(`(() => { const G = window.__tidewarden;
    G.player.x = G.bike.x + 30; G.player.y = G.bike.y; })()`);
  await sleep(200);
  await key('e', 'KeyE', 69);
  check('mount bicycle', await evaluate(`window.__tidewarden.player.mode === 'bike'`));
  const bx0 = await evaluate('window.__tidewarden.player.x');
  await holdKey('d', 'KeyD', 68, 800);
  check('bicycle is fast', await evaluate('window.__tidewarden.player.x') > bx0 + 180);
  await key('e', 'KeyE', 69);
  check('hop off bicycle', await evaluate(`window.__tidewarden.player.mode === 'foot'`));
  // Sail the boat on the canal.
  await evaluate(`(() => { const G = window.__tidewarden;
    G.player.x = G.boat.x - 60; G.player.y = 1210; G.player.mode = 'foot'; })()`);
  await sleep(200);
  await key('e', 'KeyE', 69);
  check('board boat', await evaluate(`window.__tidewarden.player.mode === 'boat'`));
  const by0 = await evaluate('window.__tidewarden.player.y');
  await holdKey('w', 'KeyW', 87, 900);
  check('boat sails north up canal', await evaluate('window.__tidewarden.player.y') < by0 - 120);
  // Atlas + pause.
  await key('m', 'KeyM', 77);
  check('atlas opens', await evaluate(`window.__tidewarden.screen === 'atlas'`));
  await key('m', 'KeyM', 77);
  check('atlas closes', await evaluate(`window.__tidewarden.screen === 'play'`));
  await key('p', 'KeyP', 80);
  check('pause journal', await evaluate(`window.__tidewarden.screen === 'pause'`));
  await key('Escape', 'Escape', 27);
  check('resume', await evaluate(`window.__tidewarden.screen === 'play'`));
  // Water blocks feet: try walking into the canal.
  await evaluate(`(() => { const G = window.__tidewarden;
    G.player.mode = 'foot'; G.player.x = 1040; G.player.y = 760; G.player.vx = 0; G.player.vy = 0; })()`);
  await holdKey('d', 'KeyD', 68, 900);
  check('canal blocks walking (no bridge here)', await evaluate('window.__tidewarden.player.x < 1090'));
  // Bridge crossing works.
  await evaluate(`(() => { const G = window.__tidewarden;
    G.player.x = 1040; G.player.y = 640; G.player.vx = 0; G.player.vy = 0; })()`);
  await holdKey('d', 'KeyD', 68, 1400);
  check('Lantern Bridge crosses canal', await evaluate('window.__tidewarden.player.x > 1210'));

  // Side errand: Mara asks, Wren fetches the net float, Mara pays.
  check('14 named townsfolk', await evaluate('window.__tidewarden.npcs.length === 14'));
  await evaluate(`(() => { const G = window.__tidewarden; const m = G.npcs.find(n=>n.id==='mara');
    G.player.mode = 'foot'; G.player.x = m.x + 40; G.player.y = m.y; })()`);
  await sleep(200);
  await key('e', 'KeyE', 69);
  check('errand starts at Mara', await evaluate(
    `window.__tidewarden.errands.activeId === 'net-float'`));
  await evaluate(`(() => { const G = window.__tidewarden;
    G.player.x = 540; G.player.y = 1272; })()`);
  await sleep(350);
  check('errand item picked up', await evaluate(
    `window.__tidewarden.errands.carrying === true`));
  await evaluate(`(() => { const G = window.__tidewarden; const m = G.npcs.find(n=>n.id==='mara');
    G.player.x = m.x + 40; G.player.y = m.y; })()`);
  await sleep(200);
  await key('e', 'KeyE', 69);
  check('errand returned + paid', await evaluate(
    `window.__tidewarden.errands.done.has('net-float') && window.__tidewarden.errands.activeId === null`));
  // Tide tram: board on Harbor Road, ride east, hop off.
  await evaluate(`(() => { const G = window.__tidewarden;
    G.tram.x = 600; G.tram.dir = 1; G.tram.pauseT = 0;
    G.player.mode = 'foot'; G.player.x = 600; G.player.y = 1154; })()`);
  await sleep(150);
  await key('e', 'KeyE', 69);
  check('board tide tram', await evaluate(`window.__tidewarden.player.mode === 'tram'`));
  const tx0 = await evaluate('window.__tidewarden.player.x');
  await sleep(900);
  check('tram carries Wren east', await evaluate('window.__tidewarden.player.x') > tx0 + 120);
  await key('e', 'KeyE', 69);
  check('hop off tide tram', await evaluate(`window.__tidewarden.player.mode === 'foot'`));

  // Storm rescue: Old Tam stranded on the pier, E pulls him to safety.
  await evaluate(`(() => { const G = window.__tidewarden;
    G.player.mode = 'foot'; G.player.x = 900; G.player.y = 1330; G.player.vx = 0; G.player.vy = 0; })()`);
  await sleep(200);
  await key('e', 'KeyE', 69);
  check('storm rescue completes + pays', await evaluate(
    `window.__tidewarden.rescues.done.has('pier-fisher')`));
  check('20 quests state: 3 rescue spots', await evaluate(
    `window.__tidewarden.rescueSpots.length === 3`));

  collect();
  const external = requests.filter((u) => !u.startsWith(BASE) && !u.startsWith('data:'));
  check('zero external network requests', external.length === 0);
  check('zero page errors', errors.length === 0);
  if (errors.length) console.log('ERRORS:', errors);
  if (external.length) console.log('EXTERNAL:', external);
  const passed = checks.filter(([, ok]) => ok).length;
  console.log(`PLAYTEST ${passed}/${checks.length} PASS`);
  ws.close();
  chrome.kill();
  process.exit(passed === checks.length ? 0 : 1);
}

main().catch((e) => { console.error(e); chrome.kill(); process.exit(1); });
