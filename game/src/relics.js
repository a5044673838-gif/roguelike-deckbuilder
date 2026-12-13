// Relics: passive treasures from elites and the shop that bend the rules.
export const RELICS = {
  brass_key: { name: 'Brass Key', icon: '🗝️', text: 'Start each combat with 6 Block.' },
  ember_heart: { name: 'Ember Heart', icon: '🧡', text: '+10 Max HP, heal 10 now.' },
  spare_battery: { name: 'Spare Battery', icon: '🔋', text: '+1 Energy on turn 1 of each combat.' },
  lucky_ticket: { name: 'Lucky Ticket', icon: '🍀', text: 'Gain 25% more gold from battles.' },
  iron_lantern: { name: 'Iron Lantern', icon: '🏮', text: 'Draw +1 card on turn 1 of each combat.' },
  thorn_badge: { name: 'Thorn Badge', icon: '🌵', text: 'Start each combat with 2 Thorns.' },
  coal_pouch: { name: 'Coal Pouch', icon: '🎒', text: 'Heal 3 HP after each battle.' },
  conductor_whistle: { name: 'Conductor Whistle', icon: '📯', text: 'Enemies start each combat with 1 Weak.' },
};
export function unownedRelics(owned) {
  return Object.keys(RELICS).filter((id) => !owned.includes(id));
}
export function hasRelic(state, id) {
  return state.relics.includes(id);
}
