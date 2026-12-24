// Seeded randomness: the same city grows on every load, so the atlas map
// always matches the streets the player walks.

export function makeSeededRandom(seed = 20261224) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickFrom(random, list) {
  return list[Math.floor(random() * list.length) % list.length];
}

export function rangeFrom(random, lo, hi) {
  return lo + random() * (hi - lo);
}
