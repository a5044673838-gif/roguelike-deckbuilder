// Deterministic screenshot scenes (?shot=cover|map|combat|reward&seed=7).
// Each scene drives the real run/combat code into a representative state —
// real deck, real hand, real intents, real map — then renders normally.
import { addFloater, gainRelic, logLine, newRun, startCombat } from './combat.js';
import { spawnEnemy } from './enemies.js';

function setHand(state, ids) {
  state.combat.hand = ids.map((id) => ({ id, up: false }));
  state.combat.drawPile = state.deck.slice(0, 7).map((c) => ({ ...c }));
  state.combat.discardPile = [{ id: 'lantern_guard', up: false }, { id: 'coal_shovel', up: false }];
}
export function coverScene(seed) {
  const state = newRun(seed);
  state.relics = ['brass_key', 'lucky_ticket'];
  state.deck.push({ id: 'cinder_jab', up: true }, { id: 'furnace_heart', up: false }, { id: 'steam_vent', up: false });
  state.currentNode = 'c2l1';
  state.visited = ['c0l0', 'c1l1'];
  state.hp = 58; state.gold = 137;
  startCombat(state, 'battle', 2);
  state.combat.enemies = [spawnEnemy('cinder_witch', state.rng, 2), spawnEnemy('rust_hound', state.rng, 2)];
  state.combat.enemies[0].moveIndex = 1; // telegraphs Attack 11
  state.combat.enemies[1].moveIndex = 0; // telegraphs Attack 5x2
  state.combat.enemies[1].burn = 3;
  state.combat.turn = 2;
  state.combat.heroBlock = 8;
  state.combat.strength = 2;
  setHand(state, ['heavy_coupling', 'boiler_plate', 'cinder_jab', 'ticket_punch', 'furnace_heart']);
  state.combat.hand[2].up = true;
  addFloater(state, 'Rust Hound', '🔥 -3', 'burn');
  logLine(state, '⚔️ Cinder Witch will Attack 11 — block, or kill her first?');
  logLine(state, '🃏 Turn 2: 3 Energy, 5 cards in hand.');
  return state;
}
export function mapScene(seed) {
  const state = newRun(seed);
  state.relics = ['brass_key', 'iron_lantern'];
  state.deck.push({ id: 'rivet_storm', up: false }, { id: 'ash_screen', up: true });
  state.currentNode = 'c2l1';
  state.visited = ['c0l0', 'c1l1'];
  state.hp = 54; state.gold = 142;
  state.screen = 'map';
  return state;
}
export function eliteCombatScene(seed) {
  const state = newRun(seed);
  state.relics = ['brass_key', 'thorn_badge', 'spare_battery'];
  state.deck.push({ id: 'ember_rain', up: false }, { id: 'oil_slick', up: false }, { id: 'barricade_car', up: true });
  state.currentNode = 'c5l1';
  state.visited = ['c0l0', 'c1l1', 'c2l1', 'c3l1', 'c4l1'];
  state.hp = 41; state.gold = 86;
  startCombat(state, 'elite', 5);
  state.combat.enemies = [spawnEnemy('boiler_brute', state.rng, 5), spawnEnemy('soot_imp', state.rng, 5)];
  state.combat.enemies[0].moveIndex = 2; // telegraphs Attack 16
  state.combat.enemies[0].hp = 38; state.combat.enemies[0].vulnerable = 2; state.combat.enemies[0].burn = 4;
  state.combat.enemies[1].moveIndex = 2; // telegraphs Buff
  state.combat.turn = 4;
  state.combat.energy = 2;
  state.combat.heroBlock = 5;
  state.combat.thorns = 5;
  setHand(state, ['ember_rain', 'barricade_car', 'signal_flare', 'rivet_storm', 'golden_ticket']);
  state.combat.hand[1].up = true;
  addFloater(state, 'Boiler Brute', '-14', 'damage');
  addFloater(state, 'hero', '🛡️ +5', 'block');
  logLine(state, '👹 ELITE: Boiler Brute will Attack 16 — Barricade Car answers it.');
  logLine(state, '🎯 Brute is Vulnerable: +50% damage taken.');
  return state;
}
export function rewardScene(seed) {
  const state = newRun(seed);
  state.relics = ['brass_key'];
  state.currentNode = 'c3l1';
  state.visited = ['c0l0', 'c1l1', 'c2l1'];
  state.hp = 49; state.gold = 188;
  state.reward = { gold: 45, cards: ['last_train', 'conductor_stance', 'ember_rain'], relic: 'spare_battery', picked: false };
  gainRelic(state, 'spare_battery');
  state.screen = 'reward';
  return state;
}
export function sceneFromQuery(params) {
  const shot = params.get('shot');
  const seed = Number(params.get('seed')) || 7;
  if (shot === 'cover') return coverScene(seed);
  if (shot === 'map') return mapScene(seed);
  if (shot === 'combat') return eliteCombatScene(seed);
  if (shot === 'reward') return rewardScene(seed);
  return null;
}
