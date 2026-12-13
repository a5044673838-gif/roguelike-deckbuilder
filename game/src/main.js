// Emberline entry point: owns the run state, routes every action (mouse or
// keyboard) into combat/map/room rules, and re-renders after each one.
import { REST_HEAL_FRACTION, SHOP_CARD_PRICE, SHOP_HEAL_PRICE, SHOP_RELIC_PRICE, clamp } from './config.js';
import { rollRewardCards } from './cards.js';
import { endTurn, gainRelic, logLine, newRun, playCard, startCombat } from './combat.js';
import { findNode, reachableFrom } from './map.js';
import { renderGame } from './render.js';
import { bindClicks, bindKeyboard } from './input.js';
import { sceneFromQuery } from './shots.js';
import { seedFromQuery } from './random.js';
import { unownedRelics } from './relics.js';
import { soundFor } from './audio.js';

const params = new URLSearchParams(location.search);
let state = sceneFromQuery(params) || newRun(seedFromQuery(params));
const root = document.getElementById('app');

function draw() {
  root.innerHTML = renderGame(state);
}
function toMap() {
  state.screen = 'map';
  state.message = '';
}
function enterNode(id) {
  if (!reachableFrom(state.map, state.currentNode).includes(id)) return;
  const node = findNode(state.map, id);
  state.currentNode = id;
  state.visited.push(id);
  soundFor('draw');
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(state, node.type, node.col);
  } else if (node.type === 'shop') {
    const relics = unownedRelics(state.relics);
    state.shop = { cards: rollRewardCards(state.rng, 3), relic: relics.length ? relics[0] : null };
    state.screen = 'room';
  } else {
    state.screen = 'room';
  }
}
function finishReward(cardId) {
  if (cardId) {
    state.deck.push({ id: cardId, up: false });
    soundFor('coin');
  }
  state.reward = null;
  toMap();
}
function dispatch(action, data = {}) {
  const index = data.index !== undefined && data.index !== '' ? Number(data.index) : null;
  if (action === 'start-run' || action === 'restart') {
    const seed = action === 'restart' ? state.seed + 1 : state.seed;
    state = newRun(seed);
    toMap();
  } else if (action === 'confirm') {
    if (state.screen === 'title' || state.screen === 'victory' || state.screen === 'defeat') {
      dispatch(state.screen === 'title' ? 'start-run' : 'restart');
      return;
    }
    if (state.screen === 'room') toMap();
    if (state.screen === 'map') {
      const next = reachableFrom(state.map, state.currentNode);
      if (next.length) enterNode(next[Math.floor(next.length / 2)]);
    }
  } else if (action === 'enter-node') enterNode(data.id);
  else if (action === 'play-card' && state.screen === 'combat') playCard(state, index);
  else if (action === 'target' && state.screen === 'combat') state.combat.target = index;
  else if (action === 'end-turn' && state.screen === 'combat') endTurn(state);
  else if ((action === 'target-prev' || action === 'target-next') && state.screen === 'combat') {
    const living = state.combat.enemies.map((e, i) => (e.hp > 0 ? i : -1)).filter((i) => i >= 0);
    const at = living.indexOf(state.combat.target);
    const step = action === 'target-next' ? 1 : -1;
    state.combat.target = living[(at + step + living.length) % living.length];
  } else if (action === 'number') {
    const n = data;
    if (state.screen === 'combat') playCard(state, n - 1);
    else if (state.screen === 'reward' && state.reward.cards[n - 1]) finishReward(state.reward.cards[n - 1]);
    else if (state.screen === 'room') roomNumber(n);
  } else if (action === 'pick-reward') finishReward(state.reward.cards[index]);
  else if (action === 'skip-reward' && state.screen === 'reward') finishReward(null);
  else if (action === 'rest-heal') {
    state.hp = clamp(state.hp + Math.round(state.maxHp * REST_HEAL_FRACTION), 0, state.maxHp);
    soundFor('coin'); toMap();
  } else if (action === 'rest-upgrade') {
    const candidates = state.deck.filter((c) => !c.up);
    if (candidates.length) candidates[Math.floor(state.rng() * candidates.length)].up = true;
    soundFor('win'); toMap();
  } else if (action === 'buy-card') {
    if (state.gold >= SHOP_CARD_PRICE && state.shop.cards[index]) {
      state.gold -= SHOP_CARD_PRICE;
      state.deck.push({ id: state.shop.cards[index], up: false });
      state.shop.cards[index] = null;
      state.shop.cards = state.shop.cards.filter(Boolean);
      soundFor('coin');
    } else state.message = '🪙 Not enough gold.';
  } else if (action === 'buy-relic') {
    if (state.gold >= SHOP_RELIC_PRICE && state.shop.relic) {
      state.gold -= SHOP_RELIC_PRICE;
      gainRelic(state, state.shop.relic);
      state.shop.relic = null;
    } else state.message = '🪙 Not enough gold.';
  } else if (action === 'buy-heal') {
    if (state.gold >= SHOP_HEAL_PRICE) {
      state.gold -= SHOP_HEAL_PRICE;
      state.hp = clamp(state.hp + 15, 0, state.maxHp);
      soundFor('coin');
    } else state.message = '🪙 Not enough gold.';
  } else if (action === 'leave-room') toMap();
  else if (action === 'event-gamble') {
    if (state.rng() < 0.5) { state.gold += 80; state.message = '🎉 +80 gold!'; }
    else { state.hp = Math.max(1, state.hp - 8); state.message = '💥 A trap! −8 HP.'; }
    soundFor('coin'); toMap();
  } else if (action === 'event-lunch') {
    state.hp = clamp(state.hp + 10, 0, state.maxHp);
    toMap();
  }
  draw();
}
function roomNumber(n) {
  const node = findNode(state.map, state.currentNode);
  if (!node) return;
  if (node.type === 'rest') dispatch(n === 1 ? 'rest-heal' : 'rest-upgrade');
  else if (node.type === 'event') dispatch(n === 1 ? 'event-gamble' : 'event-lunch');
  else if (node.type === 'shop') {
    if (n <= 3) dispatch('buy-card', { index: n - 1 });
    else if (n === 4) dispatch('buy-relic');
    else if (n === 5) dispatch('buy-heal');
  }
}
bindClicks(root, dispatch);
bindKeyboard(dispatch);
draw();
logLine(state, '🚂 All aboard the Ashen Express.');
