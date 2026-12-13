// Rendering: pure functions from run state to HTML. Big type everywhere so
// cards, energy and intents stay readable when a screenshot shrinks.
import { GAME_SUBTITLE, GAME_TITLE, HERO_NAME, NODE_ICONS, NODE_LABELS, percent } from './config.js';
import { cardDef, cardDisplayText } from './cards.js';
import { currentMove, intentClass, intentLabel } from './enemies.js';
import { deckSummary, livingEnemies } from './combat.js';
import { findNode, nodePosition, reachableFrom } from './map.js';
import { RELICS } from './relics.js';

export function esc(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
export function hpBar(hp, maxHp, label) {
  return `<div class="hpbar"><div class="hpfill" style="width:${percent(hp, maxHp)}%"></div><span>${label} ${hp}/${maxHp}</span></div>`;
}
export function topBar(state) {
  const relics = state.relics.map((id) => `<span class="relic" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('');
  const node = state.currentNode ? findNode(state.map, state.currentNode) : null;
  return `<header class="topbar">
    <div class="brand">🚂 ${GAME_TITLE} <small>${GAME_SUBTITLE}</small></div>
    <div class="topstat">❤️ <b>${state.hp}/${state.maxHp}</b></div>
    <div class="topstat">🪙 <b>${state.gold}</b> gold</div>
    <div class="topstat">🃏 Deck <b>${state.deck.length}</b> cards</div>
    <div class="topstat">🚉 Car <b>${node ? node.col + 1 : 0}/8</b></div>
    <div class="relics">${relics || '<span class="dim">no relics yet</span>'}</div>
    <div class="topstat dim">seed ${state.seed}</div>
  </header>`;
}
export function cardHtml(instance, opts = {}) {
  const def = cardDef(instance);
  const affordable = opts.energy === undefined || def.cost <= opts.energy;
  const key = opts.key ? `<span class="cardkey">${opts.key}</span>` : '';
  return `<button class="card card-${def.type} rarity-${def.rarity} ${affordable ? '' : 'unaffordable'}"
      data-action="${opts.action || 'play-card'}" data-index="${opts.index ?? ''}" ${opts.disabled ? 'disabled' : ''}>
    <span class="cost" title="Energy cost">${def.cost}</span>${key}
    <span class="cardname">${esc(def.name)}${instance.up ? '+' : ''}</span>
    <span class="cardicon">${def.icon}</span>
    <span class="cardtype">${def.type.toUpperCase()} · ${def.rarity}</span>
    <span class="cardtext">${esc(cardDisplayText(instance))}</span>
  </button>`;
}
function statusChips(enemy) {
  const chips = [];
  if (enemy.block) chips.push(`<span class="chip chip-block">🛡️ ${enemy.block}</span>`);
  if (enemy.strength) chips.push(`<span class="chip chip-str">💪 +${enemy.strength}</span>`);
  if (enemy.burn) chips.push(`<span class="chip chip-burn">🔥 Burn ${enemy.burn}</span>`);
  if (enemy.weak) chips.push(`<span class="chip">🌀 Weak ${enemy.weak}</span>`);
  if (enemy.vulnerable) chips.push(`<span class="chip">🎯 Vuln ${enemy.vulnerable}</span>`);
  return chips.join('');
}
function floatersFor(state, target) {
  return state.floaters.filter((f) => f.target === target)
    .map((f, i) => `<span class="floater floater-${f.kind}" style="top:${8 + i * 30}px">${esc(f.text)}</span>`).join('');
}
export function miniRouteMap(state) {
  const reachable = reachableFrom(state.map, state.currentNode);
  const cols = state.map.map((column) => {
    const nodes = column.map((node) => {
      const cls = node.id === state.currentNode ? 'here' : state.visited.includes(node.id) ? 'done'
        : reachable.includes(node.id) ? 'next' : '';
      return `<span class="mini-node ${cls} ${node.type === 'boss' ? 'mini-boss' : ''}" title="${NODE_LABELS[node.type]}">${NODE_ICONS[node.type]}</span>`;
    }).join('');
    return `<div class="mini-col">${nodes}</div>`;
  }).join('<span class="mini-link">›</span>');
  return `<aside class="mini-map"><h3>🗺️ ROUTE MAP</h3><div class="mini-cols">${cols}</div>
    <p class="mini-cap">Rooms ahead → <b>🔥 FINAL BOSS</b> ends the run</p></aside>`;
}
export function renderCombat(state) {
  const combat = state.combat;
  const enemies = combat.enemies.map((enemy, i) => {
    if (enemy.hp <= 0) return `<div class="enemy dead"><div class="enemy-icon">💀</div><div class="enemy-name">${esc(enemy.name)}</div><div>defeated</div></div>`;
    const move = currentMove(enemy);
    return `<button class="enemy ${i === combat.target ? 'targeted' : ''} ${enemy.boss ? 'boss' : ''}" data-action="target" data-index="${i}">
      <span class="intent ${intentClass(move)}">${intentLabel(move, enemy.strength)}</span>
      <span class="enemy-icon">${enemy.icon}</span>
      <span class="enemy-name">${esc(enemy.name)}${i === combat.target ? ' 🎯' : ''}</span>
      ${hpBar(enemy.hp, enemy.maxHp, '❤️')}
      <span class="chips">${statusChips(enemy)}</span>
      ${floatersFor(state, enemy.name)}
    </button>`;
  }).join('');
  const hand = combat.hand.map((card, i) => cardHtml(card, { index: i, key: i + 1, energy: combat.energy })).join('')
    || '<p class="empty-hand">Hand empty — end the turn (Space).</p>';
  const heroChips = [
    combat.heroBlock ? `<span class="chip chip-block">🛡️ Block ${combat.heroBlock}</span>` : '',
    combat.strength ? `<span class="chip chip-str">💪 Strength +${combat.strength}</span>` : '',
    combat.thorns ? `<span class="chip">🌵 Thorns ${combat.thorns}</span>` : '',
    combat.heroWeak ? `<span class="chip">🌀 Weak</span>` : '',
  ].join('');
  return `${topBar(state)}
  <main class="combat">
    <section class="battlefield">
      <div class="hero panel">
        <div class="hero-icon">🧑‍✈️</div>
        <div class="hero-name">${HERO_NAME}</div>
        ${hpBar(state.hp, state.maxHp, '❤️')}
        <div class="chips">${heroChips}</div>
        ${floatersFor(state, 'hero')}
        <div class="turn-badge">TURN ${combat.turn}</div>
      </div>
      <div class="enemies">${enemies}</div>
      ${miniRouteMap(state)}
    </section>
    <section class="combat-log">${state.log.map((l) => `<div>${esc(l)}</div>`).join('')}</section>
    <section class="hand-row">
      <div class="pile draw-pile"><span class="pile-icon">🂠</span><b>DECK</b><span class="pile-count">${combat.drawPile.length}</span><small>draw pile</small></div>
      <div class="energy-orb"><span class="energy-label">ENERGY</span><span class="energy-num">${combat.energy}/${combat.maxEnergy}</span><span class="energy-pips">${'⚡'.repeat(combat.energy)}${'·'.repeat(Math.max(0, combat.maxEnergy - combat.energy))}</span></div>
      <div class="hand">${hand}</div>
      <div class="pile discard-pile"><span class="pile-icon">🗑️</span><b>DISCARD</b><span class="pile-count">${combat.discardPile.length}</span><small>exhaust ${combat.exhaustPile.length}</small></div>
      <button class="end-turn" data-action="end-turn">END<br>TURN ⏭️<small>Space / E</small></button>
    </section>
    <footer class="controls">🖱️ Click a card to play it · ⌨️ <b>1–9</b> play card · <b>←/→</b> choose target 🎯 · <b>Space</b> end turn · Read each enemy <b>intent</b> before it acts! ${state.message ? `<span class="warn">${esc(state.message)}</span>` : ''}</footer>
  </main>`;
}
export function renderMap(state) {
  const reachable = reachableFrom(state.map, state.currentNode);
  const edges = [];
  for (const column of state.map) for (const node of column) for (const nextId of node.next) {
    const next = findNode(state.map, nextId);
    const a = nodePosition(node); const b = nodePosition(next);
    const lit = node.id === state.currentNode && reachable.includes(nextId);
    edges.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="edge ${lit ? 'edge-lit' : ''}" />`);
  }
  const nodes = state.map.flat().map((node) => {
    const pos = nodePosition(node);
    const isNext = reachable.includes(node.id);
    const cls = node.id === state.currentNode ? 'here' : state.visited.includes(node.id) ? 'done' : isNext ? 'next' : 'locked';
    return `<button class="map-node node-${node.type} ${cls}" style="left:${pos.x}%;top:${pos.y}%"
      data-action="enter-node" data-id="${node.id}" ${isNext ? '' : 'disabled'}>
      <span class="map-icon">${NODE_ICONS[node.type]}</span><span class="map-label">${NODE_LABELS[node.type]}</span>
      ${node.id === state.currentNode ? '<span class="you">YOU ARE HERE</span>' : ''}
    </button>`;
  }).join('');
  return `${topBar(state)}
  <main class="map-screen">
    <h1>🗺️ Choose your next car</h1>
    <p class="map-sub">Every line runs to the last car: <b>🔥 ${NODE_LABELS.boss} — The Furnace Warden</b> ends the run. Elite 👹 = relic · Rest 🛏️ = heal or upgrade · Shop 🛒 = spend gold.</p>
    <div class="map-board">
      <svg class="map-edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges.join('')}</svg>
      ${nodes}
    </div>
    <footer class="controls">🖱️ Click a glowing room · ⌨️ <b>←/→/↑/↓</b> + <b>Enter</b> to travel · Your deck: ${deckSummary(state).slice(0, 6).join(' · ')}${state.deck.length > 6 ? ' …' : ''}</footer>
  </main>`;
}
export function renderReward(state) {
  const reward = state.reward;
  const cards = reward.cards.map((id, i) => cardHtml({ id, up: false }, { action: 'pick-reward', index: i, key: i + 1 })).join('');
  const relic = reward.relic ? `<div class="relic-prize">👹 Elite prize: <b>${RELICS[reward.relic].icon} ${esc(RELICS[reward.relic].name)}</b> — ${esc(RELICS[reward.relic].text)}</div>` : '';
  return `${topBar(state)}
  <main class="reward-screen">
    <h1>🏆 Victory! +${reward.gold} gold 🪙</h1>
    ${relic}
    <h2>🃏 Choose 1 card to add to your deck <small>(build your engine — or skip to stay lean)</small></h2>
    <div class="reward-cards">${cards}</div>
    <button class="big-btn secondary" data-action="skip-reward">Skip card → back to the map 🗺️</button>
    <footer class="controls">⌨️ <b>1–3</b> pick a card · <b>S</b> skip · Deck now ${state.deck.length} cards: ${deckSummary(state).slice(0, 8).join(' · ')}</footer>
  </main>`;
}
export function renderTitle(state) {
  return `<main class="title-screen">
    <div class="title-train">🚂💨 🔥 🃏 ⚡ 👹</div>
    <h1 class="game-title">${GAME_TITLE}</h1>
    <p class="game-subtitle">${GAME_SUBTITLE} — a roguelike deckbuilder</p>
    <p class="title-blurb">You are <b>${HERO_NAME}</b>. Cross 8 haunted train cars, build a deck from
    battle rewards, read every enemy <b>intent</b> ⚔️, spend your <b>Energy ⚡</b> wisely —
    and face <b>The Furnace Warden 🔥</b> in the final car.</p>
    <div class="title-features">
      <span>🃏 Deck-building rewards</span><span>🗺️ Branching room map</span><span>⚡ Energy turns</span>
      <span>👹 Elites &amp; relics</span><span>🛒 Shops &amp; rest cars</span><span>🎲 Seeded runs (?seed=)</span>
    </div>
    <button class="big-btn" data-action="start-run">▶️ Start the run (Enter)</button>
    <footer class="controls">🖱️ Mouse + ⌨️ keyboard: <b>1–9</b> play cards · <b>Space</b> end turn · <b>←/→</b> target · seed ${state.seed}</footer>
  </main>`;
}
export function renderRoom(state) {
  const node = findNode(state.map, state.currentNode);
  const bodies = {
    rest: `<h1>🛏️ Rest Car</h1><p>The bunks are warm and the kettle sings. Choose one:</p>
      <div class="room-choices">
        <button class="big-btn" data-action="rest-heal">💚 Sleep: heal 30% HP (1)</button>
        <button class="big-btn secondary" data-action="rest-upgrade">⬆️ Tinker: upgrade a random card (2)</button>
      </div>`,
    shop: `<h1>🛒 Shop Car</h1><p>“Tickets, tonics, and one careful bargain.” You have <b>🪙 ${state.gold}</b>.</p>
      <div class="reward-cards">${state.shop.cards.map((id, i) =>
        cardHtml({ id, up: false }, { action: 'buy-card', index: i, key: i + 1 })).join('')}</div>
      <div class="room-choices">
        <span class="price-note">Cards 🪙55 each</span>
        ${state.shop.relic ? `<button class="big-btn secondary" data-action="buy-relic">${RELICS[state.shop.relic].icon} ${esc(RELICS[state.shop.relic].name)} — 🪙130 (4)</button>` : ''}
        <button class="big-btn secondary" data-action="buy-heal">💚 Tonic: heal 15 — 🪙45 (5)</button>
        <button class="big-btn" data-action="leave-room">Leave → map 🗺️ (Enter)</button>
      </div>`,
    event: `<h1>❓ Mystery Car</h1><p>A faceless porter offers a sealed envelope. “Luck, conductor. Or lunch.”</p>
      <div class="room-choices">
        <button class="big-btn" data-action="event-gamble">🎲 Open it: 50% +80 gold, 50% −8 HP (1)</button>
        <button class="big-btn secondary" data-action="event-lunch">🍲 Take lunch: heal 10 HP (2)</button>
      </div>`,
  };
  return `${topBar(state)}<main class="room-screen">${bodies[node.type] || bodies.rest}
    ${state.message ? `<p class="warn">${esc(state.message)}</p>` : ''}
    <footer class="controls">Your deck (${state.deck.length}): ${deckSummary(state).join(' · ')}</footer></main>`;
}
export function renderEnd(state) {
  const won = state.screen === 'victory';
  return `${topBar(state)}<main class="end-screen">
    <div class="end-icon">${won ? '🏆🚂🌅' : '💀🚂🌑'}</div>
    <h1>${won ? 'The Express reaches dawn!' : 'The train stops here…'}</h1>
    <p>${won ? 'The Furnace Warden is ash. Wren punches the last ticket and watches the sun rise.'
      : 'Your lantern gutters out between cars. The deck remembers the way, though.'}</p>
    <div class="end-stats">
      <span>⚔️ Battles won <b>${state.battlesWon}</b></span><span>🃏 Cards played <b>${state.cardsPlayed}</b></span>
      <span>🂠 Final deck <b>${state.deck.length}</b></span><span>🪙 Gold <b>${state.gold}</b></span>
      <span>❤️ HP <b>${state.hp}/${state.maxHp}</b></span>
    </div>
    <p class="dim">Final deck: ${deckSummary(state).join(' · ')}</p>
    <button class="big-btn" data-action="restart">🔄 New run (Enter)</button>
  </main>`;
}
export function renderGame(state) {
  if (state.screen === 'title') return renderTitle(state);
  if (state.screen === 'map') return renderMap(state);
  if (state.screen === 'combat') return renderCombat(state);
  if (state.screen === 'reward') return renderReward(state);
  if (state.screen === 'room') return renderRoom(state);
  return renderEnd(state);
}
export { livingEnemies };
