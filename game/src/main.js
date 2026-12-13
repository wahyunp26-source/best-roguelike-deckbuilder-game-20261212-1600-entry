// main.js — the conductor. Owns the app state, routes clicks and keys to
// the engine, plays the theatre (flying cards, floating numbers, shakes),
// and stages the screenshot scenes behind ?shot=… for the dossier.

import { Rng, randomSeedText } from './rng.js';
import { cardDef, POTION_BY_ID, RELIC_BY_ID, REWARD_POOL } from './cards.js';
import { encounterFor } from './enemies.js';
import {
  newRun, reachableNodes, rollCardChoices, rollRelic, rollPotion,
  gainRelic, gainPotion, heal, gainGold, EVENTS,
} from './state.js';
import {
  newCombat, startPlayerTurn, playCard, endPlayerTurn, enemyAct, usePotion, canPlay, logLine,
} from './combat.js';
import { sfx, setMuted } from './audio.js';
import * as view from './render.js';

const stage = document.getElementById('stage');
const topbarEl = document.getElementById('topbar');
const screenEl = document.getElementById('screen');
const overlayEl = document.getElementById('overlay');
const fxEl = document.getElementById('fx');

const params = new URLSearchParams(location.search);
const app = {
  screen: 'title',
  run: null, combat: null, selected: null, modal: null,
  shop: null, reward: null, event: null, treasure: null,
  busy: false, hint: null, muted: false, toast: null,
  seedText: params.get('seed') || randomSeedText(new Rng((Date.now() % 100000) + 7)),
  best: Number(localStorage.getItem('abyssal-ledger-best') || 0),
  score: 0, newBest: false, transitioning: false,
  seenFirstCombat: false,
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- stage fitting + ambient sea ----------
function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.setProperty('--scale', scale);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

(function ambient() {
  const host = document.getElementById('ambient');
  const rng = new Rng('ambient-sea');
  let html = '';
  for (let i = 0; i < 26; i++) {
    const size = rng.int(4, 15);
    html += `<span class="bubble" style="left:${rng.int(1, 98)}%;top:${rng.int(0, 760)}px;width:${size}px;height:${size}px;animation-duration:${rng.int(9, 20)}s;animation-delay:-${rng.int(0, 18)}s"></span>`;
  }
  for (let i = 0; i < 46; i++) {
    const size = rng.int(2, 4);
    html += `<span class="snow" style="left:${rng.int(0, 99)}%;top:${rng.int(0, 780)}px;width:${size}px;height:${size}px;opacity:${0.25 + rng.next() * 0.5};animation-duration:${rng.int(14, 30)}s;animation-delay:-${rng.int(0, 26)}s"></span>`;
  }
  host.innerHTML = html;
})();

// ---------- rendering ----------
function render() {
  topbarEl.innerHTML = view.topbarHtml(app);
  const screens = {
    title: view.titleHtml, map: view.mapHtml, combat: view.combatHtml,
    reward: view.rewardHtml, shop: view.shopHtml, rest: view.restHtml,
    event: view.eventHtml, treasure: view.treasureHtml, summary: view.summaryHtml,
  };
  screenEl.innerHTML = screens[app.screen](app);
  overlayEl.innerHTML = view.modalHtml(app) + (app.toast ? `<div class="toast">${app.toast}</div>` : '');
}

function toast(text) {
  app.toast = text;
  render();
  setTimeout(() => { if (app.toast === text) { app.toast = null; render(); } }, 2600);
}

// ---------- fx theatre ----------
function makeFx() {
  const events = [];
  return {
    events,
    float: (id, text, cls) => events.push({ kind: 'float', id, text, cls }),
    hit: (id) => events.push({ kind: 'hit', id }),
    shake: () => events.push({ kind: 'shake' }),
    sound: (name) => sfx[name]?.(),
  };
}

function stagePoint(el) {
  const stageRect = stage.getBoundingClientRect();
  const scale = stageRect.width / 1280;
  const r = el.getBoundingClientRect();
  return {
    x: (r.left + r.width / 2 - stageRect.left) / scale,
    y: (r.top + r.height / 2 - stageRect.top) / scale,
  };
}

function applyFx(events) {
  let floatIndex = 0;
  for (const ev of events) {
    if (ev.kind === 'shake') {
      stage.classList.remove('shaking');
      void stage.offsetWidth;
      stage.classList.add('shaking');
      continue;
    }
    const host = stage.querySelector(`[data-fighter="${ev.id}"]`);
    if (!host) continue;
    if (ev.kind === 'hit') {
      const art = host.querySelector('.art, .hero-art');
      if (art) {
        art.classList.remove('hit-flash');
        void art.offsetWidth;
        art.classList.add('hit-flash');
        const p = stagePoint(art);
        for (let i = 0; i < 9; i++) {
          const spark = document.createElement('span');
          spark.className = 'spark';
          const angle = (i / 9) * Math.PI * 2;
          const dist = 46 + Math.random() * 52;
          spark.style.left = `${p.x}px`;
          spark.style.top = `${p.y}px`;
          spark.style.background = ['#ffd166', '#7df9ff', '#ffffff'][i % 3];
          spark.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
          spark.style.setProperty('--dy', `${Math.sin(angle) * dist - 22}px`);
          fxEl.appendChild(spark);
          setTimeout(() => spark.remove(), 680);
        }
      }
    }
    if (ev.kind === 'float') {
      const p = stagePoint(host);
      const el = document.createElement('div');
      el.className = `float-num ${ev.cls}`;
      el.textContent = ev.text;
      el.style.left = `${p.x + (floatIndex % 3 - 1) * 44}px`;
      el.style.top = `${p.y - 66 - floatIndex * 30}px`;
      floatIndex++;
      fxEl.appendChild(el);
      setTimeout(() => el.remove(), 1100);
    }
  }
}

function flyCard(cardEl, targetEl) {
  if (!cardEl || !targetEl) return;
  const stageRect = stage.getBoundingClientRect();
  const scale = stageRect.width / 1280;
  const r = cardEl.getBoundingClientRect();
  const clone = cardEl.cloneNode(true);
  clone.className = `${cardEl.className} flying-card`;
  clone.style.left = `${(r.left - stageRect.left) / scale}px`;
  clone.style.top = `${(r.top - stageRect.top) / scale}px`;
  clone.style.width = `${r.width / scale}px`;
  clone.style.height = `${r.height / scale}px`;
  clone.style.margin = '0';
  fxEl.appendChild(clone);
  const p = stagePoint(targetEl);
  requestAnimationFrame(() => {
    clone.style.left = `${p.x - 40}px`;
    clone.style.top = `${p.y - 56}px`;
    clone.style.width = '80px';
    clone.style.height = '112px';
    clone.style.opacity = '0.15';
    clone.style.transform = 'rotate(14deg)';
  });
  setTimeout(() => clone.remove(), 400);
}

// ---------- run flow ----------
function startRun(seedText) {
  app.run = newRun(seedText || app.seedText);
  app.combat = null;
  app.selected = null;
  app.modal = null;
  app.seenFirstCombat = false;
  app.transitioning = false;
  app.screen = 'map';
  sfx.turn();
  render();
}

function enterNode(node) {
  const run = app.run;
  node.visited = true;
  run.nodeId = node.id;
  run.floor = node.row + 1;
  sfx.click();
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(node.type);
  } else if (node.type === 'shop') {
    app.shop = generateShop();
    app.screen = 'shop';
    render();
  } else if (node.type === 'rest') {
    app.screen = 'rest';
    render();
  } else if (node.type === 'event') {
    app.event = { def: run.rng.pick(EVENTS), outcome: null, loot: '' };
    app.screen = 'event';
    render();
  } else if (node.type === 'treasure') {
    const gold = run.rng.int(40, 80);
    const relic = rollRelic(run);
    gainGold(run, gold);
    gainRelic(run, relic);
    app.treasure = { gold, relic };
    app.screen = 'treasure';
    sfx.coin();
    render();
  }
}

