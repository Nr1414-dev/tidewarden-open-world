// Save/load in localStorage: a storm run can pause and resume. Screenshot
// mode never touches the save, so shots stay deterministic.

const SAVE_KEY = 'tidewarden-save-v1';

export function saveGameProgress(G) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      questIndex: G.questIndex,
      coins: G.coins,
      keys: G.keys,
      lit: [...G.lit],
      found: [...G.discovery.found],
      errandsDone: [...G.errands.done],
      errandActive: G.errands.activeId,
      errandCarrying: G.errands.carrying,
      rescuesDone: [...G.rescues.done],
      stormLeft: G.stormLeft,
      x: G.player.x, y: G.player.y,
    }));
  } catch { /* private mode: the run simply does not persist */ }
}

export function loadGameProgress(G) {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const s = JSON.parse(raw);
    G.questIndex = s.questIndex || 0;
    G.coins = s.coins || 0;
    G.keys = s.keys || 0;
    G.lit = new Set(s.lit || []);
    G.discovery.found = new Set(s.found || []);
    G.errands.done = new Set(s.errandsDone || []);
    G.errands.activeId = s.errandActive || null;
    G.errands.carrying = !!s.errandCarrying;
    G.rescues.done = new Set(s.rescuesDone || []);
    if (s.stormLeft > 30) G.stormLeft = s.stormLeft;
    if (s.x) { G.player.x = s.x; G.player.y = s.y; }
    return true;
  } catch {
    return false;
  }
}

export function clearGameProgress() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
}
