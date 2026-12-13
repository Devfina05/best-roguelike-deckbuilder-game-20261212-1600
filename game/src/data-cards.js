// data-cards.js — the card pool. Effects are data; combat.js resolves them.
// Fields: dmg/hits, block, draw, energy, heal, vuln (Marked), weak (Jammed),
// leak (damage each turn), strength (Overclock), thorns, power, exhaust.
export const CARDS = [
  // starter
  { id: 'stamp-slam', name: 'Stamp Slam', cost: 1, type: 'Attack', rarity: 'starter', icon: '✉', target: 'enemy', dmg: 6, flavor: 'First class, face first.' },
  { id: 'bubble-wrap', name: 'Bubble Wrap', cost: 1, type: 'Skill', rarity: 'starter', icon: '◎', target: 'self', block: 5, flavor: 'Pop. Pop. Safe.' },
  { id: 'priority-post', name: 'Priority Post', cost: 1, type: 'Attack', rarity: 'starter', icon: '➤', target: 'enemy', dmg: 8, draw: 1, flavor: 'It simply cannot wait.' },
  // common
  { id: 'rubber-band', name: 'Rubber Band Snap', cost: 0, type: 'Attack', rarity: 'common', icon: '⌒', target: 'enemy', dmg: 4, flavor: 'Office warfare, orbital edition.' },
  { id: 'packing-tape', name: 'Packing Tape', cost: 1, type: 'Skill', rarity: 'common', icon: '▭', target: 'self', block: 8, flavor: 'Three layers. No mercy.' },
  { id: 'label-maker', name: 'Label Maker', cost: 1, type: 'Attack', rarity: 'common', icon: '🏷', target: 'enemy', dmg: 3, vuln: 2, flavor: 'Now everyone knows it is fragile.' },
  { id: 'heavy-parcel', name: 'Heavy Parcel', cost: 2, type: 'Attack', rarity: 'common', icon: '▦', target: 'enemy', dmg: 15, flavor: 'Contents: one (1) anvil.' },
  { id: 'return-sender', name: 'Return to Sender', cost: 1, type: 'Attack', rarity: 'common', icon: '↩', target: 'enemy', dmg: 5, block: 5, flavor: 'Address unknown. Attitude known.' },
  { id: 'express-lane', name: 'Express Lane', cost: 0, type: 'Skill', rarity: 'common', icon: '⚡', target: 'self', energy: 1, exhaust: true, flavor: 'Ten items or fewer. You are one.' },
  { id: 'coffee-break', name: 'Coffee Break', cost: 1, type: 'Skill', rarity: 'common', icon: '☕', target: 'self', draw: 2, flavor: 'Nebula roast, double shot.' },
  { id: 'sturdy-crate', name: 'Sturdy Crate', cost: 2, type: 'Skill', rarity: 'common', icon: '⬒', target: 'self', block: 15, flavor: 'Rated for re-entry.' },
  { id: 'confetti-cannon', name: 'Confetti Cannon', cost: 1, type: 'Attack', rarity: 'common', icon: '✦', target: 'all', dmg: 5, flavor: 'A celebration nobody asked for.' },
  { id: 'jam-scanner', name: 'Jam the Scanner', cost: 1, type: 'Skill', rarity: 'common', icon: '≋', target: 'enemy', weak: 2, block: 4, flavor: 'Beep. Beep. Beeeep.' },
  { id: 'stampede', name: 'Stampede of Stamps', cost: 1, type: 'Attack', rarity: 'common', icon: '✉✉', target: 'enemy', dmg: 3, hits: 3, flavor: 'They stampede. It is in the name.' },
  { id: 'insurance-form', name: 'Insurance Form', cost: 1, type: 'Skill', rarity: 'common', icon: '☰', target: 'self', block: 7, heal: 2, flavor: 'Clause 9: emotional damage covered.' },
  { id: 'quick-sort', name: 'Quick Sort', cost: 0, type: 'Skill', rarity: 'common', icon: '⇅', target: 'self', draw: 1, block: 3, flavor: 'Alphabetical. Mostly.' },
  { id: 'paper-plane', name: 'Paper Plane', cost: 0, type: 'Attack', rarity: 'common', icon: '➣', target: 'enemy', dmg: 3, draw: 1, flavor: 'Aerodynamics of spite.' },
  // uncommon
  { id: 'leaking-ink', name: 'Leaking Ink', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '💧', target: 'enemy', leak: 5, flavor: 'It gets everywhere. Forever.' },
  { id: 'double-postage', name: 'Double Postage', cost: 2, type: 'Attack', rarity: 'uncommon', icon: '✉✉✉', target: 'enemy', dmg: 9, hits: 2, flavor: 'Paid twice. Hit twice.' },
  { id: 'shrink-wrap', name: 'Shrink Wrap', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '◍', target: 'enemy', weak: 2, vuln: 1, block: 5, flavor: 'Snug. Too snug.' },
  { id: 'second-breakfast', name: 'Second Breakfast', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '🥐', target: 'self', heal: 9, exhaust: true, flavor: 'A courier runs on pastries.' },
  { id: 'overclock', name: 'Overclock the Van', cost: 1, type: 'Power', rarity: 'uncommon', icon: '▲', target: 'self', power: 'strength', amount: 2, flavor: 'The warranty is a distant memory.' },
  { id: 'bubble-armor', name: 'Bubble Armor', cost: 1, type: 'Power', rarity: 'uncommon', icon: '✺', target: 'self', power: 'thorns', amount: 3, flavor: 'Hugging is discouraged.' },
  { id: 'auto-sorter', name: 'Auto-Sorter Mk.II', cost: 2, type: 'Power', rarity: 'uncommon', icon: '⚙', target: 'self', power: 'draw', amount: 1, flavor: 'It sorts. You rest.' },
  { id: 'parcel-barrage', name: 'Parcel Barrage', cost: 2, type: 'Attack', rarity: 'uncommon', icon: '▦▦', target: 'all', dmg: 9, flavor: 'Forecast: heavy boxes.' },
  { id: 'fragile-heart', name: 'Fragile: Handle With Rage', cost: 1, type: 'Attack', rarity: 'uncommon', icon: '💢', target: 'enemy', dmg: 7, vuln: 1, flavor: 'The sticker was a warning.' },
  { id: 'night-shift', name: 'Night Shift', cost: 0, type: 'Skill', rarity: 'uncommon', icon: '☾', target: 'self', draw: 2, exhaust: true, flavor: 'Sleep is for the delivered.' },
  { id: 'reinforced-route', name: 'Reinforced Route', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '⬡', target: 'self', block: 6, strength: 1, flavor: 'Every shortcut, armored.' },
  // rare
  { id: 'orbital-drop', name: 'Orbital Drop', cost: 3, type: 'Attack', rarity: 'rare', icon: '☄', target: 'all', dmg: 19, vuln: 1, flavor: 'Delivery from low orbit.' },
  { id: 'time-loop', name: 'Time-Loop Tuesday', cost: 1, type: 'Skill', rarity: 'rare', icon: '↻', target: 'self', draw: 3, energy: 1, exhaust: true, flavor: 'You have done this before.' },
  { id: 'spare-battery-card', name: 'Spare Battery', cost: 2, type: 'Power', rarity: 'rare', icon: '🔋', target: 'self', power: 'energy', amount: 1, flavor: 'It hums a brave little hum.' },
  { id: 'big-red-button', name: 'Big Red Button', cost: 3, type: 'Attack', rarity: 'rare', icon: '●', target: 'enemy', dmg: 27, flavor: 'Labelled DO NOT. You did.' },
  { id: 'golden-route', name: 'The Golden Route', cost: 2, type: 'Power', rarity: 'rare', icon: '★', target: 'self', power: 'regen', amount: 3, flavor: 'Every stop, a small miracle.' },
  { id: 'ink-flood', name: 'Ink Flood', cost: 2, type: 'Skill', rarity: 'rare', icon: '≀', target: 'all', leak: 6, weak: 1, flavor: 'The manifest is unreadable now.' },
  { id: 'master-key', name: 'Master Key', cost: 1, type: 'Skill', rarity: 'rare', icon: '⚷', target: 'self', draw: 2, energy: 1, exhaust: true, flavor: 'Opens doors, decks, possibilities.' },
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const REWARD_POOL = CARDS.filter((c) => c.rarity !== 'starter');

// An upgraded copy hits harder, guards better, and says so in its text.
export function effective(inst) {
  const base = CARD_BY_ID[inst.id];
  if (!inst.up) return { ...base, up: false, displayName: base.name };
  const c = { ...base, up: true, displayName: base.name + '+' };
  if (c.dmg) c.dmg += c.hits > 1 ? 2 : 4;
  if (c.block) c.block += 4;
  if (c.heal) c.heal += 4;
  if (c.leak) c.leak += 3;
  if (c.vuln) c.vuln += 1;
  if (c.weak) c.weak += 1;
  if (c.amount) c.amount += 1;
  if (!c.dmg && !c.block && !c.heal && !c.leak && !c.amount && c.cost > 0) c.cost -= 1;
  return c;
}
export function describe(inst) {
  const c = effective(inst);
  const parts = [];
  if (c.dmg) parts.push(`Deal <b>${c.dmg}</b> damage${c.hits > 1 ? ` <b>${c.hits}</b> times` : ''}${c.target === 'all' ? ' to <b>ALL</b> enemies' : ''}.`);
  if (c.block) parts.push(`Gain <b>${c.block}</b> Block.`);
  if (c.vuln) parts.push(`Apply <b>${c.vuln} Marked</b>${c.target === 'all' ? ' to ALL' : ''} <span class="dim">(takes +50% damage)</span>.`);
  if (c.weak) parts.push(`Apply <b>${c.weak} Jammed</b>${c.target === 'all' ? ' to ALL' : ''} <span class="dim">(deals −25% damage)</span>.`);
  if (c.leak) parts.push(`Apply <b>${c.leak} Leaking</b>${c.target === 'all' ? ' to ALL' : ''} <span class="dim">(damage each turn)</span>.`);
  if (c.strength) parts.push(`Gain <b>${c.strength} Overclock</b> <span class="dim">(+damage)</span>.`);
  if (c.draw) parts.push(`Draw <b>${c.draw}</b> card${c.draw > 1 ? 's' : ''}.`);
  if (c.energy) parts.push(`Gain <b>${c.energy}</b> Energy.`);
  if (c.heal) parts.push(`Heal <b>${c.heal}</b> HP.`);
  if (c.power === 'strength') parts.push(`Power: gain <b>${c.amount} Overclock</b>.`);
  if (c.power === 'thorns') parts.push(`Power: attackers take <b>${c.amount}</b> damage.`);
  if (c.power === 'draw') parts.push(`Power: draw <b>${c.amount}</b> extra card each turn.`);
  if (c.power === 'energy') parts.push(`Power: gain <b>${c.amount}</b> extra Energy each turn.`);
  if (c.power === 'regen') parts.push(`Power: heal <b>${c.amount}</b> HP each turn.`);
  if (c.exhaust) parts.push('<b>Exhaust.</b>');
  return parts.join(' ');
}
export function starterDeck() {
  const ids = ['stamp-slam', 'stamp-slam', 'stamp-slam', 'stamp-slam', 'stamp-slam',
    'bubble-wrap', 'bubble-wrap', 'bubble-wrap', 'bubble-wrap', 'priority-post', 'rubber-band'];
  return ids.map((id, i) => ({ uid: i + 1, id, up: false }));
}
