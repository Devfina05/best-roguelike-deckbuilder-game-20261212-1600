// combat.js — turns, energy, intents, statuses, and what a card actually does.
import { G, hasRelic, logLine, rollRewardCards, rollRelic, rollSnack } from './state.js';
import { effective } from './data-cards.js';
import { ENEMIES } from './data-enemies.js';
import { sfx } from './audio.js';

const NORMAL = ['asteroid', 'customs', 'parrot', 'gremlin', 'sorter', 'crab', 'satellite', 'moth'];
let enemyUid = 0;
export function floater(target, text, cls = '') {
  G.floaters.push({ id: Math.random().toString(36).slice(2), target, text, cls });
  setTimeout(() => { G.floaters = G.floaters.filter((f) => f.text !== text || f.target !== target); }, 1100);
}
function pickIntent(e) {
  const total = e.moves.reduce((s, m) => s + m.w, 0);
  let roll = G.rng.next() * total;
  for (const m of e.moves) { roll -= m.w; if (roll <= 0) return { ...m }; }
  return { ...e.moves[0] };
}
function makeEnemy(kind, floor) {
  const base = ENEMIES[kind];
  const scale = 1 + floor * 0.07;
  const hp = Math.round(G.rng.int(base.hp[0], base.hp[1]) * (base.boss || base.elite ? 1 : scale));
  const e = { uid: ++enemyUid, kind, name: base.name, icon: base.icon, hue: base.hue,
    hp, maxHp: hp, block: 0, str: 0, vuln: 0, weak: 0, leak: 0, moves: base.moves, intent: null, elite: !!base.elite, boss: !!base.boss };
  e.intent = pickIntent(e);
  return e;
}
export function encounterFor(node) {
  if (node.type === 'boss') return [makeEnemy('undeliverable', node.floor)];
  if (node.type === 'elite') return [makeEnemy(G.rng.pick(['postage', 'shredder']), node.floor),
    ...(G.rng.chance(0.5) ? [makeEnemy(G.rng.pick(NORMAL), node.floor)] : [])];
  const count = node.floor === 0 ? 1 : G.rng.int(1, node.floor >= 4 ? 3 : 2);
  return Array.from({ length: count }, () => makeEnemy(G.rng.pick(NORMAL), node.floor));
}
export function startCombat(node) {
  const c = {
    node, enemies: encounterFor(node), turn: 0, energy: 0, maxEnergy: 3,
    block: hasRelic('rubber-duck') ? 9 : 0, str: hasRelic('jetpack') ? 1 : 0,
    vuln: 0, weak: 0, leak: 0, thorns: hasRelic('thorned-twine') ? 3 : 0,
    powers: { draw: 0, energy: 0, regen: 0 },
    drawPile: G.rng.shuffle(G.deck), hand: [], discard: [], exhausted: [],
    selectedTarget: null, busy: false, over: false, lastHit: null,
  };
  c.selectedTarget = c.enemies[0].uid;
  G.combat = c;
  G.screen = 'combat';
  logLine(`${c.enemies.map((e) => e.name).join(' + ')} block${c.enemies.length > 1 ? '' : 's'} the route!`);
  beginPlayerTurn(true);
}
export function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = G.rng.shuffle(c.discard); c.discard = [];
      logLine('Discard pile shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
}
function beginPlayerTurn(first = false) {
  const c = G.combat;
  c.turn++; G.stats.turns++;
  if (!first) c.block = 0;
  c.energy = c.maxEnergy + c.powers.energy
    + (first && hasRelic('golden-stamp') ? 1 : 0)
    + (c.turn % 3 === 0 && hasRelic('spare-battery') ? 1 : 0);
  if (c.powers.regen) { G.hp = Math.min(G.maxHp, G.hp + c.powers.regen); floater('player', `+${c.powers.regen} HP`, 'heal'); }
  if (c.leak > 0) { damagePlayer(c.leak, true); c.leak = Math.max(0, c.leak - 1); if (checkEnd()) return; }
  drawCards(5 + c.powers.draw + (first && hasRelic('espresso-thermos') ? 2 : 0));
  sfx.draw();
}
export function aliveEnemies() { return G.combat.enemies.filter((e) => e.hp > 0); }
function damageEnemy(e, raw) {
  const c = G.combat;
  let dmg = raw + c.str;
  if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked;
  const dealt = dmg - blocked;
  e.hp -= dealt;
  G.stats.damageDealt += dealt;
  c.lastHit = e.uid;
  floater(`e${e.uid}`, dealt > 0 ? `-${dealt}` : 'BLOCKED', dealt >= 14 ? 'big' : '');
  if (e.hp <= 0) { G.stats.kills++; logLine(`${e.name} is delivered into defeat.`); }
  return dealt;
}
export function damagePlayer(raw, ignoreBlock = false) {
  const c = G.combat;
  let dmg = Math.max(0, raw);
  if (!ignoreBlock) { const blocked = Math.min(c.block, dmg); c.block -= blocked; dmg -= blocked; }
  G.hp -= dmg;
  floater('player', dmg > 0 ? `-${dmg}` : 'BLOCKED', dmg >= 12 ? 'big hurt' : 'hurt');
  if (dmg > 0) sfx.hurt(); else sfx.block();
  return dmg;
}
export function canPlay(inst) {
  const c = G.combat;
  return c && !c.busy && !c.over && effective(inst).cost <= c.energy;
}
export function playCard(uid) {
  const c = G.combat;
  const idx = c.hand.findIndex((h) => h.uid === uid);
  if (idx < 0 || c.busy || c.over) return false;
  const inst = c.hand[idx];
  const card = effective(inst);
  if (card.cost > c.energy) { G.message = 'Not enough Energy for that card.'; return false; }
  let target = aliveEnemies().find((e) => e.uid === c.selectedTarget) || aliveEnemies()[0];
  c.energy -= card.cost;
  c.hand.splice(idx, 1);
  G.stats.cards++;
  G.message = '';
  sfx.card();
  const targets = card.target === 'all' ? aliveEnemies() : card.target === 'enemy' ? [target].filter(Boolean) : [];
  if (card.dmg) {
    for (const t of targets) for (let h = 0; h < (card.hits || 1); h++) if (t.hp > 0) damageEnemy(t, card.dmg);
    if (card.dmg >= 14) sfx.bigHit(); else sfx.hit();
  }
  for (const t of targets) {
    if (card.vuln) t.vuln += card.vuln;
    if (card.weak) t.weak += card.weak;
    if (card.leak) t.leak += card.leak;
  }
  if (card.block) { c.block += card.block; floater('player', `+${card.block} Block`, 'block'); sfx.block(); }
  if (card.strength) c.str += card.strength;
  if (card.heal) { G.hp = Math.min(G.maxHp, G.hp + card.heal); floater('player', `+${card.heal} HP`, 'heal'); }
  if (card.energy) c.energy += card.energy;
  if (card.power) {
    if (card.power === 'strength') c.str += card.amount;
    else if (card.power === 'thorns') c.thorns += card.amount;
    else c.powers[card.power] += card.amount;
    sfx.power();
    logLine(`${card.displayName} is in effect for this combat.`);
  }
  if (card.draw) drawCards(card.draw);
  (card.exhaust || card.type === 'Power' ? c.exhausted : c.discard).push(inst);
  logLine(`Played ${card.displayName}.`);
  const next = aliveEnemies()[0];
  if (next) c.selectedTarget = next.uid;
  checkEnd();
  return true;
}
export function useSnack(i) {
  const c = G.combat;
  if (!c || c.busy || c.over || !G.snacks[i]) return;
  const [snack] = G.snacks.splice(i, 1);
  if (snack.id === 'energy-bar') c.energy += 2;
  if (snack.id === 'bandage') G.hp = Math.min(G.maxHp, G.hp + 12);
  if (snack.id === 'shield-soda') c.block += 12;
  if (snack.id === 'chili') for (const e of aliveEnemies()) damageEnemy(e, 8 - c.str); // flat 8, no Overclock bonus
  floater('player', snack.name, 'heal');
  sfx.coin();
  checkEnd();
}
function enemyAct(e) {
  const c = G.combat; const m = e.intent;
  if (e.leak > 0) { e.hp -= e.leak; floater(`e${e.uid}`, `-${e.leak} leak`, 'leak'); e.leak = Math.max(0, e.leak - 1);
    if (e.hp <= 0) { G.stats.kills++; logLine(`${e.name} springs its final leak.`); return; } }
  e.block = 0;
  if (m.kind === 'attack') {
    for (let h = 0; h < (m.hits || 1); h++) {
      let dmg = m.dmg + e.str;
      if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
      if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
      damagePlayer(dmg);
      if (c.thorns > 0 && e.hp > 0) { e.hp -= c.thorns; floater(`e${e.uid}`, `-${c.thorns} thorns`, ''); if (e.hp <= 0) G.stats.kills++; }
      if (G.hp <= 0) return;
    }
    logLine(`${e.name} attacks.`);
  } else if (m.kind === 'block') { e.block += m.amt; floater(`e${e.uid}`, `+${m.amt} Block`, 'block'); }
  else if (m.kind === 'buff') { e.str += m.str; floater(`e${e.uid}`, `+${m.str} Overclock`, 'buff'); logLine(`${e.name} powers up.`); }
  else if (m.kind === 'debuff') { if (m.weak) c.weak += m.weak; if (m.vuln) c.vuln += m.vuln; floater('player', 'Hindered!', 'hurt'); }
  else if (m.kind === 'leak') { c.leak += m.amt; floater('player', `+${m.amt} Leaking`, 'leak'); }
  else if (m.kind === 'heal') { e.hp = Math.min(e.maxHp, e.hp + m.amt); floater(`e${e.uid}`, `+${m.amt} HP`, 'heal'); }
  if (e.vuln > 0) e.vuln--;
  if (e.weak > 0) e.weak--;
  e.intent = pickIntent(e);
}
export function endTurn(render) {
  const c = G.combat;
  if (!c || c.busy || c.over) return;
  c.busy = true;
  c.discard.push(...c.hand); c.hand = [];
  if (c.vuln > 0) c.vuln--;
  if (c.weak > 0) c.weak--;
  sfx.turn();
  render();
  const queue = aliveEnemies();
  let i = 0;
  const step = () => {
    if (G.hp <= 0 || !aliveEnemies().length) { c.busy = false; checkEnd(); render(); return; }
    if (i >= queue.length) { c.busy = false; beginPlayerTurn(); checkEnd(); render(); return; }
    const e = queue[i++];
    if (e.hp > 0) enemyAct(e);
    render();
    setTimeout(step, 520);
  };
  setTimeout(step, 420);
}
export function checkEnd() {
  const c = G.combat;
  if (!c || c.over) return c?.over;
  if (G.hp <= 0) {
    G.hp = 0; c.over = true; G.screen = 'over'; sfx.lose();
    return true;
  }
  if (!aliveEnemies().length) {
    c.over = true;
    const node = c.node;
    let gold = node.type === 'boss' ? 150 : node.type === 'elite' ? G.rng.int(55, 80) : G.rng.int(18, 38);
    if (hasRelic('magnet-glove')) gold += 15;
    G.gold += gold; G.stats.goldEarned += gold;
    if (hasRelic('padded-envelope')) G.hp = Math.min(G.maxHp, G.hp + 4);
    G.reward = {
      gold, nodeType: node.type,
      cards: rollRewardCards(hasRelic('lucky-clover') ? 4 : 3),
      relic: node.type === 'elite' || node.type === 'boss' ? rollRelic() : null,
      snack: G.rng.chance(0.35) ? rollSnack() : null,
      taken: false,
    };
    G.screen = node.type === 'boss' ? 'victory' : 'reward';
    sfx.win(); sfx.coin();
    return true;
  }
  return false;
}