function startCombat(kind) {
  const run = app.run;
  run.stats.fights++;
  if (kind === 'elite') run.stats.elites++;
  const ids = encounterFor(run.rng, run.floor, kind);
  app.combat = newCombat(run, ids, kind);
  app.selected = null;
  app.screen = 'combat';
  const fx = makeFx();
  startPlayerTurn(run, app.combat, fx);
  app.hint = !app.seenFirstCombat
    ? '👆 Click a card to play it · ⚔️ the pill above a foe is its INTENT — what it does next turn'
    : kind === 'boss' ? '👑 The Mother of Pearls. Settle the ledger, diver.' : null;
  app.seenFirstCombat = true;
  render();
  applyFx(fx.events);
}

async function afterCombatIfOver() {
  const { run, combat } = app;
  if (!combat?.over || app.transitioning) return;
  app.transitioning = true;
  app.selected = null;
  app.hint = null;
  await sleep(1050);
  app.transitioning = false;
  if (!combat.won) return finishRun(false);
  if (combat.kind === 'boss') return finishRun(true);
  // salvage: pearls, maybe a tonic, a relic from elites, then the card choice
  const base = combat.kind === 'elite' ? run.rng.int(55, 85) : run.rng.int(18, 34);
  const gold = Math.round(base * (run.relics.includes('abacus') ? 1.3 : 1));
  gainGold(run, gold);
  let relic = null;
  if (combat.kind === 'elite') { relic = rollRelic(run); gainRelic(run, relic); }
  let potion = null;
  if (run.rng.chance(0.38)) {
    const rolled = rollPotion(run.rng);
    if (gainPotion(run, rolled)) potion = rolled;
  }
  let healed = 0;
  if (run.relics.includes('medgel') && run.hp < run.maxHp) {
    healed = Math.min(3, run.maxHp - run.hp);
    heal(run, healed);
  }
  app.reward = {
    kind: combat.kind, gold, relic, potion, healed,
    choices: rollCardChoices(run.rng, 3, combat.kind === 'elite'),
  };
  app.screen = 'reward';
  sfx.coin();
  render();
}

