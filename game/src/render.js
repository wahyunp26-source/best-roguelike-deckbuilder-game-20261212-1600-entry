// render.js — turns game state into the stage HTML: title, descent chart,
// combat arena, reward / shop / rest / event screens, deck modal. It only
// reads state; main.js owns every decision and listens for data-action
// clicks bubbling up from here.

import { cardDef, describeCard, RARITY, RELIC_BY_ID, POTION_BY_ID, KEYWORDS } from './cards.js';
import { intentLabel } from './enemies.js';
import { heroArt, enemyArt, cardIcon, NODE_ICONS, NODE_LABELS } from './art.js';
import { canPlay } from './combat.js';
import { reachableNodes, FLOORS, ACTS, actForRow } from './state.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(entry, { small = false, cls = '', action = '', index = '', style = '', unaffordable = false } = {}) {
  const def = cardDef(entry);
  const rarity = RARITY[def.rarity];
  const text = describeCard(def)
    .map((line) => esc(line).replace(/(\d+(?: × \d+)?)/g, '<b>$1</b>'))
    .map((l)=>`<div>${l}</div>`).join('');
  return `<div class="card ${small ? 'small' : ''} ${cls} ${unaffordable ? 'unaffordable' : ''}"
    style="--frame:${rarity.frame};--glowc:${rarity.glow};--hue:${def.hue};${style}"
    ${action ? `data-action="${action}" data-index="${index}"` : ''} title="${esc(def.name)} — ${esc(rarity.label)} ${def.type}">
    <div class="cost">${def.cost}</div>
    <div class="name">${esc(def.name)}</div>
    <div class="art">${cardIcon(def.icon)}</div>
    <div class="ribbon">${def.type}</div>
    <div class="text">${text}</div>
    <div class="rarity-dot">${rarity.label}</div>
  </div>`;
}

function statusChips({ block = 0, str = 0, poison = 0, vuln = 0, weak = 0 }, powers = {}) {
  const chips = [];
  if (block > 0) chips.push(`<span class="chip block" title="Block absorbs damage">🛡️ ${block}</span>`);
  if (str > 0) chips.push(`<span class="chip str" title="Strength: +damage on every hit">💪 ${str}</span>`);
  if (poison > 0) chips.push(`<span class="chip poison" title="Venom: takes this damage each turn">☠️ ${poison}</span>`);
  if (vuln > 0) chips.push(`<span class="chip vuln" title="Exposed: takes 50% more attack damage">🎯 ${vuln}</span>`);
  if (weak > 0) chips.push(`<span class="chip weak" title="Weak: deals 25% less attack damage">💤 ${weak}</span>`);
  if (powers.ironlung) chips.push(`<span class="chip power" title="Iron Lung: +1 Air every turn">🫁 +1⚡</span>`);
  if (powers.secondskin) chips.push(`<span class="chip power" title="Second Skin: Block every turn">🐚 ${powers.secondskin}</span>`);
  if (powers.vaultkey) chips.push(`<span class="chip power" title="Vault Key: 3rd card each turn draws 2">🗝️</span>`);
  if (powers.regen) chips.push(`<span class="chip power" title="Regeneration Rig: heal every turn">💚 +${powers.regen}/turn</span>`);
  if (powers.storm) chips.push(`<span class="chip power" title="Storm Cell: damage ALL every turn">⛈️ ${powers.storm}/turn</span>`);
  if (powers.barnacle) chips.push(`<span class="chip power" title="Barnacle Armour: attackers take damage back">🦔 ${powers.barnacle}</span>`);
  if (powers.interest) chips.push(`<span class="chip power" title="Compound Interest: pearls every turn">🦪 +${powers.interest}/turn</span>`);
  return chips.join('');
}

function hpBar(hp, maxHp) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar"><i style="width:${pct}%"></i><b>❤️ ${hp} / ${maxHp}</b></div>`;
}

