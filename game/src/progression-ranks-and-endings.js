// Warden ranks and the four endings. Deliveries carry the city, errands
// and discoveries carry Wren's name — both feed the rank shown on the HUD
// and which of the four storm endings the run earns.

export const WARDEN_RANKS = [
  { at: 0, title: 'Dock Runner' },
  { at: 3, title: 'Lantern Runner' },
  { at: 6, title: 'Harbor Courier' },
  { at: 9, title: 'Tide Courier' },
  { at: 12, title: 'Storm Courier' },
  { at: 15, title: 'Warden of the Tide' },
  { at: 18, title: 'Tidewarden Prime' },
];

// One point per delivery, errand, rescue and discovery: 9+8+3+6 = 26.
export function wardenPoints(G) {
  return G.questIndex + G.errands.done.size + G.rescues.done.size + G.discovery.found.size;
}

export function wardenRank(G) {
  const pts = wardenPoints(G);
  let rank = WARDEN_RANKS[0];
  for (const r of WARDEN_RANKS) if (pts >= r.at) rank = r;
  return rank.title;
}

// Four endings, best first. The storm always comes; readiness decides.
export function computeEnding(G) {
  const deliveries = G.questIndex;
  const lit = G.lit.size;
  const errands = G.errands.done.size;
  if (deliveries >= 9 && lit >= 12 && (errands >= 6 || G.rescues.done.size >= 2)) {
    return {
      id: 'perfect-dawn', won: true,
      title: '★ ENDING 1/4 — THE PERFECT DAWN ★',
      line: 'Every parcel home, every landmark burning, neighbours helped and rescued. The storm breaks on a city that stands as one.',
    };
  }
  if (deliveries >= 9 && lit >= 12) {
    return {
      id: 'city-stands', won: true,
      title: '★ ENDING 2/4 — THE CITY STANDS LIT ★',
      line: 'Every parcel delivered, every landmark burning. The storm breaks on a ready harbor.',
    };
  }
  if (deliveries >= 5 || lit >= 7) {
    return {
      id: 'half-lit', won: false,
      title: '◐ ENDING 3/4 — THE HALF-LIT HARBOR',
      line: 'Half the city glows against the water. Ships find the lit streets — and remember the dark ones.',
    };
  }
  return {
    id: 'low-streets', won: false,
    title: '⛈ ENDING 4/4 — THE STORM TAKES THE LOW STREETS',
    line: 'The water takes the low streets — but every light you lit guides someone home.',
  };
}
