// Emberline tuning constants: one place for every number the run balances on.
export const GAME_TITLE = 'EMBERLINE';
export const GAME_SUBTITLE = 'The Ashen Express';
export const HERO_NAME = 'Wren, Lantern Conductor';
export const HERO_MAX_HP = 72;
export const STARTING_GOLD = 99;
export const ENERGY_PER_TURN = 3;
export const HAND_SIZE = 5;
export const MAP_COLUMNS = 8;
export const MAP_LANES = 3;
export const REST_HEAL_FRACTION = 0.3;
export const SHOP_CARD_PRICE = 55;
export const SHOP_RELIC_PRICE = 130;
export const SHOP_HEAL_PRICE = 45;
export const BOSS_NAME = 'The Furnace Warden';
export const NODE_LABELS = {
  battle: 'Battle', elite: 'Elite', rest: 'Rest Car', shop: 'Shop Car',
  event: 'Mystery Car', boss: 'FINAL BOSS', start: 'Platform',
};
export const NODE_ICONS = {
  battle: '⚔️', elite: '👹', rest: '🛏️', shop: '🛒', event: '❓', boss: '🔥', start: '🚉',
};
export function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}
export function percent(part, whole) {
  return whole <= 0 ? 0 : Math.round((part / whole) * 100);
}