export function topbarHtml(app) {
  const run = app.run;
  const relics = run ? run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<div class="relic-chip" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</div>`;
  }).join('') : '';
  const potions = run ? run.potions.map((id, i) => id
    ? `<div class="potion-slot filled" data-action="potion" data-index="${i}" title="${esc(POTION_BY_ID[id].name)} — ${esc(POTION_BY_ID[id].text)}${app.screen === 'combat' ? ' (click to drink)' : ''}">${POTION_BY_ID[id].icon}</div>`
    : `<div class="potion-slot" title="Empty tonic slot"></div>`).join('') : '';
  return `
    <div class="logo">ABYSSAL LEDGER<small>A ROGUELIKE DECKBUILDER DIVE</small></div>
    ${run ? `
      <div class="stat">${hpBar(run.hp, run.maxHp)}</div>
      <div class="stat" title="Pearls — spend them at the Shell Market">🦪 ${run.gold}</div>
      <div class="stat" title="Depth">🌊 <span>${run.floor * 120}<span class="sub"> m</span></span></div>
      <div class="relic-row">${relics}</div>
      <div class="top-spacer"></div>
      <div class="potion-belt">${potions}</div>
      <button class="icon-btn" data-action="deck" title="View your deck (D)">🃏 ${run.deck.length}</button>
    ` : `<div class="top-spacer"></div>${app.best ? `<div class="stat">🏆 <span class="sub">best dive</span> ${app.best}</div>` : ''}`}
    <button class="icon-btn" data-action="help" title="How to play">?</button>
    <button class="icon-btn" data-action="mute" title="Sound on/off (M)">${app.muted ? '🔇' : '🔊'}</button>`;
}

export function titleHtml(app) {
  return `<div class="screen">
    <div class="title-floor"></div>
    <div class="title-wrap">
      <div class="title-left">
        <div class="title-kicker">⚓ ONE DIVER · ONE DECK · NO WAY BUT DOWN ⚓</div>
        <h1 class="display title-name">ABYSSAL<br><em>LEDGER</em></h1>
        <p class="title-sub">The vault of a drowned bank sleeps <b>1,560 metres</b> down, guarded by things
          that glow. Build your deck card by card, read every creature's <b>intent</b>, spend your
          <b>Air ⚡</b> wisely — and settle the ledger with the <b>Mother of Pearls</b>.</p>
        <div class="title-actions">
          <button class="btn big" data-action="new-run">🤿 &nbsp;BEGIN THE DIVE</button>
          <div class="seed-box"><label>SEED</label><input id="seed-input" value="${esc(app.seedText)}" maxlength="18" spellcheck="false"></div>
        </div>
        <p class="title-meta">🗺️ <b>3 acts</b> — Sunlit Wrecks → Drowned Bank → Trench of Teeth &nbsp;·&nbsp;
          🃏 <b>73 cards</b> · 🏺 <b>24 relics</b> · 🧪 10 tonics<br>
          🦑 18 creatures · 💀 6 elites · ❓ 10 strange currents · 👑 two-phase Mother of Pearls<br>
          <b>Mouse + keyboard:</b> click cards, <kbd>1</kbd>–<kbd>9</kbd> to play, <kbd>E</kbd> end turn, <kbd>D</kbd> deck.
          Every dive is seeded — share the seed, share the dive.</p>
      </div>
      <div class="title-right">
        <div class="title-hero">${heroArt()}</div>
        <div class="title-foe f1">${enemyArt('angler')}</div>
        <div class="title-foe f2">${enemyArt('jelly')}</div>
      </div>
    </div>
  </div>`;
}

export function mapHtml(app) {
  const run = app.run;
  const reachable = new Set(reachableNodes(run).map((n) => n.id));
  const rows = run.map.rows;
  const pos = (node) => ({ x: node.x * 100, y: 3.5 + (node.row / FLOORS) * 85 });
  let edges = '';
  for (const row of rows) for (const node of row) {
    for (const nextId of node.next) {
      const target = run.map.byId[nextId];
      const a = pos(node); const b = pos(target);
      const walked = node.visited && target.visited;
      const open = (run.nodeId === node.id || (run.nodeId === null && node.row === 0)) && reachable.has(target.id);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" vector-effect="non-scaling-stroke"
        stroke="${walked ? '#ffd166' : open ? '#5fd6cc' : '#2b5a78'}" stroke-width="${walked || open ? 3.5 : 2}"
        stroke-dasharray="${walked ? '0' : '5 6'}" opacity="${walked || open ? 0.95 : 0.55}"/>`;
    }
  }
  const nodes = rows.flat().map((node) => {
    const p = pos(node);
    const isReachable = reachable.has(node.id) && !node.visited;
    const cls = ['map-node', node.type, node.visited ? 'visited' : '',
      run.nodeId === node.id ? 'current' : '', isReachable ? 'reachable' : ''].join(' ');
    return `<div class="${cls}" style="left:${p.x}%;top:${p.y}%"
      ${isReachable ? `data-action="node" data-index="${node.id}"` : ''}
      title="${NODE_LABELS[node.type]}">${NODE_ICONS[node.type]}
      <span class="node-lbl">${NODE_LABELS[node.type]}</span></div>`;
  }).join('');
  return `<div class="screen"><div class="map-wrap">
    <div class="map-side">
      <h2>🗺️ Descent Chart</h2>
      <div class="depth">DEPTH ${run.floor * 120} M · SEED ${esc(run.seed)}</div>
      <div class="legend">
        <span><i>⚔️</i> Hunt — earn a card</span>
        <span><i>💀</i> Elite — relic prize</span>
        <span><i>🔥</i> Air Pocket — heal / upgrade</span>
        <span><i>🐚</i> Shell Market — shop</span>
        <span><i>❓</i> Strange Current — gamble</span>
        <span><i>💎</i> Sunken Cache — treasure</span>
        <span><i>👑</i> THE VAULT — final boss</span>
      </div>
      <div class="act-list">
        ${ACTS.map((a, i) => `<span class="${actForRow(Math.min(run.floor, FLOORS - 1)) === a ? 'act-now' : ''}">${a.icon} ${a.name}<small>${a.depth}</small></span>`).join('')}
      </div>
      <p class="map-tip">Glowing rooms are within reach. Every path ends at the Vault —
        the only question is what shape you're in when you knock. 🦪</p>
    </div>
    <div class="map-board">
      <svg class="edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges}</svg>
      <div class="depth-meter"></div>
      ${ACTS.map((a, i) => `<div class="act-band" style="top:${3.5 + (((i * 5) + 2) / FLOORS) * 85}%">${a.icon} ACT ${['I', 'II', 'III'][i]}</div>`).join('')}
      ${nodes}
    </div>
  </div></div>`;
}

