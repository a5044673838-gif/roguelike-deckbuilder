// Run state and combat rules: draw, discard, reshuffle, energy, intents,
// statuses (Burn, Weak, Vulnerable, Strength, Thorns) and rewards.
import { ENERGY_PER_TURN, HAND_SIZE, HERO_MAX_HP, STARTING_GOLD, clamp } from './config.js';
import { CARDS, STARTER_DECK, cardDef, rollRewardCards, upgradedValue } from './cards.js';
import { BATTLE_GROUPS, ELITE_GROUPS, advanceMove, currentMove, spawnEnemy } from './enemies.js';
import { generateRouteMap } from './map.js';
import { makeRng, pickOne, shuffled } from './random.js';
import { hasRelic, unownedRelics } from './relics.js';
import { soundFor } from './audio.js';

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng, screen: 'title',
    hp: HERO_MAX_HP, maxHp: HERO_MAX_HP, gold: STARTING_GOLD,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], map: generateRouteMap(rng), currentNode: null, visited: [],
    combat: null, reward: null, message: '', log: [], floaters: [],
    battlesWon: 0, cardsPlayed: 0,
  };
}
export function logLine(state, text) {
  state.log = [text, ...state.log].slice(0, 5);
}
export function addFloater(state, target, text, kind) {
  state.floaters = [...state.floaters.slice(-7), { target, text, kind, id: Math.random() }];
}
export function startCombat(state, nodeType, column) {
  const group = nodeType === 'boss' ? ['furnace_warden']
    : nodeType === 'elite' ? pickOne(state.rng, ELITE_GROUPS)
    : pickOne(state.rng, BATTLE_GROUPS);
  const enemies = group.map((id) => spawnEnemy(id, state.rng, column));
  if (hasRelic(state, 'conductor_whistle')) enemies.forEach((e) => { e.weak += 1; });
  state.combat = {
    nodeType, column, enemies, turn: 1, energy: ENERGY_PER_TURN, maxEnergy: ENERGY_PER_TURN,
    drawPile: shuffled(state.rng, state.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [], target: 0,
    heroBlock: hasRelic(state, 'brass_key') ? 6 : 0,
    strength: 0, thorns: hasRelic(state, 'thorn_badge') ? 2 : 0,
    blockPerTurn: 0, heroWeak: 0, over: false,
  };
  if (hasRelic(state, 'spare_battery')) state.combat.energy += 1;
  drawCards(state, HAND_SIZE + (hasRelic(state, 'iron_lantern') ? 1 : 0));
  state.screen = 'combat';
  state.floaters = [];
  logLine(state, nodeType === 'boss' ? '🔥 The Furnace Warden blocks the last car!'
    : nodeType === 'elite' ? '👹 An elite guardian! Win a relic.' : '⚔️ Battle! Read the intents, then play cards.');
}
export function drawCards(state, count) {
  const combat = state.combat;
  for (let i = 0; i < count; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = shuffled(state.rng, combat.discardPile);
      combat.discardPile = [];
      logLine(state, '♻️ Discard shuffled back into the deck.');
    }
    combat.hand.push(combat.drawPile.pop());
  }
}
export function livingEnemies(state) {
  return state.combat.enemies.filter((e) => e.hp > 0);
}
export function selectedEnemy(state) {
  const combat = state.combat;
  if (!combat.enemies[combat.target] || combat.enemies[combat.target].hp <= 0) {
    combat.target = combat.enemies.findIndex((e) => e.hp > 0);
  }
  return combat.enemies[combat.target] || null;
}
function dealDamageToEnemy(state, enemy, raw) {
  let amount = raw + state.combat.strength;
  if (state.combat.heroWeak > 0) amount = Math.floor(amount * 0.75);
  if (enemy.vulnerable > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  enemy.hp = Math.max(0, enemy.hp - (amount - blocked));
  addFloater(state, enemy.name, `-${amount - blocked}`, 'damage');
  logLine(state, `💥 ${enemy.name} takes ${amount - blocked}${blocked ? ` (${blocked} blocked)` : ''}.`);
  if (enemy.hp <= 0) logLine(state, `☠️ ${enemy.name} is defeated!`);
}
export function playCard(state, handIndex) {
  const combat = state.combat;
  if (!combat || combat.over) return false;
  const instance = combat.hand[handIndex];
  if (!instance) return false;
  const def = cardDef(instance);
  if (def.cost > combat.energy) { state.message = '⚡ Not enough Energy!'; return false; }
  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  state.cardsPlayed++;
  state.message = '';
  const targets = def.all ? livingEnemies(state) : [selectedEnemy(state)].filter(Boolean);
  if (def.damage) {
    const hits = def.hits || 1;
    for (const enemy of targets) for (let h = 0; h < hits; h++) {
      if (enemy.hp > 0) dealDamageToEnemy(state, enemy, upgradedValue(def.damage, instance));
    }
    soundFor('hit');
  }
  for (const enemy of targets) {
    if (def.poison) { enemy.burn += upgradedValue(def.poison, instance); addFloater(state, enemy.name, `🔥 Burn ${enemy.burn}`, 'burn'); }
    if (def.weak) enemy.weak += def.weak;
    if (def.vulnerable) enemy.vulnerable += def.vulnerable;
  }
  if (def.block) { combat.heroBlock += upgradedValue(def.block, instance); addFloater(state, 'hero', `🛡️ +${upgradedValue(def.block, instance)}`, 'block'); soundFor('block'); }
  if (def.strength) combat.strength += upgradedValue(def.strength, instance);
  if (def.thorns) combat.thorns += upgradedValue(def.thorns, instance);
  if (def.blockPerTurn) combat.blockPerTurn += def.blockPerTurn;
  if (def.heal) { state.hp = clamp(state.hp + upgradedValue(def.heal, instance), 0, state.maxHp); addFloater(state, 'hero', `💚 +${def.heal}`, 'heal'); }
  if (def.energy) combat.energy += def.energy;
  if (def.draw) { drawCards(state, def.draw); soundFor('draw'); }
  logLine(state, `🃏 Played ${def.name}${instance.up ? '+' : ''}.`);
  (def.exhaust || def.type === 'power' ? combat.exhaustPile : combat.discardPile).push(instance);
  if (!livingEnemies(state).length) winCombat(state);
  return true;
}
function hurtHero(state, raw, sourceName) {
  const combat = state.combat;
  const blocked = Math.min(combat.heroBlock, raw);
  combat.heroBlock -= blocked;
  const taken = raw - blocked;
  state.hp = Math.max(0, state.hp - taken);
  addFloater(state, 'hero', taken ? `-${taken}` : '🛡️ Blocked!', taken ? 'hurt' : 'block');
  logLine(state, taken ? `🩸 ${sourceName} hits you for ${taken}.` : `🛡️ You block ${sourceName} completely.`);
  if (state.hp <= 0) { combat.over = true; state.screen = 'defeat'; soundFor('lose'); }
  return taken;
}
export function endTurn(state) {
  const combat = state.combat;
  if (!combat || combat.over) return;
  soundFor('turn');
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  for (const enemy of livingEnemies(state)) {
    if (enemy.burn > 0) {
      enemy.hp = Math.max(0, enemy.hp - enemy.burn);
      addFloater(state, enemy.name, `🔥 -${enemy.burn}`, 'burn');
      logLine(state, `🔥 ${enemy.name} burns for ${enemy.burn}.`);
      enemy.burn = Math.max(0, enemy.burn - 1);
      if (enemy.hp <= 0) { logLine(state, `☠️ ${enemy.name} burns away!`); continue; }
    }
    enemy.block = 0;
    const move = currentMove(enemy);
    if (move.kind === 'attack') {
      let per = move.value + enemy.strength;
      if (enemy.weak > 0) per = Math.floor(per * 0.75);
      for (let h = 0; h < (move.hits || 1) && state.hp > 0; h++) hurtHero(state, per, enemy.name);
      if (combat.thorns > 0 && enemy.hp > 0) {
        enemy.hp = Math.max(0, enemy.hp - combat.thorns);
        addFloater(state, enemy.name, `🌵 -${combat.thorns}`, 'damage');
      }
    } else if (move.kind === 'block') { enemy.block += move.value; logLine(state, `🛡️ ${enemy.name} gains ${move.value} Block.`); }
    else if (move.kind === 'buff') { enemy.strength += move.value; logLine(state, `💪 ${enemy.name} gains ${move.value} Strength!`); }
    else if (move.kind === 'debuff') { combat.heroWeak += 1; logLine(state, `🌀 ${enemy.name} hexes you: Weak next turn.`); }
    else if (move.kind === 'summon' && combat.enemies.length < 3) {
      const imp = spawnEnemy('soot_imp', state.rng, combat.column);
      combat.enemies.push(imp);
      logLine(state, `✨ ${enemy.name} summons a Soot Imp!`);
    }
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.vulnerable > 0) enemy.vulnerable--;
    advanceMove(enemy);
    if (state.hp <= 0) return;
  }
  if (!livingEnemies(state).length) { winCombat(state); return; }
  combat.turn++;
  combat.energy = combat.maxEnergy;
  combat.heroBlock = combat.blockPerTurn;
  if (combat.heroWeak > 0) combat.heroWeak--;
  drawCards(state, HAND_SIZE);
  selectedEnemy(state);
  logLine(state, `🚂 Turn ${combat.turn}: fresh hand, ${combat.energy} Energy.`);
}
export function winCombat(state) {
  const combat = state.combat;
  combat.over = true;
  state.battlesWon++;
  soundFor('win');
  if (hasRelic(state, 'coal_pouch')) state.hp = clamp(state.hp + 3, 0, state.maxHp);
  if (combat.nodeType === 'boss') { state.screen = 'victory'; return; }
  let gold = combat.nodeType === 'elite' ? 45 : 22 + Math.floor(state.rng() * 14);
  if (hasRelic(state, 'lucky_ticket')) gold = Math.round(gold * 1.25);
  state.gold += gold;
  const relicChoices = combat.nodeType === 'elite' ? unownedRelics(state.relics) : [];
  state.reward = {
    gold, cards: rollRewardCards(state.rng, 3),
    relic: relicChoices.length ? pickOne(state.rng, relicChoices) : null, picked: false,
  };
  state.screen = 'reward';
  logLine(state, `🏆 Victory! +${gold} gold. Choose a card for your deck.`);
}
export function gainRelic(state, id) {
  if (!id || state.relics.includes(id)) return;
  state.relics.push(id);
  if (id === 'ember_heart') { state.maxHp += 10; state.hp = clamp(state.hp + 10, 0, state.maxHp); }
  soundFor('coin');
}
export function deckSummary(state) {
  const counts = {};
  for (const card of state.deck) counts[card.id] = (counts[card.id] || 0) + 1;
  return Object.entries(counts).map(([id, n]) => `${CARDS[id].icon} ${CARDS[id].name} ×${n}`);
}