function finishRun(won) {
  const run = app.run;
  run.over = true;
  run.won = won;
  app.score = run.floor * 120 + run.stats.kills * 35 + run.stats.goldEarned
    + run.deck.length * 12 + (won ? 1500 + run.hp * 8 : 0);
  app.newBest = app.score > app.best;
  if (app.newBest) {
    app.best = app.score;
    try { localStorage.setItem('abyssal-ledger-best', String(app.best)); } catch { /* private mode */ }
  }
  app.screen = 'summary';
  if (won) sfx.victory(); else sfx.defeat();
  render();
}

// ---------- combat actions ----------
function tryPlayCard(index, cardEl) {
  const { run, combat } = app;
  if (app.busy || !combat || combat.over) return;
  const entry = combat.hand[index];
  if (!entry) return;
  const def = cardDef(entry);
  if (!canPlay(combat, entry)) {
    toast(`⚡ Not enough Air — ${def.name} costs ${def.cost}.`);
    return;
  }
  const living = combat.enemies.filter((e) => !e.dead);
  if (def.target === 'enemy' && living.length > 1 && app.selected !== index) {
    app.selected = index;
    app.hint = `🎯 Choose a target for ${def.name} — click a creature (Esc to cancel)`;
    sfx.click();
    render();
    return;
  }
  const targetUid = def.target === 'enemy' ? living[0]?.uid : null;
  const targetEl = targetUid
    ? stage.querySelector(`[data-fighter="${targetUid}"] .art`)
    : stage.querySelector('[data-fighter="hero"] .hero-art');
  flyCard(cardEl, targetEl);
  app.selected = null;
  app.hint = null;
  const fx = makeFx();
  playCard(run, combat, index, targetUid, fx);
  render();
  applyFx(fx.events);
  afterCombatIfOver();
}

function tryPlayAtEnemy(uid) {
  const { run, combat } = app;
  if (app.busy || app.selected === null || !combat) return;
  const index = app.selected;
  const cardEl = stage.querySelectorAll('.hand .card')[index];
  const targetEl = stage.querySelector(`[data-fighter="${uid}"] .art`);
  flyCard(cardEl, targetEl);
  app.selected = null;
  app.hint = null;
  const fx = makeFx();
  playCard(run, combat, index, uid, fx);
  render();
  applyFx(fx.events);
  afterCombatIfOver();
}

