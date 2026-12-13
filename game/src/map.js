// The route map: branching train cars from the platform to the final boss.
// Every column offers a choice of risk — elite for a relic, rest to heal,
// shop to spend, mystery for a gamble — and all lines end at the Warden.
import { MAP_COLUMNS, MAP_LANES } from './config.js';
import { pickOne } from './random.js';

export function generateRouteMap(rng) {
  const columns = [];
  for (let col = 0; col < MAP_COLUMNS; col++) {
    const laneCount = col === 0 || col === MAP_COLUMNS - 1 ? 1 : MAP_LANES;
    const column = [];
    for (let lane = 0; lane < laneCount; lane++) {
      column.push({ id: `c${col}l${lane}`, col, lane, type: nodeTypeFor(rng, col, lane), next: [] });
    }
    columns.push(column);
  }
  for (let col = 0; col < MAP_COLUMNS - 1; col++) {
    for (const node of columns[col]) {
      const targets = columns[col + 1].filter((t) => Math.abs(t.lane - node.lane) <= 1 || columns[col].length === 1);
      node.next = targets.map((t) => t.id);
    }
    // Guarantee every node in the next column is reachable from somewhere.
    for (const target of columns[col + 1]) {
      if (!columns[col].some((n) => n.next.includes(target.id))) {
        const nearest = columns[col].reduce((a, b) =>
          Math.abs(b.lane - target.lane) < Math.abs(a.lane - target.lane) ? b : a);
        nearest.next.push(target.id);
      }
    }
  }
  return columns;
}
function nodeTypeFor(rng, col, lane) {
  if (col === 0) return 'battle';
  if (col === MAP_COLUMNS - 1) return 'boss';
  if (col === MAP_COLUMNS - 2) return lane === 1 ? 'rest' : pickOne(rng, ['battle', 'shop', 'event']);
  if (col === 3 && lane === 1) return 'elite';
  if (col === 5 && lane === 1) return 'elite';
  return pickOne(rng, ['battle', 'battle', 'battle', 'elite', 'rest', 'shop', 'event']);
}
export function findNode(columns, id) {
  for (const column of columns) for (const node of column) if (node.id === id) return node;
  return null;
}
export function reachableFrom(columns, currentId) {
  if (!currentId) return columns[0].map((n) => n.id);
  const current = findNode(columns, currentId);
  return current ? current.next : [];
}
export function nodePosition(node) {
  const x = 6 + (node.col / (MAP_COLUMNS - 1)) * 88;
  const y = node.col === 0 || node.col === MAP_COLUMNS - 1 ? 50 : 18 + node.lane * 32;
  return { x, y };
}