export function combatHtml(app) {
  const { run, combat } = app;
  const living = combat.enemies.filter((e) => !e.dead);
  const targeting = app.selected !== null;
  const enemies = combat.enemies.map((e) => {
    const intent = intentLabel(e.intent, e.str);
    const w = Math.round(208 * e.scale);
    return `<div class="enemy ${e.tier} ${e.dead ? 'dead' : ''} ${targeting && !e.dead ? 'targetable' : ''}"
      data-fighter="${e.uid}" ${!e.dead ? `data-action="enemy" data-index="${e.uid}"` : ''}>
      ${e.dead ? '' : `<div class="intent ${intent.cls}" title="${esc(intent.title)}">${intent.icon} ${intent.text}<small>intent</small></div>`}
      <div class="art" style="width:${w}px">${enemyArt(e.defId)}</div>
      <div class="fighter-plate">
        ${e.tier !== 'normal' ? `<div class="tier-tag">${e.tier === 'boss' ? '👑 BOSS' : '💀 ELITE'}</div>` : ''}
        <div class="fighter-name">${esc(e.name)}</div>
        <div class="fighter-hp">${hpBar(e.hp, e.maxHp)}</div>
        <div class="status-row">${statusChips(e)}</div>
      </div>
    </div>`;
  }).join('');

  const n = combat.hand.length;
  const hand = combat.hand.map((entry, i) => {
    const mid = (n - 1) / 2;
    const rot = (i - mid) * 4.2;
    const lift = Math.abs(i - mid) * Math.abs(i - mid) * 3.4;
    return `<div style="position:relative">
      <span class="key-hint">${i + 1}</span>
      ${cardHtml(entry, {
        action: 'card', index: i,
        cls: app.selected === i ? 'selected' : '',
        unaffordable: !canPlay(combat, entry, run),
        style: `--rot:${rot}deg;--lift:${lift}px`,
      })}
    </div>`;
  }).join('');

  const hint = app.hint ? `<div class="hint-bar">${app.hint}</div>` : '';
  const log = combat.log.map((line) => `<div>${esc(line)}</div>`).join('');

  return `<div class="screen">
    <div class="arena">
      <div class="arena-floor"></div>
      <div class="combat-log">${log}</div>
      <div class="turn-banner">${combat.kind === 'boss' ? '👑 THE VAULT' : combat.kind === 'elite' ? '💀 ELITE HUNT' : '⚔️ HUNT'} · TURN <b>${combat.turn}</b></div>
      ${hint}
      <div class="hero-zone" data-fighter="hero">
        <div class="hero-art">${heroArt()}</div>
        <div class="fighter-plate">
          <div class="fighter-name">🤿 THE DIVER</div>
          <div class="fighter-hp">${hpBar(run.hp, run.maxHp)}</div>
          <div class="status-row">${statusChips(combat, combat.powers)}</div>
        </div>
      </div>
      <div class="enemy-row">${enemies}</div>
    </div>
    <div class="hand-zone">
      <div class="energy-orb ${combat.energy === 0 ? 'empty' : ''}" title="Air — your energy. Cards cost Air; it refills every turn.">
        <div><div class="num">${combat.energy}<span style="font-size:24px;opacity:.65">/${combat.maxEnergy + (combat.powers.ironlung ? 1 : 0)}</span></div>
        <div class="lbl">⚡ AIR</div></div>
      </div>
      <div class="pile draw"><div class="stack">🃏<span class="count">${combat.drawPile.length}</span></div><div class="lbl">Draw</div></div>
      <div class="hand">${hand}</div>
      <div class="pile discard"><div class="stack">🌊<span class="count">${combat.discardPile.length}</span></div><div class="lbl">Discard</div></div>
      <div class="pile exhaust"><div class="stack">🔥<span class="count">${combat.exhaustPile.length}</span></div><div class="lbl">Exhaust</div></div>
      <div class="end-turn">
        <button class="btn" data-action="end-turn" ${app.busy || combat.over ? 'disabled' : ''}>END TURN ➜</button>
        <span class="key">press <kbd>E</kbd> · ${living.length} foe${living.length === 1 ? '' : 's'} remain</span>
      </div>
    </div>
  </div>`;
}

