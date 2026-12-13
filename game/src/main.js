// main.js — boot, input (mouse + keyboard), screen routing, and screenshot setups.
import { G, newRun, availableNodes, nodeById, makeShop, rollEvent, rollRelic, gainRelic, heal, logLine } from './state.js';
import { startCombat, playCard, endTurn, useSnack } from './combat.js';
import { render } from './render.js';
import { seedFromUrl, makeRng } from './rng.js';
import { sfx, toggleMute } from './audio.js';
import { RELICS } from './data-enemies.js';

const params = new URLSearchParams(location.search);
const urlSeed = params.has('seed') ? seedFromUrl() : null;
G.seed = urlSeed ?? seedFromUrl();

// --- starfield backdrop ---
const canvas = document.getElementById('stars');
const ctx = canvas.getContext('2d');
let stars = [];
function sizeStars() {
  canvas.width = innerWidth; canvas.height = innerHeight;
  const rng = makeRng(424242);
  stars = Array.from({ length: 220 }, () => ({ x: rng.next() * canvas.width, y: rng.next() * canvas.height,
    r: rng.next() * 1.7 + 0.3, p: rng.next() * Math.PI * 2, s: 0.4 + rng.next() }));
}
addEventListener('resize', sizeStars); sizeStars();
(function twinkle(t) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const st of stars) {
    ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t / 1400 * st.s + st.p));
    ctx.fillStyle = '#e8e2ff';
    ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(twinkle);
})(0);

// --- routing ---
function enterNode(id) {
  const node = nodeById(id);
  if (!node || !availableNodes().some((n) => n.id === id)) return;
  G.current = id; G.visited.add(id); G.floor = node.floor; G.message = '';
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node);
  else if (node.type === 'rest') G.screen = 'rest';
  else if (node.type === 'shop') { G.shop = makeShop(); G.screen = 'shop'; }
  else if (node.type === 'event') { G.event = rollEvent(); G.screen = 'event'; }
  else if (node.type === 'treasure') {
    const gold = G.rng.int(40, 70); const relic = rollRelic();
    G.gold += gold; gainRelic(relic);
    G.reward = { gold, relic };
    G.screen = 'treasure'; sfx.coin();
  }
  render();
}
function claimReward(cardInst) {
  const r = G.reward;
  if (cardInst) { G.deck.push(cardInst); logLine('Card added to your deck.'); }
  if (r?.relic) gainRelic(r.relic);
  if (r?.snack) G.snacks.push(r.snack);
  G.reward = null; G.screen = 'map'; G.message = '';
}
const actions = {
  start: (arg) => { newRun(arg === 'same' ? G.seed : (urlSeed ?? ((Math.random() * 2 ** 31) >>> 0))); sfx.power(); render(); },
  title: () => { G.screen = 'title'; G.overlay = null; render(); },
  node: (id) => enterNode(id),
  'play-card': (uid) => { if (playCard(Number(uid))) render(); else render(); },
  target: (uid) => { if (G.combat) { G.combat.selectedTarget = Number(uid); sfx.click(); render(); } },
  'end-turn': () => endTurn(render),
  snack: (i) => { useSnack(Number(i)); render(); },
  'reward-card': (uid) => { const inst = G.reward.cards.find((c) => c.uid === Number(uid)); sfx.coin(); claimReward(inst); render(); },
  'reward-skip': () => { claimReward(null); render(); },
  'rest-heal': () => { heal(Math.round(G.maxHp * 0.3 * (G.relics.some((r) => r.id === 'insurance-policy') ? 1.5 : 1))); sfx.power(); G.screen = 'map'; render(); },
  'rest-upgrade': () => { G.overlay = { kind: 'upgrade' }; render(); },
  'shop-card': (uid) => {
    const item = G.shop.cards.find((c) => c.inst.uid === Number(uid));
    if (item && !item.sold && G.gold >= item.price) { G.gold -= item.price; item.sold = true; G.deck.push(item.inst); sfx.coin(); }
    render();
  },
  'shop-relic': () => { const s = G.shop.relic; if (s && !s.sold && G.gold >= s.price) { G.gold -= s.price; s.sold = true; gainRelic(s.relic); sfx.power(); } render(); },
  'shop-snack': () => { const s = G.shop.snack; if (!s.sold && G.gold >= s.price) { G.gold -= s.price; s.sold = true; G.snacks.push(s.snack); sfx.coin(); } render(); },
  'shop-remove': () => { G.overlay = { kind: 'remove' }; render(); },
  'pick-card': (uid) => {
    const kind = G.overlay?.kind;
    const idx = G.deck.findIndex((c) => c.uid === Number(uid));
    if (idx >= 0 && kind === 'upgrade' && !G.deck[idx].up) { G.deck[idx].up = true; G.overlay = null; G.screen = 'map'; sfx.power(); }
    else if (idx >= 0 && kind === 'remove' && G.gold >= G.shop.removePrice) {
      G.gold -= G.shop.removePrice; G.shop.removed = true; G.deck.splice(idx, 1); G.overlay = null; sfx.coin();
    }
    render();
  },
  'event-choice': (i) => { const ch = G.event.choices[Number(i)]; if (ch && (!ch.can || ch.can())) { G.message = ch.run(); sfx.coin(); } render(); },
  leave: () => { G.message = ''; G.screen = 'map'; sfx.click(); render(); },
  deck: () => { G.overlay = { kind: 'deck' }; render(); },
  help: () => { G.overlay = 'help'; render(); },
  pause: () => { G.overlay = 'pause'; render(); },
  mute: () => { toggleMute(); render(); },
  'close-overlay': () => { G.overlay = null; render(); },
  noop: () => {},
};
document.getElementById('app').addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el || el.disabled) return;
  actions[el.dataset.action]?.(el.dataset.arg);
});
addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { G.overlay = G.overlay ? null : (G.screen === 'title' ? null : 'pause'); render(); return; }
  if (G.overlay) return;
  const k = ev.key.toLowerCase();
  if (k === 'd' && G.screen !== 'title') { G.overlay = { kind: 'deck' }; render(); return; }
  if (k === 'h') { G.overlay = 'help'; render(); return; }
  if (G.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); actions.start(); return; }
  if (G.screen !== 'combat' || !G.combat) return;
  if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); endTurn(render); }
  else if (/^[1-9]$/.test(ev.key)) {
    const inst = G.combat.hand[Number(ev.key) - 1];
    if (inst) { playCard(inst.uid); render(); }
  } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight' || ev.key === 'Tab') {
    ev.preventDefault();
    const alive = G.combat.enemies.filter((e) => e.hp > 0);
    if (!alive.length) return;
    let i = alive.findIndex((e) => e.uid === G.combat.selectedTarget);
    i = (i + (ev.key === 'ArrowLeft' ? -1 : 1) + alive.length) % alive.length;
    G.combat.selectedTarget = alive[i].uid; render();
  }
});