async function endTurn() {
  const { run, combat } = app;
  if (app.busy || !combat || combat.over) return;
  app.busy = true;
  app.selected = null;
  app.hint = null;
  const fx = makeFx();
  endPlayerTurn(run, combat, fx);
  sfx.turn();
  render();
  applyFx(fx.events);
  await sleep(420);
  for (const enemy of [...combat.enemies]) {
    if (combat.over || run.hp <= 0) break;
    if (enemy.dead) continue;
    const stepFx = makeFx();
    enemyAct(run, combat, enemy, stepFx);
    render();
    applyFx(stepFx.events);
    await sleep(620);
  }
  app.busy = false;
  if (!combat.over) {
    const turnFx = makeFx();
    startPlayerTurn(run, combat, turnFx);
    render();
    applyFx(turnFx.events);
  } else {
    render();
  }
  afterCombatIfOver();
}

function drinkPotion(slot) {
  const { run, combat } = app;
  const id = run.potions[slot];
  if (!id) return;
  if (app.screen !== 'combat' || !combat || combat.over || app.busy) {
    toast(`${POTION_BY_ID[id].icon} ${POTION_BY_ID[id].name} — drink it during a fight.`);
    return;
  }
  run.potions[slot] = null;
  const fx = makeFx();
  usePotion(run, combat, POTION_BY_ID[id], fx);
  render();
  applyFx(fx.events);
  afterCombatIfOver();
}

// ---------- shop / rest / event ----------
function priceFor(base) {
  return Math.round(base * (app.run.relics.includes('doubloon') ? 0.75 : 1));
}

function generateShop() {
  const run = app.run;
  const cards = rollCardChoices(run.rng, 3).concat(rollCardChoices(run.rng, 2)).map((entry) => {
    const rarity = cardDef(entry).rarity;
    const base = rarity === 'rare' ? run.rng.int(135, 170) : rarity === 'uncommon' ? run.rng.int(72, 98) : run.rng.int(42, 62);
    return { entry, price: priceFor(base), sold: false };
  });
  const relics = [];
  for (let i = 0; i < 2; i++) {
    const relic = rollRelic({ ...run, relics: [...run.relics, ...relics.map((r) => r.relic.id)] });
    if (relic) relics.push({ relic, price: priceFor(run.rng.int(150, 195)), sold: false });
  }
  const potions = [0, 1].map(() => ({ id: rollPotion(run.rng), price: priceFor(run.rng.int(42, 60)), sold: false }));
  return { cards, relics, potions, removalPrice: priceFor(75), removalSold: false };
}