export function rewardHtml(app) {
  const r = app.reward;
  const choices = r.choices.map((entry, i) =>
    cardHtml(entry, { action: 'reward-card', index: i })).join('');
  const loot = [
    `<span class="loot-chip">🦪 +${r.gold} pearls</span>`,
    r.relic ? `<span class="loot-chip relic">${r.relic.icon} ${esc(r.relic.name)} — ${esc(r.relic.text)}</span>` : '',
    r.potion ? `<span class="loot-chip">${POTION_BY_ID[r.potion].icon} ${esc(POTION_BY_ID[r.potion].name)} tonic</span>` : '',
    r.healed ? `<span class="loot-chip">💚 Med-Gel Rig +${r.healed} HP</span>` : '',
  ].join('');
  return `<div class="screen"><div class="center-wrap">
    <div style="font-size:58px">${r.kind === 'elite' ? '💀' : '🏆'}</div>
    <h2 class="screen-title">${r.kind === 'elite' ? 'ELITE SLAIN!' : 'THE DEEP YIELDS'}</h2>
    <p class="screen-sub">Salvage secured. <b>Choose one card</b> to add to your deck — or leave it in the silt.</p>
    <div class="loot-row">${loot}</div>
    <div class="choice-row">${choices}</div>
    <div class="screen-actions"><button class="btn ghost" data-action="skip-reward">Skip card ➜</button></div>
  </div></div>`;
}

export function shopHtml(app) {
  const { run, shop } = app;
  const discount = run.relics.includes('doubloon');
  const cards = shop.cards.map((item, i) => item.sold
    ? `<div class="shop-item"><div class="card" style="opacity:.3;display:grid;place-items:center;font-size:54px">🦪</div><div class="sold">SOLD</div></div>`
    : `<div class="shop-item">${cardHtml(item.entry, { action: 'shop-card', index: i, unaffordable: run.gold < item.price })}
       <div><span class="price ${run.gold < item.price ? 'cant' : ''}">🦪 ${item.price}</span></div></div>`).join('');
  const shelf = [
    ...shop.relics.map((item, i) => item.sold ? '' : `
      <div class="shelf-item ${run.gold < item.price ? 'disabled' : ''}" data-action="shop-relic" data-index="${i}">
        <span class="ic">${item.relic.icon}</span>
        <span><div class="nm">${esc(item.relic.name)}</div><div class="tx">${esc(item.relic.text)}</div></span>
        <span class="pr">🦪 ${item.price}</span></div>`),
    ...shop.potions.map((item, i) => item.sold ? '' : `
      <div class="shelf-item ${run.gold < item.price ? 'disabled' : ''}" data-action="shop-potion" data-index="${i}">
        <span class="ic">${POTION_BY_ID[item.id].icon}</span>
        <span><div class="nm">${esc(POTION_BY_ID[item.id].name)}</div><div class="tx">${esc(POTION_BY_ID[item.id].text)}</div></span>
        <span class="pr">🦪 ${item.price}</span></div>`),
    shop.removalSold ? '' : `
      <div class="shelf-item ${run.gold < shop.removalPrice ? 'disabled' : ''}" data-action="shop-remove">
        <span class="ic">✂️</span>
        <span><div class="nm">Card Removal</div><div class="tx">The crab snips one card from your deck, forever.</div></span>
        <span class="pr">🦪 ${shop.removalPrice}</span></div>`,
  ].join('');
  return `<div class="screen"><div class="center-wrap" style="justify-content:flex-start;padding-top:30px">
    <h2 class="screen-title">🐚 THE SHELL MARKET</h2>
    <p class="screen-sub">A hermit crab the size of a wardrobe counts your pearls with professional interest.
      You hold <b>🦪 ${run.gold}</b>${discount ? ' · Lucky Doubloon: 25% off everything' : ''}.</p>
    <div class="shop-grid">${cards}</div>
    <div class="shop-shelf">${shelf}</div>
    <div class="screen-actions"><button class="btn" data-action="leave">Dive deeper ➜</button></div>
  </div></div>`;
}