// --- deterministic screenshot setups (?shot=combat|map|reward|title&seed=7) ---
function shotSetup(kind) {
  newRun(G.seed);
  G.relics = [RELICS[0], RELICS[5], RELICS[8]].map((r) => ({ ...r }));
  G.snacks = [{ id: 'energy-bar', name: 'Energy Bar', icon: '🍫', text: 'Gain 2 Energy.' },
    { id: 'bandage', name: 'Space Bandage', icon: '🩹', text: 'Heal 12 HP.' }];
  if (kind === 'title') { G.screen = 'title'; return; }
  // walk four stops so the chart shows a travelled route
  for (let step = 0; step < 4; step++) {
    const avail = availableNodes();
    const node = avail[Math.floor(avail.length / 2)];
    G.current = node.id; G.visited.add(node.id); G.floor = node.floor;
  }
  G.hp = 54; G.gold = 168;
  G.deck.push({ uid: 901, id: 'orbital-drop', up: false }, { uid: 902, id: 'leaking-ink', up: true },
    { uid: 903, id: 'confetti-cannon', up: false }, { uid: 904, id: 'overclock', up: false });
  if (kind === 'map') { G.screen = 'map'; return; }
  if (kind === 'reward') {
    G.reward = { gold: 67, nodeType: 'elite',
      cards: [{ uid: 911, id: 'orbital-drop', up: false }, { uid: 912, id: 'double-postage', up: true },
        { uid: 913, id: 'auto-sorter', up: false }],
      relic: { ...RELICS[2] }, snack: { id: 'chili', name: 'Chili Sauce', icon: '🌶', text: 'Deal 8 damage to ALL enemies.' } };
    G.screen = 'reward'; return;
  }
  // combat: a rich mid-run fight — three telegraphed enemies, full hand, effects up
  const node = { id: 'shot', floor: 4, type: 'battle' };
  startCombat(node);
  const c = G.combat;
  const cast = [
    { name: 'Captain Postage Due', icon: '🎩', hue: 45, hp: 61, maxHp: 84, intent: { kind: 'attack', dmg: 14 }, vuln: 2 },
    { name: 'Pirate Parrot', icon: '🦜', hue: 140, hp: 19, maxHp: 27, intent: { kind: 'attack', dmg: 4, hits: 3 }, leak: 4 },
    { name: 'Customs Bot 9000', icon: '🤖', hue: 210, hp: 33, maxHp: 38, intent: { kind: 'buff', str: 2 }, block: 11 },
  ];
  c.enemies = cast.map((e, i) => ({ uid: 500 + i, kind: 'shot', str: 0, weak: 0, vuln: 0, leak: 0, block: 0,
    moves: [], elite: i === 0, boss: false, ...e }));
  c.selectedTarget = 500;
  c.turn = 3; c.energy = 3; c.block = 8; c.str = 1; c.thorns = 3;
  c.hand = [{ uid: 921, id: 'priority-post', up: true }, { uid: 922, id: 'confetti-cannon', up: false },
    { uid: 923, id: 'bubble-wrap', up: false }, { uid: 924, id: 'label-maker', up: false },
    { uid: 925, id: 'heavy-parcel', up: false }];
  c.drawPile = G.deck.slice(0, 9); c.discard = G.deck.slice(0, 5); c.exhausted = [G.deck[0]];
  G.log = ['Played Stamp Slam+ — Captain Postage Due is Marked.',
    'Pirate Parrot is Leaking. It squawks in Morse code.',
    'Customs Bot 9000 demands your paperwork. All of it.'];
  G.screen = 'combat';
}
const shot = params.get('shot');
if (shot) shotSetup(shot);
render();
window.__orbital = { G, newRun, enterNode, playCard, endTurn: () => endTurn(render), render };
