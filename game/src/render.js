// render.js — every screen as DOM: title, star-chart map, combat, rewards, rest, shop, events.
import { G, hasRelic, availableNodes, nodeById } from './state.js';
import { effective, describe, CARD_BY_ID } from './data-cards.js';
import { intentLabel, intentTitle } from './data-enemies.js';
import { canPlay, aliveEnemies } from './combat.js';
import { isMuted } from './audio.js';

const NODE_META = {
  battle: { icon: '⚔', label: 'Battle' }, elite: { icon: '☠', label: 'Elite' },
  rest: { icon: '☕', label: 'Rest Stop' }, shop: { icon: '🛒', label: 'Shop' },
  event: { icon: '✦', label: 'Mystery' }, treasure: { icon: '🎁', label: 'Treasure' },
  boss: { icon: '📦', label: 'THE UNDELIVERABLE' },
};
export function cardHtml(inst, opts = {}) {
  const c = effective(inst);
  const playable = opts.inHand ? canPlay(inst) : true;
  return `<button class="card rarity-${c.rarity} type-${c.type.toLowerCase()} ${playable ? '' : 'unplayable'}"
    style="--i:${opts.i ?? 0};--n:${opts.n ?? 1}" data-action="${opts.action || 'play-card'}" data-arg="${inst.uid}"
    ${opts.disabled ? 'disabled' : ''} title="${c.flavor}">
    <span class="card-cost">${c.cost}</span>
    <span class="card-name">${c.displayName}</span>
    <span class="card-art">${c.icon}</span>
    <span class="card-type">${c.type} · ${c.rarity}${c.target === 'all' ? ' · ALL' : ''}</span>
    <span class="card-text">${describe(inst)}</span>
    ${opts.key ? `<span class="card-key">${opts.key}</span>` : ''}
    ${opts.price !== undefined ? `<span class="card-price">◉ ${opts.price} gold</span>` : ''}
  </button>`;
}
function hud() {
  if (['title'].includes(G.screen)) return '';
  const snacks = G.snacks.map((s, i) =>
    `<button class="snack" data-action="snack" data-arg="${i}" title="${s.name}: ${s.text} (combat only)">${s.icon}</button>`).join('');
  const relics = G.relics.map((r) => `<span class="relic" title="${r.name}: ${r.text}">${r.icon}</span>`).join('');
  return `<header id="hud">
    <span class="hud-brand">📬 ORBITAL POST</span>
    <span class="hud-hp" title="Hull integrity">♥ ${G.hp}/${G.maxHp}</span>
    <span class="hud-bar"><span style="width:${Math.max(0, G.hp / G.maxHp * 100)}%"></span></span>
    <span title="Gold">◉ ${G.gold}</span>
    <span title="Route progress">🗺 ${G.floor < 0 ? 'Depot' : `Stop ${G.floor + 1}/10`}</span>
    <span class="hud-relics">${relics || '<span class="dim">no relics yet</span>'}</span>
    <span class="hud-snacks">${snacks}</span>
    <span class="hud-spacer"></span>
    <button data-action="deck" title="View your deck (D)">🂠 Deck ${G.deck.length}</button>
    <button data-action="help" title="How to play (H)">? Help</button>
    <button data-action="mute" title="Sound on/off">${isMuted() ? '🔇' : '🔊'}</button>
    <button data-action="pause" title="Pause (Esc)">❚❚</button>
  </header>`;
}
function floatersFor(target) {
  return G.floaters.filter((f) => f.target === target)
    .map((f) => `<span class="floater ${f.cls}">${f.text}</span>`).join('');
}
function statusChips(o) {
  const chips = [];
  if (o.block) chips.push(`<span class="chip block">🛡 ${o.block} Block</span>`);
  if (o.str) chips.push(`<span class="chip buff">▲ ${o.str} Overclock</span>`);
  if (o.vuln) chips.push(`<span class="chip debuff">◎ ${o.vuln} Marked</span>`);
  if (o.weak) chips.push(`<span class="chip debuff">≋ ${o.weak} Jammed</span>`);
  if (o.leak) chips.push(`<span class="chip leak">💧 ${o.leak} Leaking</span>`);
  if (o.thorns) chips.push(`<span class="chip buff">✺ ${o.thorns} Thorns</span>`);
  return chips.join('');
}
function titleScreen() {
  return `<main class="screen title-screen">
    <div class="title-art" aria-hidden="true">
      <span class="planet p1"></span><span class="planet p2"></span><span class="planet p3"></span>
      <span class="courier">🧑‍🚀</span><span class="parcel">📦</span><span class="trail"></span>
    </div>
    <h1>ORBITAL<span>POST</span></h1>
    <p class="tagline">One courier. One parcel. Ten stops of hostile space.<br>
    Build a deck of stamps, tape and orbital drops — and deliver what <b>THE UNDELIVERABLE</b> swears cannot be delivered.</p>
    <div class="title-actions">
      <button class="btn primary big" data-action="start">▶ Start the Route</button>
      <button class="btn big" data-action="help">How to Play</button>
    </div>
    <div class="title-features">
      <span>🃏 34 cards to draft</span><span>🗺 Branching star chart</span><span>☠ Elites &amp; a boss</span>
      <span>★ 12 relics</span><span>⌨ Keys 1–9, Space ends turn</span><span>🎲 Seed ${G.seed}</span>
    </div>
    <p class="dim small">A complete original roguelike deckbuilder. No network, no downloads — just you and the mail.</p>
  </main>`;
}
function mapScreen() {
  const avail = new Set(availableNodes().map((n) => n.id));
  const lines = G.map.flatMap((n) => n.next.map((id) => {
    const t = nodeById(id);
    const walked = G.visited.has(n.id) && G.visited.has(id);
    const open = n.id === G.current && avail.has(id) || (!G.current && n.floor === 0);
    return `<line x1="${n.x}" y1="${n.y}" x2="${t.x}" y2="${t.y}" class="${walked ? 'walked' : open ? 'open' : ''}"/>`;
  })).join('');
  const nodes = G.map.map((n) => {
    const meta = NODE_META[n.type];
    const state = n.id === G.current ? 'current' : G.visited.has(n.id) ? 'visited' : avail.has(n.id) ? 'available' : 'locked';
    return `<button class="map-node ${n.type} ${state}" style="left:${n.x}%;top:${n.y}%"
      data-action="node" data-arg="${n.id}" ${state === 'available' ? '' : 'disabled'}
      title="${meta.label}${state === 'available' ? ' — click to travel' : ''}">
      <span class="node-icon">${meta.icon}</span><span class="node-label">${n.type === 'boss' ? 'BOSS' : meta.label}</span>
    </button>`;
  }).join('');
  return `<main class="screen map-screen">
    <h2>🗺 The Star Chart — choose your next stop</h2>
    <p class="dim">Every route ends at the boss. Elites guard relics, rest stops mend hulls, shops sell power.
    ${G.current ? '' : 'Pick a glowing first stop to begin.'}</p>
    <div class="map-board">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>
      <span class="depot" style="left:2.2%;top:50%">🏠<small>Depot</small></span>
      ${nodes}
    </div>
    <div class="map-legend">${Object.values(NODE_META).map((m) => `<span>${m.icon} ${m.label}</span>`).join('')}</div>
  </main>`;
}
function combatScreen() {
  const c = G.combat;
  const enemies = c.enemies.map((e) => `
    <div class="enemy ${e.hp <= 0 ? 'dead' : ''} ${c.selectedTarget === e.uid && e.hp > 0 ? 'targeted' : ''} ${c.lastHit === e.uid ? 'hit' : ''}"
      style="--hue:${e.hue}" data-action="target" data-arg="${e.uid}" title="Click to target ${e.name}">
      ${e.hp > 0 ? `<div class="intent intent-${e.intent.kind}" title="${intentTitle(e.intent)}">${intentLabel(e.intent, e.str)}</div>` : ''}
      <div class="enemy-art">${e.icon}</div>
      <div class="enemy-name">${e.elite ? '☠ ' : ''}${e.name}</div>
      <div class="hpbar"><span style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></span><b>${Math.max(0, e.hp)}/${e.maxHp}</b></div>
      <div class="chips">${statusChips(e)}</div>
      ${floatersFor(`e${e.uid}`)}
    </div>`).join('');
  const hand = c.hand.map((inst, i) => cardHtml(inst, { inHand: true, i, n: c.hand.length, key: i + 1 })).join('');
  return `<main class="screen combat-screen">
    <section class="battlefield">
      <div class="player-panel">
        <div class="player-art">🧑‍🚀<span class="player-parcel">📦</span></div>
        <div class="enemy-name">You, the Courier</div>
        <div class="hpbar player"><span style="width:${Math.max(0, G.hp / G.maxHp * 100)}%"></span><b>♥ ${G.hp}/${G.maxHp}</b></div>
        <div class="chips">${statusChips(c) || '<span class="chip dim">no effects</span>'}</div>
        ${floatersFor('player')}
      </div>
      <div class="enemies">${enemies}</div>
      <aside class="combat-log"><h3>Route log</h3>${G.log.map((l) => `<p>${l}</p>`).join('')}</aside>
    </section>
    <section class="hand-row">
      <div class="pile" title="Cards left to draw">🂠<b>${c.drawPile.length}</b><small>Draw pile</small></div>
      <div class="energy-orb" title="Energy: spend it on cards, refills each turn">⚡<b>${c.energy}/${c.maxEnergy + c.powers.energy}</b><small>Energy</small></div>
      <div class="hand">${hand || '<p class="dim hand-empty">Hand empty — end your turn.</p>'}</div>
      <div class="turn-box">
        <div class="turn-label">Turn ${c.turn}${c.busy ? ' · enemy phase…' : ''}</div>
        <button class="btn primary end-turn" data-action="end-turn" ${c.busy ? 'disabled' : ''}>End Turn ⏎</button>
        <small class="dim">Space · click enemy to target · 1–9 play card</small>
      </div>
      <div class="pile" title="Discarded and exhausted cards">♻<b>${c.discard.length}</b><small>Discard</small><small class="dim">${c.exhausted.length} exhausted</small></div>
    </section>
    ${G.message ? `<div class="toast">${G.message}</div>` : ''}
  </main>`;
}
function rewardScreen() {
  const r = G.reward;
  return `<main class="screen panel-screen">
    <h2>🎉 Delivered! ${r.nodeType === 'elite' ? 'Elite defeated' : 'Route cleared'}</h2>
    <p class="loot-line">◉ <b>+${r.gold} gold</b>
      ${r.relic ? ` · ★ Relic: <b>${r.relic.icon} ${r.relic.name}</b> — ${r.relic.text}` : ''}
      ${r.snack ? ` · Snack found: <b>${r.snack.icon} ${r.snack.name}</b>` : ''}</p>
    <p>Choose <b>one card</b> to add to your deck (${G.deck.length} cards), or skip to keep it lean:</p>
    <div class="card-row">${r.cards.map((inst, i) => cardHtml(inst, { action: 'reward-card', i, n: r.cards.length })).join('')}</div>
    <button class="btn" data-action="reward-skip">Skip — no card, thanks</button>
  </main>`;
}
function restScreen() {
  const healAmt = Math.round(G.maxHp * 0.3 * (hasRelic('insurance-policy') ? 1.5 : 1));
  return `<main class="screen panel-screen">
    <div class="big-icon">☕</div><h2>Rest Stop — “The Last Café Before the Void”</h2>
    <p>The barista has seen couriers like you. The barista has buried couriers like you.</p>
    <div class="choice-row">
      <button class="btn primary big" data-action="rest-heal">♥ Rest &amp; Repair<br><small>Heal ${healAmt} HP (now ${G.hp}/${G.maxHp})</small></button>
      <button class="btn big" data-action="rest-upgrade">▲ Tune the Deck<br><small>Upgrade one card permanently</small></button>
    </div>
  </main>`;
}
function shopScreen() {
  const s = G.shop;
  return `<main class="screen panel-screen shop-screen">
    <h2>🛒 Duty-Free Dimension — you have ◉ ${G.gold} gold</h2>
    <div class="card-row">${s.cards.map((item, i) => item.sold
      ? '<div class="sold-slot">SOLD</div>'
      : cardHtml(item.inst, { action: 'shop-card', i, n: 3, price: item.price, disabled: G.gold < item.price })).join('')}</div>
    <div class="choice-row">
      ${s.relic && !s.relic.sold ? `<button class="btn" data-action="shop-relic" ${G.gold < s.relic.price ? 'disabled' : ''}>${s.relic.relic.icon} ${s.relic.relic.name} — ◉ ${s.relic.price}<br><small>${s.relic.relic.text}</small></button>` : ''}
      ${!s.snack.sold ? `<button class="btn" data-action="shop-snack" ${G.gold < s.snack.price ? 'disabled' : ''}>${s.snack.snack.icon} ${s.snack.snack.name} — ◉ ${s.snack.price}<br><small>${s.snack.snack.text}</small></button>` : ''}
      ${!s.removed ? `<button class="btn" data-action="shop-remove" ${G.gold < s.removePrice ? 'disabled' : ''}>🗑 Card Removal — ◉ ${s.removePrice}<br><small>Remove one card from your deck</small></button>` : ''}
      <button class="btn primary" data-action="leave">Leave the shop →</button>
    </div>
  </main>`;
}
function eventScreen() {
  const ev = G.event;
  return `<main class="screen panel-screen">
    <div class="big-icon">${ev.icon}</div><h2>${ev.title}</h2><p class="event-text">${ev.text}</p>
    ${G.message ? `<p class="event-result">${G.message}</p><button class="btn primary big" data-action="leave">Continue the route →</button>`
      : `<div class="choice-col">${ev.choices.map((ch, i) =>
        `<button class="btn big" data-action="event-choice" data-arg="${i}" ${ch.can && !ch.can() ? 'disabled' : ''}>${ch.label}</button>`).join('')}</div>`}
  </main>`;
}
function treasureScreen() {
  const r = G.reward;
  return `<main class="screen panel-screen">
    <div class="big-icon">🎁</div><h2>A Parcel Nobody Claimed</h2>
    <p class="loot-line">Inside: ◉ <b>+${r.gold} gold</b>${r.relic ? ` and <b>${r.relic.icon} ${r.relic.name}</b> — ${r.relic.text}` : ''}.</p>
    <button class="btn primary big" data-action="leave">Pocket it and move on →</button>
  </main>`;
}
function endScreen(victory) {
  const s = G.stats;
  return `<main class="screen panel-screen end-screen">
    <div class="big-icon">${victory ? '🏆' : '💀'}</div>
    <h2>${victory ? 'DELIVERED. Against all odds, delivered.' : 'The parcel is lost to the void…'}</h2>
    <p>${victory ? 'THE UNDELIVERABLE signs for it with a shaking claw. Somewhere, a bell rings: the route is complete.'
      : `You reached stop ${G.floor + 1} of 10. The next courier will find your stamps scattered among the stars.`}</p>
    <div class="stat-grid">
      <span><b>${s.kills}</b> enemies defeated</span><span><b>${s.cards}</b> cards played</span>
      <span><b>${s.turns}</b> turns taken</span><span><b>${s.damageDealt}</b> damage dealt</span>
      <span><b>${G.deck.length}</b> cards in final deck</span><span><b>${G.relics.length}</b> relics carried</span>
      <span><b>◉ ${G.gold}</b> gold in pocket</span><span><b>Seed ${G.seed}</b></span>
    </div>
    <div class="title-actions">
      <button class="btn primary big" data-action="start">▶ New Route</button>
      <button class="btn big" data-action="title">Title Screen</button>
    </div>
  </main>`;
}
function overlayHtml() {
  const o = G.overlay;
  if (!o) return '';
  if (o === 'help') return `<div class="overlay"><div class="sheet">
    <h2>How to Play</h2>
    <p><b>Goal:</b> cross the star chart and defeat <b>THE UNDELIVERABLE</b> at the final stop.</p>
    <ul>
      <li>Each turn you draw <b>5 cards</b> and get <b>3 Energy ⚡</b>. Click a card (or press <b>1–9</b>) to play it; click an enemy to target it.</li>
      <li>The badge over each enemy is its <b>intent</b> — what it will do after you end your turn (<b>Space</b>). Block the big hits, race the buffers.</li>
      <li><b>Block 🛡</b> absorbs damage and fades next turn. <b>Marked</b> takes +50% damage, <b>Jammed</b> deals −25%, <b>Leaking</b> bleeds each turn, <b>Overclock</b> adds damage.</li>
      <li>Win fights to draft new cards. Elites and treasure grant <b>relics</b> with permanent powers. Rest, shop, and gamble at mystery stops.</li>
      <li>Snacks (top bar) are one-use boosts in combat. <b>D</b> views your deck, <b>Esc</b> pauses.</li>
    </ul>
    <button class="btn primary" data-action="close-overlay">Got it — back to the mail</button></div></div>`;
  if (o === 'pause') return `<div class="overlay"><div class="sheet center">
    <h2>❚❚ Paused</h2><p class="dim">The parcel waits. It is patient. It has waited eons.</p>
    <div class="choice-col">
      <button class="btn primary big" data-action="close-overlay">Resume</button>
      <button class="btn big" data-action="start">Restart this seed</button>
      <button class="btn big" data-action="title">Abandon route (title)</button>
    </div></div></div>`;
  const kind = typeof o === 'object' ? o.kind : o;
  if (kind === 'deck' || kind === 'upgrade' || kind === 'remove') {
    const title = kind === 'deck' ? `🂠 Your Deck (${G.deck.length} cards)`
      : kind === 'upgrade' ? '▲ Choose a card to upgrade' : '🗑 Choose a card to remove';
    const cards = [...G.deck].sort((a, b) => CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name));
    return `<div class="overlay"><div class="sheet wide"><h2>${title}</h2>
      <div class="deck-grid">${cards.map((inst) => cardHtml(inst, {
        action: kind === 'deck' ? 'noop' : 'pick-card',
        disabled: kind === 'upgrade' && inst.up,
      })).join('')}</div>
      ${kind === 'deck' ? '<button class="btn primary" data-action="close-overlay">Close (Esc)</button>' : ''}
    </div></div>`;
  }
  return '';
}
export function render() {
  const screens = { title: titleScreen, map: mapScreen, combat: combatScreen, reward: rewardScreen,
    rest: restScreen, shop: shopScreen, event: eventScreen, treasure: treasureScreen,
    over: () => endScreen(false), victory: () => endScreen(true) };
  document.getElementById('app').innerHTML = hud() + (screens[G.screen]?.() || titleScreen()) + overlayHtml();
  const status = document.getElementById('status');
  if (status) status.textContent = G.screen === 'combat' && G.combat
    ? `Turn ${G.combat.turn}. Energy ${G.combat.energy}. ${aliveEnemies().length} enemies remain. HP ${G.hp} of ${G.maxHp}.`
    : `Orbital Post, ${G.screen} screen.`;
}