export function restHtml(app) {
  const run = app.run;
  const healAmt = Math.round(run.maxHp * 0.3);
  const upgradable = run.deck.some((e) => !e.up);
  return `<div class="screen"><div class="center-wrap">
    <div style="font-size:64px">🔥</div>
    <h2 class="screen-title">AIR POCKET</h2>
    <p class="screen-sub">A dome of trapped air in the rock, warm and dry. Your lantern steadies.
      The Vault is close now — choose how to spend this breath.</p>
    <div class="rest-options">
      <div class="panel rest-opt" data-action="rest-heal">
        <div class="ic">💚</div><h3>Rest &amp; Recover</h3>
        <p>Heal <b>${healAmt} HP</b> (30% of max).<br>Currently ${run.hp} / ${run.maxHp} HP.</p>
      </div>
      <div class="panel rest-opt" ${upgradable ? 'data-action="rest-upgrade"' : 'style="opacity:.45"'}>
        <div class="ic">🔨</div><h3>Sharpen &amp; Mend</h3>
        <p>Upgrade one card in your deck —<br>bigger numbers, same Air cost.</p>
      </div>
    </div>
  </div></div>`;
}

export function eventHtml(app) {
  const ev = app.event;
  const body = ev.outcome
    ? `<p class="event-outcome">“${esc(ev.outcome)}”</p>
       ${ev.loot ? `<div class="loot-row">${ev.loot}</div>` : ''}
       <div class="screen-actions"><button class="btn" data-action="leave">Dive deeper ➜</button></div>`
    : `<div class="event-choices">${ev.def.choices.map((choice, i) => `
        <button class="event-choice" data-action="event-choice" data-index="${i}">
          <span class="lbl">${esc(choice.label)}</span><span class="dsc">${esc(choice.desc)}</span>
        </button>`).join('')}</div>`;
  return `<div class="screen"><div class="center-wrap">
    <div class="panel event-card">
      <div class="event-icon">${ev.def.icon}</div>
      <h2 class="screen-title" style="font-size:38px">${esc(ev.def.title)}</h2>
      <p class="event-text">${esc(ev.def.text)}</p>
      ${body}
    </div>
  </div></div>`;
}

export function treasureHtml(app) {
  const t = app.treasure;
  return `<div class="screen"><div class="center-wrap">
    <div style="font-size:92px;filter:drop-shadow(0 18px 28px rgba(0,0,0,.6))">💎</div>
    <h2 class="screen-title">SUNKEN CACHE</h2>
    <p class="screen-sub">A strongbox from the drowned bank, its lock long since surrendered to the sea.</p>
    <div class="loot-row">
      <span class="loot-chip">🦪 +${t.gold} pearls</span>
      ${t.relic ? `<span class="loot-chip relic">${t.relic.icon} ${esc(t.relic.name)} — ${esc(t.relic.text)}</span>` : ''}
    </div>
    <div class="screen-actions"><button class="btn big" data-action="leave">Take it all ➜</button></div>
  </div></div>`;
}

