// data-enemies.js — who wants the parcel, and what they telegraph next.
// Intent kinds: attack, block, buff (Overclock), debuff (Jammed/Marked on you),
// leak (Leaking on you), heal. The badge over each enemy shows it before it lands.
export const ENEMIES = {
  asteroid: { name: 'Grumpy Asteroid', icon: '🪨', hue: 28, hp: [26, 34], moves: [
    { kind: 'attack', dmg: 8, w: 3 }, { kind: 'attack', dmg: 5, hits: 2, w: 2 }, { kind: 'block', amt: 9, w: 1 }] },
  customs: { name: 'Customs Bot 9000', icon: '🤖', hue: 210, hp: [30, 40], moves: [
    { kind: 'attack', dmg: 7, w: 3 }, { kind: 'debuff', weak: 2, w: 2 }, { kind: 'block', amt: 11, w: 2 }, { kind: 'buff', str: 2, w: 1 }] },
  parrot: { name: 'Pirate Parrot', icon: '🦜', hue: 140, hp: [22, 30], moves: [
    { kind: 'attack', dmg: 4, hits: 3, w: 3 }, { kind: 'attack', dmg: 11, w: 2 }, { kind: 'buff', str: 2, w: 1 }] },
  gremlin: { name: 'Mail Gremlin', icon: '👺', hue: 280, hp: [20, 28], moves: [
    { kind: 'attack', dmg: 6, w: 3 }, { kind: 'leak', amt: 3, w: 2 }, { kind: 'debuff', vuln: 1, w: 1 }] },
  sorter: { name: 'Rogue Sorting Arm', icon: '🦾', hue: 190, hp: [34, 44], moves: [
    { kind: 'attack', dmg: 10, w: 3 }, { kind: 'attack', dmg: 6, hits: 2, w: 2 }, { kind: 'block', amt: 12, w: 1 }] },
  crab: { name: 'Comet Crab', icon: '🦀', hue: 8, hp: [38, 48], moves: [
    { kind: 'attack', dmg: 12, w: 3 }, { kind: 'block', amt: 14, w: 2 }, { kind: 'attack', dmg: 7, hits: 2, w: 2 }] },
  satellite: { name: 'Junk Satellite', icon: '🛰', hue: 230, hp: [28, 38], moves: [
    { kind: 'attack', dmg: 9, w: 3 }, { kind: 'debuff', weak: 1, vuln: 1, w: 2 }, { kind: 'heal', amt: 8, w: 1 }] },
  moth: { name: 'Void Moth', icon: '🦋', hue: 315, hp: [24, 32], moves: [
    { kind: 'leak', amt: 4, w: 2 }, { kind: 'attack', dmg: 8, w: 3 }, { kind: 'buff', str: 3, w: 1 }] },
  // elites
  postage: { name: 'Captain Postage Due', icon: '🎩', hue: 45, hp: [78, 88], elite: true, moves: [
    { kind: 'attack', dmg: 14, w: 3 }, { kind: 'attack', dmg: 7, hits: 3, w: 2 },
    { kind: 'buff', str: 3, w: 2 }, { kind: 'block', amt: 16, w: 1 }] },
  shredder: { name: 'The Shredder', icon: '⚙️', hue: 0, hp: [70, 82], elite: true, moves: [
    { kind: 'attack', dmg: 6, hits: 4, w: 3 }, { kind: 'attack', dmg: 17, w: 2 }, { kind: 'debuff', vuln: 2, w: 1 }] },
  // boss
  undeliverable: { name: 'THE UNDELIVERABLE', icon: '📦', hue: 265, hp: [165, 175], boss: true, moves: [
    { kind: 'attack', dmg: 16, w: 3 }, { kind: 'attack', dmg: 9, hits: 3, w: 2 },
    { kind: 'buff', str: 3, w: 2 }, { kind: 'block', amt: 22, w: 1 },
    { kind: 'debuff', weak: 2, vuln: 1, w: 1 }, { kind: 'leak', amt: 5, w: 1 }] },
};
export const RELICS = [
  { id: 'golden-stamp', name: 'Golden Stamp', icon: '★', text: '+1 Energy on the first turn of each combat.' },
  { id: 'padded-envelope', name: 'Padded Envelope', icon: '✉', text: 'Heal 4 HP after every combat.' },
  { id: 'espresso-thermos', name: 'Espresso Thermos', icon: '☕', text: 'Draw 2 extra cards on the first turn.' },
  { id: 'magnet-glove', name: 'Magnet Glove', icon: '🧲', text: '+15 gold after every combat.' },
  { id: 'reinforced-satchel', name: 'Reinforced Satchel', icon: '🎒', text: '+12 Max HP, and heal 12.' },
  { id: 'rubber-duck', name: 'Lucky Rubber Duck', icon: '🦆', text: 'Start each combat with 9 Block.' },
  { id: 'coupon-book', name: 'Coupon Book', icon: '🎟', text: 'Shop prices are 25% off.' },
  { id: 'spare-battery', name: 'Spare Battery', icon: '🔋', text: '+1 Energy every 3rd turn.' },
  { id: 'thorned-twine', name: 'Thorned Twine', icon: '✺', text: 'Attackers take 3 damage.' },
  { id: 'lucky-clover', name: 'Four-Leaf Postcard', icon: '🍀', text: 'Card rewards offer a 4th choice.' },
  { id: 'jetpack', name: 'Pocket Jetpack', icon: '🚀', text: 'Start each combat with 1 Overclock.' },
  { id: 'insurance-policy', name: 'Full Insurance', icon: '☂', text: 'Rest sites heal 50% more.' },
];
export const SNACKS = [
  { id: 'energy-bar', name: 'Energy Bar', icon: '🍫', text: 'Gain 2 Energy.' },
  { id: 'bandage', name: 'Space Bandage', icon: '🩹', text: 'Heal 12 HP.' },
  { id: 'chili', name: 'Chili Sauce', icon: '🌶', text: 'Deal 8 damage to ALL enemies.' },
  { id: 'shield-soda', name: 'Shield Soda', icon: '🥤', text: 'Gain 12 Block.' },
];
export function intentLabel(m, str = 0) {
  if (!m) return '';
  if (m.kind === 'attack') return `⚔ ${m.dmg + str}${m.hits > 1 ? `×${m.hits}` : ''}`;
  if (m.kind === 'block') return `🛡 ${m.amt}`;
  if (m.kind === 'buff') return `▲ +${m.str} Overclock`;
  if (m.kind === 'debuff') return `≋ ${[m.weak ? `${m.weak} Jammed` : '', m.vuln ? `${m.vuln} Marked` : ''].filter(Boolean).join(' + ')}`;
  if (m.kind === 'leak') return `💧 ${m.amt} Leaking`;
  if (m.kind === 'heal') return `✚ heal ${m.amt}`;
  return m.kind;
}
export function intentTitle(m) {
  return { attack: 'Intends to attack you', block: 'Intends to gain Block', buff: 'Intends to power up',
    debuff: 'Intends to hinder you', leak: 'Intends to make you Leaking', heal: 'Intends to heal' }[m?.kind] || '';
}
