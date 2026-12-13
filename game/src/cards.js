// The card pool. Each card is data; combat.js interprets the effect fields,
// so new cards are one line here and need no new code paths.
export const CARD_TYPES = { attack: 'Attack', skill: 'Skill', power: 'Power' };
export const CARDS = {
  coal_shovel: { name: 'Coal Shovel', type: 'attack', cost: 1, icon: '🪓', rarity: 'starter', damage: 6, text: 'Deal 6 damage.' },
  lantern_guard: { name: 'Lantern Guard', type: 'skill', cost: 1, icon: '🏮', rarity: 'starter', block: 5, text: 'Gain 5 Block.' },
  ticket_punch: { name: 'Ticket Punch', type: 'attack', cost: 0, icon: '🎟️', rarity: 'starter', damage: 4, draw: 1, text: 'Deal 4 damage. Draw 1 card.' },
  steam_vent: { name: 'Steam Vent', type: 'attack', cost: 1, icon: '💨', rarity: 'common', damage: 5, all: true, text: 'Deal 5 damage to ALL enemies.' },
  cinder_jab: { name: 'Cinder Jab', type: 'attack', cost: 1, icon: '🔥', rarity: 'common', damage: 7, poison: 2, text: 'Deal 7 damage. Apply 2 Burn.' },
  boiler_plate: { name: 'Boiler Plate', type: 'skill', cost: 1, icon: '🛡️', rarity: 'common', block: 8, text: 'Gain 8 Block.' },
  signal_flare: { name: 'Signal Flare', type: 'skill', cost: 0, icon: '🚨', rarity: 'common', weak: 2, text: 'Apply 2 Weak. (Enemy attacks deal 25% less.)' },
  timetable: { name: 'Timetable', type: 'skill', cost: 1, icon: '🕰️', rarity: 'common', draw: 2, text: 'Draw 2 cards.' },
  coal_snack: { name: 'Coal Snack', type: 'skill', cost: 0, icon: '🍞', rarity: 'common', energy: 1, exhaust: true, text: 'Gain 1 Energy. Exhaust.' },
  ash_screen: { name: 'Ash Screen', type: 'skill', cost: 1, icon: '🌫️', rarity: 'common', block: 6, draw: 1, text: 'Gain 6 Block. Draw 1 card.' },
  rivet_storm: { name: 'Rivet Storm', type: 'attack', cost: 1, icon: '🔩', rarity: 'common', damage: 3, hits: 3, text: 'Deal 3 damage 3 times.' },
  heavy_coupling: { name: 'Heavy Coupling', type: 'attack', cost: 2, icon: '⛓️', rarity: 'uncommon', damage: 16, text: 'Deal 16 damage.' },
  furnace_heart: { name: 'Furnace Heart', type: 'power', cost: 1, icon: '❤️‍🔥', rarity: 'uncommon', strength: 2, text: 'Power: +2 Strength. Attacks deal +2.' },
  soot_armor: { name: 'Soot Armor', type: 'power', cost: 1, icon: '🧥', rarity: 'uncommon', thorns: 3, text: 'Power: Gain 3 Thorns. Attackers take 3.' },
  second_wind: { name: 'Second Wind', type: 'skill', cost: 1, icon: '🌬️', rarity: 'uncommon', heal: 6, exhaust: true, text: 'Heal 6 HP. Exhaust.' },
  oil_slick: { name: 'Oil Slick', type: 'skill', cost: 1, icon: '🛢️', rarity: 'uncommon', vulnerable: 2, all: true, text: 'Apply 2 Vulnerable to ALL. (+50% damage taken.)' },
  express_line: { name: 'Express Line', type: 'skill', cost: 0, icon: '🛤️', rarity: 'uncommon', draw: 2, exhaust: true, text: 'Draw 2 cards. Exhaust.' },
  piston_slam: { name: 'Piston Slam', type: 'attack', cost: 2, icon: '⚙️', rarity: 'uncommon', damage: 11, weak: 1, text: 'Deal 11 damage. Apply 1 Weak.' },
  ember_rain: { name: 'Ember Rain', type: 'attack', cost: 2, icon: '🌋', rarity: 'rare', damage: 9, all: true, poison: 2, text: 'Deal 9 damage and 2 Burn to ALL enemies.' },
  conductor_stance: { name: 'Conductor Stance', type: 'power', cost: 2, icon: '🎩', rarity: 'rare', strength: 3, blockPerTurn: 4, text: 'Power: +3 Strength. Gain 4 Block each turn.' },
  last_train: { name: 'Last Train Home', type: 'attack', cost: 3, icon: '🚂', rarity: 'rare', damage: 28, text: 'Deal 28 damage. The whistle blows once.' },
  golden_ticket: { name: 'Golden Ticket', type: 'skill', cost: 1, icon: '✨', rarity: 'rare', energy: 2, draw: 2, exhaust: true, text: 'Gain 2 Energy. Draw 2. Exhaust.' },
  barricade_car: { name: 'Barricade Car', type: 'skill', cost: 2, icon: '🧱', rarity: 'rare', block: 18, text: 'Gain 18 Block.' },
  spark_waltz: { name: 'Spark Waltz', type: 'attack', cost: 1, icon: '💃', rarity: 'uncommon', damage: 4, hits: 2, draw: 1, text: 'Deal 4 damage twice. Draw 1.' },
};
export const STARTER_DECK = [
  'coal_shovel', 'coal_shovel', 'coal_shovel', 'coal_shovel',
  'lantern_guard', 'lantern_guard', 'lantern_guard',
  'ticket_punch', 'ticket_punch', 'steam_vent',
];
export function cardDef(instance) {
  return CARDS[instance.id];
}
export function upgradedValue(value, instance) {
  return instance.up ? Math.ceil(value * 1.5) : value;
}
export function cardDisplayText(instance) {
  const def = cardDef(instance);
  if (!instance.up) return def.text;
  return def.text.replace(/\d+/g, (n) => String(Math.ceil(Number(n) * 1.5)));
}
export function rewardPool() {
  return Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
}
export function rarityWeight(rarity) {
  return rarity === 'rare' ? 1 : rarity === 'uncommon' ? 3 : 6;
}
export function rollRewardCards(rng, count) {
  const pool = rewardPool();
  const chosen = [];
  while (chosen.length < count && pool.length) {
    const total = pool.reduce((sum, id) => sum + rarityWeight(CARDS[id].rarity), 0);
    let roll = rng() * total;
    let index = 0;
    while (index < pool.length - 1 && roll > rarityWeight(CARDS[pool[index]].rarity)) {
      roll -= rarityWeight(CARDS[pool[index]].rarity);
      index++;
    }
    chosen.push(pool.splice(index, 1)[0]);
  }
  return chosen;
}