export function summaryHtml(app) {
  const run = app.run;
  const s = run.stats;
  const stat = (v, k) => `<div class="panel summary-stat"><div class="v">${v}</div><div class="k">${k}</div></div>`;
  return `<div class="screen"><div class="center-wrap">
    <div style="font-size:76px">${run.won ? '👑' : '🪦'}</div>
    <h2 class="screen-title" style="font-size:58px">${run.won ? 'THE LEDGER IS SETTLED' : 'THE DEEP KEEPS YOU'}</h2>
    <p class="screen-sub">${run.won
      ? 'The Mother of Pearls opens like a book, and every debt in the drowned bank is paid in full. You surface rich, ridiculous, and alive. 🦪✨'
      : `At <b>${run.floor * 120} metres</b> the lantern gutters out. Somewhere below, the Mother of Pearls is still counting.`}</p>
    <div class="summary-stats">
      ${stat(`${run.floor * 120}m`, 'Depth reached')}
      ${stat(s.kills, 'Creatures sunk')}
      ${stat(run.deck.length, 'Cards in deck')}
      ${stat(`🦪 ${s.goldEarned}`, 'Pearls earned')}
      ${stat(s.fights, 'Fights fought')}
      ${stat(s.elites, 'Elites slain')}
      ${stat(s.cardsPlayed, 'Cards played')}
      ${stat(run.relics.length, 'Relics held')}
    </div>
    <p class="score-line">Dive score <b>${app.score}</b> · seed <b>${esc(run.seed)}</b>${app.newBest ? ' · 🏆 new best!' : ''}</p>
    <div class="screen-actions">
      <button class="btn big" data-action="new-run">🤿 &nbsp;DIVE AGAIN</button>
      <button class="btn ghost" data-action="title">Surface (title)</button>
    </div>
  </div></div>`;
}

export function modalHtml(app) {
  if (!app.modal) return '';
  if (app.modal === 'help') {
    return `<div class="modal-back" data-action="close-modal"><div class="panel modal" data-stop="1">
      <h2>🤿 How to dive</h2>
      <p class="modal-sub">Descend the chart, fight with cards, reach the Vault, settle the ledger.
        Creatures telegraph their next move as an <b>intent</b> above their heads — plan around it.</p>
      <div class="keyword-grid">${KEYWORDS.map(([k, v]) => `<div><b>${k}</b> — ${v}</div>`).join('')}</div>
      <div class="controls-list">
        <span><kbd>Click</kbd> play a card (then click a foe if it needs a target)</span>
        <span><kbd>1</kbd>–<kbd>9</kbd> play from hand</span>
        <span><kbd>E</kbd> end turn</span><span><kbd>D</kbd> deck</span>
        <span><kbd>M</kbd> mute</span><span><kbd>Esc</kbd> close</span>
      </div>
      <div class="screen-actions"><button class="btn" data-action="close-modal">Back to the deep</button></div>
    </div></div>`;
  }
  const run = app.run;
  const picking = app.modal === 'upgrade' || app.modal === 'remove';
  const title = app.modal === 'upgrade' ? '🔨 Choose a card to upgrade'
    : app.modal === 'remove' ? '✂️ Choose a card to remove forever'
    : `🃏 Your deck — ${run.deck.length} cards`;
  const sub = app.modal === 'upgrade' ? 'Upgraded cards hit harder, block more, or cost less Air.'
    : app.modal === 'remove' ? 'A lean deck draws its best cards more often. The crab approves.'
    : 'Sorted by cost. Relics: ' + (run.relics.length
      ? run.relics.map((id) => `${RELIC_BY_ID[id].icon} ${RELIC_BY_ID[id].name}`).join(' · ')
      : 'none yet — elites and caches carry them.');
  const sorted = run.deck.map((entry, i) => ({ entry, i }))
    .sort((a, b) => cardDef(a.entry).cost - cardDef(b.entry).cost || cardDef(a.entry).name.localeCompare(cardDef(b.entry).name));
  const cards = sorted.map(({ entry, i }) => {
    const canPick = picking && (app.modal === 'remove' || !entry.up);
    return cardHtml(entry, {
      small: true,
      cls: canPick ? 'pickable' : '',
      action: canPick ? 'modal-pick' : '',
      index: i,
      unaffordable: picking && !canPick,
    });
  }).join('');
  return `<div class="modal-back" data-action="close-modal"><div class="panel modal" data-stop="1">
    <h2>${title}</h2><p class="modal-sub">${esc(sub)}</p>
    <div class="deck-grid">${cards}</div>
    <div class="screen-actions"><button class="btn ghost" data-action="close-modal">Close (Esc)</button></div>
  </div></div>`;
}
