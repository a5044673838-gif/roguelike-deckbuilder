// Enemies of the Ashen Express and the intents they telegraph each turn.
// An intent is shown above the enemy before it acts, so every turn is a plan:
// block the big hit, kill the buffer first, or race the summoner.
export const ENEMIES = {
  soot_imp: { name: 'Soot Imp', icon: '👺', hp: 22, moves: [
    { kind: 'attack', value: 6 }, { kind: 'attack', value: 8 }, { kind: 'buff', value: 2 }] },
  ticket_ghoul: { name: 'Ticket Ghoul', icon: '👻', hp: 30, moves: [
    { kind: 'attack', value: 7 }, { kind: 'block', value: 8 }, { kind: 'attack', value: 10 }] },
  rust_hound: { name: 'Rust Hound', icon: '🐺', hp: 26, moves: [
    { kind: 'attack', value: 5, hits: 2 }, { kind: 'attack', value: 9 }, { kind: 'buff', value: 2 }] },
  cinder_witch: { name: 'Cinder Witch', icon: '🧙', hp: 34, moves: [
    { kind: 'debuff', value: 1 }, { kind: 'attack', value: 11 }, { kind: 'summon' }] },
  boiler_brute: { name: 'Boiler Brute', icon: '🦍', hp: 52, moves: [
    { kind: 'attack', value: 12 }, { kind: 'block', value: 12 }, { kind: 'attack', value: 16 }] },
  ash_serpent: { name: 'Ash Serpent', icon: '🐍', hp: 40, moves: [
    { kind: 'attack', value: 8 }, { kind: 'debuff', value: 1 }, { kind: 'attack', value: 13 }] },
  signal_specter: { name: 'Signal Specter', icon: '🚦', hp: 36, moves: [
    { kind: 'buff', value: 3 }, { kind: 'attack', value: 10 }, { kind: 'block', value: 10 }] },
  furnace_warden: { name: 'The Furnace Warden', icon: '🔥', hp: 120, boss: true, moves: [
    { kind: 'attack', value: 14 }, { kind: 'summon' }, { kind: 'attack', value: 9, hits: 2 },
    { kind: 'buff', value: 3 }, { kind: 'attack', value: 20 }] },
};
export const BATTLE_GROUPS = [
  ['soot_imp', 'soot_imp'], ['ticket_ghoul'], ['rust_hound', 'soot_imp'],
  ['cinder_witch', 'soot_imp'], ['ash_serpent'], ['signal_specter', 'rust_hound'],
  ['ticket_ghoul', 'ticket_ghoul'], ['boiler_brute'],
];
export const ELITE_GROUPS = [
  ['boiler_brute', 'soot_imp'], ['cinder_witch', 'rust_hound'], ['ash_serpent', 'signal_specter'],
];
export function intentLabel(move, strength) {
  if (!move) return '💤 Waiting';
  if (move.kind === 'attack') {
    const per = move.value + strength;
    return move.hits ? `⚔️ Attack ${per}×${move.hits}` : `⚔️ Attack ${per}`;
  }
  if (move.kind === 'block') return `🛡️ Block ${move.value}`;
  if (move.kind === 'buff') return `💪 Buff +${move.value} Str`;
  if (move.kind === 'debuff') return '🌀 Hex you';
  if (move.kind === 'summon') return '✨ Summon help';
  return '💤 Waiting';
}
export function intentClass(move) {
  return move ? `intent-${move.kind}` : 'intent-wait';
}
export function spawnEnemy(id, rng, column) {
  const def = ENEMIES[id];
  const scale = def.boss ? 1 : 1 + column * 0.06;
  return {
    id, name: def.name, icon: def.icon, boss: Boolean(def.boss),
    maxHp: Math.round(def.hp * scale), hp: Math.round(def.hp * scale),
    block: 0, strength: 0, weak: 0, vulnerable: 0, burn: 0,
    moveIndex: Math.floor(rng() * def.moves.length), moves: def.moves,
  };
}
export function currentMove(enemy) {
  return enemy.moves[enemy.moveIndex % enemy.moves.length];
}
export function advanceMove(enemy) {
  enemy.moveIndex = (enemy.moveIndex + 1) % enemy.moves.length;
}
