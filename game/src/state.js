// state.js — the run: map of rooms, deck, relics, gold, and where you are on the chart.
import { makeRng } from './rng.js';
import { starterDeck, REWARD_POOL } from './data-cards.js';
import { RELICS, SNACKS } from './data-enemies.js';

export const G = {
  screen: 'title', // title | map | combat | reward | rest | shop | event | treasure | over | victory
  rng: null, seed: 0, uid: 100,
  hp: 72, maxHp: 72, gold: 99, deck: [], relics: [], snacks: [],
  map: [], current: null, visited: new Set(), floor: -1,
  combat: null, reward: null, shop: null, event: null, overlay: null, // deck | help | pause | upgrade | remove
  log: [], floaters: [], stats: { kills: 0, cards: 0, turns: 0, goldEarned: 0, damageDealt: 0 },
  message: '', pausedFrom: null, startedAt: 0,
};
export const hasRelic = (id) => G.relics.some((r) => r.id === id);
export function logLine(s) { G.log.unshift(s); G.log = G.log.slice(0, 6); }

const FLOOR_COUNTS = [3, 3, 4, 3, 4, 3, 4, 3, 2, 1];
export function generateMap(rng) {
  const floors = FLOOR_COUNTS.map((count, f) => Array.from({ length: count }, (_, i) => ({
    id: `f${f}n${i}`, floor: f, index: i,
    x: 5 + (f / (FLOOR_COUNTS.length - 1)) * 90,
    y: count === 1 ? 50 : 14 + (i / (count - 1)) * 72 + rng.int(-4, 4),
    type: nodeType(rng, f), next: [],
  })));
  for (let f = 0; f < floors.length - 1; f++) {
    for (const node of floors[f]) {
      const sorted = [...floors[f + 1]].sort((a, b) => Math.abs(a.y - node.y) - Math.abs(b.y - node.y));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const nxt of floors[f + 1]) { // every room is reachable from somewhere
      if (!floors[f].some((n) => n.next.includes(nxt.id))) {
        const near = [...floors[f]].sort((a, b) => Math.abs(a.y - nxt.y) - Math.abs(b.y - nxt.y))[0];
        near.next.push(nxt.id);
      }
    }
  }
  return floors.flat();
}
function nodeType(rng, f) {
  if (f === 9) return 'boss';
  if (f === 0) return 'battle';
  if (f === 8) return 'rest';
  const roll = rng.next();
  if (f >= 3 && roll < 0.16) return 'elite';
  if (roll < 0.52) return 'battle';
  if (roll < 0.66) return 'event';
  if (roll < 0.78) return 'shop';
  if (roll < 0.9) return 'rest';
  return 'treasure';
}
export const nodeById = (id) => G.map.find((n) => n.id === id);
export function availableNodes() {
  if (!G.current) return G.map.filter((n) => n.floor === 0);
  return nodeById(G.current).next.map(nodeById).filter(Boolean);
}
export function newRun(seed) {
  G.rng = makeRng(seed); G.seed = seed; G.uid = 100;
  G.hp = 72; G.maxHp = 72; G.gold = 99;
  G.deck = starterDeck(); G.relics = []; G.snacks = [{ ...SNACKS[0] }];
  G.map = generateMap(G.rng); G.current = null; G.visited = new Set(); G.floor = -1;
  G.combat = null; G.reward = null; G.shop = null; G.event = null; G.overlay = null;
  G.log = []; G.floaters = []; G.message = '';
  G.stats = { kills: 0, cards: 0, turns: 0, goldEarned: 0, damageDealt: 0 };
  G.startedAt = Date.now();
  G.screen = 'map';
}
export function rollRewardCards(n) {
  const weighted = [];
  for (const c of REWARD_POOL) {
    const w = c.rarity === 'rare' ? 1 : c.rarity === 'uncommon' ? 3 : 6;
    for (let i = 0; i < w; i++) weighted.push(c);
  }
  const chosen = new Map();
  let guard = 0;
  while (chosen.size < n && guard++ < 200) {
    const c = G.rng.pick(weighted);
    if (!chosen.has(c.id)) chosen.set(c.id, { uid: ++G.uid, id: c.id, up: G.rng.chance(0.12) });
  }
  return [...chosen.values()];
}
export function rollRelic() {
  const left = RELICS.filter((r) => !hasRelic(r.id));
  return left.length ? { ...G.rng.pick(left) } : null;
}
export function gainRelic(relic) {
  if (!relic) return;
  G.relics.push(relic);
  if (relic.id === 'reinforced-satchel') { G.maxHp += 12; G.hp = Math.min(G.maxHp, G.hp + 12); }
  logLine(`Relic gained: ${relic.name}.`);
}
export function rollSnack() { return { ...G.rng.pick(SNACKS) }; }
export function makeShop() {
  const discount = hasRelic('coupon-book') ? 0.75 : 1;
  const price = (base) => Math.round(base * discount);
  return {
    cards: rollRewardCards(3).map((inst) => ({ inst, price: price(G.rng.int(45, 85)), sold: false })),
    relic: (() => { const r = rollRelic(); return r ? { relic: r, price: price(G.rng.int(130, 170)), sold: false } : null; })(),
    snack: { snack: rollSnack(), price: price(35), sold: false },
    removePrice: price(75), removed: false,
  };
}
const EVENTS = [
  { id: 'vending', icon: '🥤', title: 'A Vending Machine in Deep Space',
    text: 'It hums. It accepts exact change and vague promises. Something rattles inside.',
    choices: [
      { label: 'Kick it (lose 6 HP, gain a relic)', run: () => { hurt(6); gainRelic(rollRelic()); return 'A relic drops out. So does a bruise.'; } },
      { label: 'Buy a snack (25 gold)', can: () => G.gold >= 25, run: () => { G.gold -= 25; G.snacks.push(rollSnack()); return 'Delicious. Suspiciously fresh.'; } },
      { label: 'Walk away politely', run: () => 'It respects your boundaries.' }] },
  { id: 'shrine', icon: '🛸', title: 'Shrine of the First Postman',
    text: 'A bronze courier kneels forever, parcel raised. The plaque reads: GIVE, AND BE GIVEN.',
    choices: [
      { label: 'Offer 40 gold (upgrade a random card)', can: () => G.gold >= 40, run: () => { G.gold -= 40; const c = G.rng.pick(G.deck.filter((d) => !d.up)); if (c) c.up = true; return 'The parcel glows. So does a card.'; } },
      { label: 'Pray (heal 14 HP)', run: () => { heal(14); return 'Warmth, like a stamped envelope.'; } },
      { label: 'Take the parcel (gain 70 gold, lose 8 HP)', run: () => { G.gold += 70; hurt(8); return 'It was heavier than it looked. And alarmed.'; } }] },
  { id: 'stowaway', icon: '🐙', title: 'A Stowaway in the Mail Sack',
    text: 'Eight arms, one tiny hat. It offers to sort your deck in exchange for a ride.',
    choices: [
      { label: 'Let it sort (remove a random starter card)', run: () => { const i = G.deck.findIndex((d) => d.id === 'stamp-slam' || d.id === 'bubble-wrap'); if (i >= 0) G.deck.splice(i, 1); return 'Your deck feels lighter and better.'; } },
      { label: 'Feed it (gain a snack, heal 6)', run: () => { G.snacks.push(rollSnack()); heal(6); return 'It shares. Friendship achieved.'; } },
      { label: 'Charge rent (gain 55 gold)', run: () => { G.gold += 55; return 'It pays in exact change. All coins.'; } }] },
  { id: 'wormhole', icon: '🌀', title: 'A Shortcut With Teeth',
    text: 'A wormhole labelled EXPRESS. The fine print is written in a language of screams.',
    choices: [
      { label: 'Take it (lose 10 HP, gain 2 cards)', run: () => { hurt(10); G.deck.push(...rollRewardCards(2)); return 'You arrive early and slightly singed.'; } },
      { label: 'Mail yourself a warning (gain a card)', run: () => { G.deck.push(...rollRewardCards(1)); return 'Past-you sends regards and a card.'; } },
      { label: 'Nope', run: () => 'The wormhole sighs, disappointed.' }] },
];
export function rollEvent() { return G.rng.pick(EVENTS); }
export function heal(n) { G.hp = Math.min(G.maxHp, G.hp + n); }
export function hurt(n) { G.hp = Math.max(1, G.hp - n); } // events never end a run
