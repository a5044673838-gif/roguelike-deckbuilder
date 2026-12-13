// Seeded randomness: every run is reproducible from its ?seed= value.
export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function seedFromQuery(params) {
  const raw = Number(params.get('seed'));
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 7;
}
export function shuffled(rng, list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
export function pickOne(rng, list) {
  return list[Math.floor(rng() * list.length)];
}
export function pickMany(rng, list, count) {
  return shuffled(rng, list).slice(0, count);
}
export function intBetween(rng, low, high) {
  return low + Math.floor(rng() * (high - low + 1));
}