function applyEventChoice(index) {
  const run = app.run;
  const choice = app.event.def.choices[index];
  const o = choice.outcome;
  if (o.gold && o.gold[0] < 0 && run.gold < -o.gold[0]) {
    toast('🦪 You cannot afford that. The Tollkeeper waits.');
    return;
  }
  const loot = [];
  let text = o.text;
  if (o.gamble) {
    if (run.rng.chance(0.5)) { gainGold(run, 60); loot.push('<span class="loot-chip">🦪 +60 pearls</span>'); text = 'You haggle like a harbour lawyer. The Tollkeeper, delighted, pays YOU.'; }
    else { run.hp -= 10; loot.push('<span class="loot-chip">💔 -10 HP</span>'); text = 'Eight arms. You were never going to win that argument.'; }
  }
  if (o.hp) { run.hp += o.hp; loot.push(`<span class="loot-chip">${o.hp < 0 ? '💔' : '💚'} ${o.hp > 0 ? '+' : ''}${o.hp} HP</span>`); }
  if (o.heal) { heal(run, o.heal); loot.push(`<span class="loot-chip">💚 +${o.heal} HP</span>`); }
  if (o.maxHp) { run.maxHp += o.maxHp; heal(run, o.maxHp); loot.push(`<span class="loot-chip">❤️ +${o.maxHp} Max HP</span>`); }
  if (o.gold) {
    const amount = run.rng.int(o.gold[0], o.gold[1]);
    if (amount >= 0) gainGold(run, amount); else run.gold = Math.max(0, run.gold + amount);
    loot.push(`<span class="loot-chip">🦪 ${amount >= 0 ? '+' : ''}${amount} pearls</span>`);
  }
  if (o.relic) {
    const relic = rollRelic(run);
    if (relic) { gainRelic(run, relic); loot.push(`<span class="loot-chip relic">${relic.icon} ${relic.name}</span>`); }
  }
  if (o.potion) {
    const id = rollPotion(run.rng);
    if (gainPotion(run, id)) loot.push(`<span class="loot-chip">${POTION_BY_ID[id].icon} ${POTION_BY_ID[id].name}</span>`);
  }
  if (o.card || o.rareCard) {
    const pool = REWARD_POOL.filter((c) => !o.rareCard || c.rarity === 'rare');
    const card = run.rng.pick(pool);
    run.deck.push({ id: card.id, up: false });
    loot.push(`<span class="loot-chip">🃏 ${card.name} added to deck</span>`);
  }
  if (o.upgradeRandom) {
    const candidates = run.deck.filter((e) => !e.up);
    if (candidates.length) {
      const target = run.rng.pick(candidates);
      target.up = true;
      loot.push(`<span class="loot-chip">🔨 ${cardDef(target).name}</span>`);
    }
  }
  app.event.outcome = text;
  app.event.loot = loot.join('');
  if (run.hp <= 0) { run.hp = 0; finishRun(false); return; }
  sfx.coin();
  render();
}

// ---------- click routing ----------
stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const index = el.dataset.index;
  const run = app.run;

  if (action === 'close-modal') {
    if (event.target.closest('[data-stop]') && el.classList.contains('modal-back')) return;
    app.modal = null; render(); return;
  }
  switch (action) {
    case 'new-run': {
      const input = document.getElementById('seed-input');
      startRun(input?.value.trim().toUpperCase() || randomSeedText(new Rng(Date.now() % 100000)));
      break;
    }
    case 'title': app.run = null; app.screen = 'title'; app.seedText = randomSeedText(new Rng(Date.now() % 100000)); render(); break;
    case 'help': app.modal = 'help'; render(); break;
    case 'deck': if (run) { app.modal = 'deck'; render(); } break;
    case 'mute':
      app.muted = !app.muted; setMuted(app.muted); render();
      if (!app.muted) sfx.click();
      break;
    case 'node': {
      const node = run.map.byId[Number(index)];
      if (node && reachableNodes(run).includes(node)) enterNode(node);
      break;
    }
    case 'card': tryPlayCard(Number(index), el); break;
    case 'enemy': tryPlayAtEnemy(index); break;
    case 'end-turn': endTurn(); break;
    case 'potion': drinkPotion(Number(index)); break;
    case 'reward-card': {
      const entry = app.reward.choices[Number(index)];
      run.deck.push({ ...entry });
      toast(`🃏 ${cardDef(entry).name} added to your deck (${run.deck.length} cards)`);
      app.screen = 'map'; sfx.power(); render();
      break;
    }
    case 'skip-reward': app.screen = 'map'; render(); break;
    case 'leave': app.screen = 'map'; sfx.click(); render(); break;
    case 'shop-card': {
      const item = app.shop.cards[Number(index)];
      if (item.sold || run.gold < item.price) { toast('🦪 Not enough pearls.'); break; }
      run.gold -= item.price; item.sold = true;
      run.deck.push({ ...item.entry });
      sfx.coin(); toast(`🃏 ${cardDef(item.entry).name} joins your deck!`); render();
      break;
    }
    case 'shop-relic': {
      const item = app.shop.relics[Number(index)];
      if (item.sold || run.gold < item.price) { toast('🦪 Not enough pearls.'); break; }
      run.gold -= item.price; item.sold = true;
      gainRelic(run, item.relic);
      sfx.power(); toast(`${item.relic.icon} ${item.relic.name} fitted to your rig!`); render();
      break;
    }
    case 'shop-potion': {
      const item = app.shop.potions[Number(index)];
      if (item.sold || run.gold < item.price) { toast('🦪 Not enough pearls.'); break; }
      if (!gainPotion(run, item.id)) { toast('🧪 Your tonic belt is full (3 slots).'); break; }
      run.gold -= item.price; item.sold = true;
      sfx.coin(); render();
      break;
    }
    case 'shop-remove':
      if (run.gold < app.shop.removalPrice) { toast('🦪 Not enough pearls.'); break; }
      app.modal = 'remove'; render();
      break;
    case 'rest-heal': {
      const amount = Math.round(run.maxHp * 0.3);
      heal(run, amount);
      sfx.heal();
      toast(`💚 Rested. +${amount} HP — now ${run.hp}/${run.maxHp}.`);
      app.screen = 'map'; render();
      break;
    }
    case 'rest-upgrade': app.modal = 'upgrade'; render(); break;
    case 'modal-pick': {
      const entry = run.deck[Number(index)];
      if (app.modal === 'upgrade') {
        entry.up = true;
        app.modal = null;
        sfx.power();
        toast(`🔨 Upgraded: ${cardDef(entry).name}`);
        app.screen = 'map';
      } else if (app.modal === 'remove') {
        run.gold -= app.shop.removalPrice;
        app.shop.removalSold = true;
        const [removed] = run.deck.splice(Number(index), 1);
        app.modal = null;
        sfx.click();
        toast(`✂️ ${cardDef(removed).name} snipped from your deck.`);
      }
      render();
      break;
    }
    case 'event-choice': applyEventChoice(Number(index)); break;
    default: break;
  }
});

addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (event.target.tagName === 'INPUT') {
    if (key === 'enter') startRun(event.target.value.trim().toUpperCase());
    return;
  }
  if (key === 'escape') {
    if (app.modal) { app.modal = null; render(); }
    else if (app.selected !== null) { app.selected = null; app.hint = null; render(); }
  } else if (key === 'm') { app.muted = !app.muted; setMuted(app.muted); render(); }
  else if (key === 'd' && app.run) { app.modal = app.modal === 'deck' ? null : 'deck'; render(); }
  else if ((key === 'e' || key === ' ') && app.screen === 'combat') { event.preventDefault(); endTurn(); }
  else if (/^[1-9]$/.test(key) && app.screen === 'combat') {
    const index = Number(key) - 1;
    tryPlayCard(index, stage.querySelectorAll('.hand .card')[index]);
  }
});

// ---------- screenshot staging (?shot=combat|map|reward|boss) ----------
// Real game state, arranged richly: the dossier screenshots are renders of
// this exact code, never mock-ups.
function stageShot(kind) {
  stage.classList.add('shot-freeze');
  const run = newRun(app.seedText);
  app.run = run;
  const addCards = (ids) => ids.forEach((id) => run.deck.push({ id, up: false }));
  const entry = (id, up = false) => ({ id, up, uid: `shot-${id}-${Math.random()}` });

  if (kind === 'map') {
    run.floor = 8; run.gold = 231; run.hp = 58;
    run.relics = ['compass', 'venomvial', 'medgel', 'stormlantern', 'goldenhook', 'cardsharp'];
    run.potions = ['blast', 'med', 'rage'];
    addCards(['barbed', 'aegis', 'venom', 'riptide', 'magnet', 'twin', 'ledgerblade', 'abyssalmaw']);
    let node = run.map.rows[0][1];
    for (let row = 0; row <= 7; row++) {
      node.visited = true;
      run.nodeId = node.id;
      const next = node.next.map((id) => run.map.byId[id]);
      node = next[0];
    }
    app.screen = 'map';
  } else if (kind === 'reward') {
    run.floor = 8; run.gold = 214; run.hp = 47;
    run.relics = ['compass', 'plating', 'abacus', 'stormlantern', 'bloodpearl'];
    run.potions = ['air', 'venomflask', 'doom'];
    addCards(['barbed', 'aegis', 'venom', 'riptide', 'twin', 'current', 'ledgerblade']);
    app.reward = {
      kind: 'elite', gold: 96, relic: RELIC_BY_ID.phoenixfeather, potion: 'blast', healed: 3,
      choices: [{ id: 'abyssalmaw', up: false }, { id: 'executioner', up: false }, { id: 'pearlcrown', up: false }],
    };
    app.screen = 'reward';
  } else if (kind === 'boss') {
    run.floor = 15; run.gold = 312; run.maxHp = 94; run.hp = 47;
    run.relics = ['compass', 'venomvial', 'plating', 'lanterncharm', 'anchorchain', 'stormlantern', 'phoenixfeather', 'cardsharp'];
    run.potions = ['venomflask', 'med', 'doom'];
    addCards(['barbed', 'aegis', 'venom', 'riptide', 'twin', 'maelstrom', 'grasp', 'blackpearl', 'current', 'bloom', 'abyssalmaw', 'executioner']);
    const combat = newCombat(run, ['mother', 'eel'], 'boss');
    app.combat = combat;
    combat.turn = 6; combat.energy = 4; combat.block = 14; combat.str = 3;
    combat.powers = { secondskin: 4, regen: 3, storm: 4 };
    combat.hand = [entry('executioner', true), entry('abyssalmaw'), entry('maelstrom'), entry('venom', true), entry('blackpearl'), entry('lastharpoon')];
    combat.drawPile = Array.from({ length: 7 }, () => entry('jab'));
    combat.discardPile = Array.from({ length: 8 }, () => entry('brace'));
    combat.exhaustPile = [entry('oil')];
    const [mother, eel] = combat.enemies;
    mother.hp = 88; mother.moveIdx = 2; mother.intent = { kind: 'attack', dmg: 11, hits: 3 };
    mother.poison = 14; mother.vuln = 2; mother.str = 3; mother.enraged = true;
    eel.hp = 14; eel.poison = 9; eel.intent = { kind: 'attack', dmg: 7 };
    combat.log = ['— Turn 6: your move, diver.', '👑 PHASE 2 — the Mother of Pearls cracks open, furious!', 'Venom eats MOTHER OF PEARLS for 15.'];
    app.hint = '👑 PHASE 2! ☠️ Venom 14 is melting her — survive the 11×3 slam!';
    app.screen = 'combat';
  } else { // combat, the cover
    run.floor = 7; run.gold = 214; run.hp = 56;
    run.relics = ['compass', 'venomvial', 'plating', 'lanterncharm', 'stormlantern', 'goldenhook', 'abyssaleye'];
    run.potions = ['venomflask', 'med', 'rage'];
    addCards(['barbed', 'aegis', 'venom', 'riptide', 'twin', 'current', 'ledgerblade', 'drainpipe']);
    const combat = newCombat(run, ['lanternshark', 'teller', 'siren'], 'combat');
    app.combat = combat;
    combat.turn = 3; combat.energy = 3; combat.block = 11; combat.str = 2;
    combat.powers = { barnacle: 3, interest: 4 };
    combat.hand = [entry('ledgerblade', true), entry('abyssalmaw'), entry('twin', true), entry('venomcascade'), entry('riptide'), entry('pearlguard')];
    combat.drawPile = Array.from({ length: 8 }, () => entry('jab'));
    combat.discardPile = Array.from({ length: 6 }, () => entry('brace'));
    combat.exhaustPile = [entry('breath')];
    const [shark, teller, siren] = combat.enemies;
    shark.hp = 39; shark.poison = 8; shark.vuln = 1; shark.intent = { kind: 'attack', dmg: 13 };
    teller.hp = 31; teller.poison = 4; teller.intent = { kind: 'buff', str: 2, label: 'Collects Interest' };
    siren.hp = 28; siren.weak = 1; siren.intent = { kind: 'debuff', weak: 2, label: 'Siren Song' };
    combat.log = ['— Turn 3: your move, diver.', 'You play Ledger Blade+ — 🦪 +10 pearls.', 'Venom eats Lantern Shark for 9.'];
    app.hint = '⚔️ ACT II · Intent pills show each foe\'s next move — block the 13, silence the siren!';
    app.screen = 'combat';
  }
  render();
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else render();

// A tiny handle for automated play-testing (console errors, scene loads).
window.__abyssal = { app, startRun, enterNode, endTurn, tryPlayCard };
