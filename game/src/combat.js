// combat.js — the turn engine. It mutates combat state and reports what
// happened through an `fx` callback bag (floating numbers, shakes, sounds,
// log lines); render.js turns that into theatre. No DOM in here.

import { cardDef } from './cards.js';
import { ENEMY_BY_ID } from './enemies.js';

let uidCounter = 1;

export function makeEnemy(run, defId, floor) {
  const def = ENEMY_BY_ID[defId];
  const scale = 1 + floor * 0.02;
  const hp = Math.round(run.rng.int(def.hp[0], def.hp[1]) * (def.tier === 'boss' ? 1 : scale));
  const enemy = {
    uid: `e${uidCounter++}`,
    defId, name: def.name, tier: def.tier, scale: def.scale,
    hp, maxHp: hp, block: 0, str: 0, poison: 0, vuln: 0, weak: 0,
    moveIdx: def.tier === 'boss' ? 0 : run.rng.int(0, def.moves.length - 1),
    dmgBonus: Math.floor(floor / 6),
    summoned: false, dead: false,
  };
  enemy.intent = currentMove(enemy);
  return enemy;
}

export function currentMove(enemy) {
  const def = ENEMY_BY_ID[enemy.defId];
  const move = def.moves[enemy.moveIdx % def.moves.length];
  return move.kind === 'attack' ? { ...move, dmg: move.dmg + enemy.dmgBonus } : move;
}

export function newCombat(run, enemyIds, kind) {
  const combat = {
    kind,
    turn: 0,
    enemies: enemyIds.map((id) => makeEnemy(run, id, run.floor)),
    drawPile: run.rng.shuffle(run.deck.map((e) => ({ ...e, uid: `c${uidCounter++}` }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: 3 + (run.relics.includes('deepbattery') ? 1 : 0),
    block: (run.relics.includes('anchorchain') ? 8 : 0) + (run.relics.includes('mirrorplate') ? 4 : 0),
    str: (run.relics.includes('pearlheart') ? 1 : 0) + (run.relics.includes('mirrorplate') ? 1 : 0),
    weak: 0, vuln: 0, poison: 0,
    powers: {}, cardsThisTurn: 0, firstAttackUsed: false,
    over: false, won: false, log: [],
  };
  for (const e of combat.enemies) {
    if (run.relics.includes('sirencharm')) e.weak += 1;
    if (run.relics.includes('venomcrown')) e.poison += 4;
    if (run.relics.includes('abyssaleye')) e.vuln += 1;
  }
  return combat;
}

export function logLine(combat, text) {
  combat.log.unshift(text);
  combat.log = combat.log.slice(0, 4);
}

export function drawCards(run, combat, count, fx) {
  for (let i = 0; i < count; i++) {
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = run.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      logLine(combat, 'Discard shuffled back into the deck.');
    }
    if (combat.hand.length >= 10) break;
    combat.hand.push(combat.drawPile.pop());
  }
  fx?.sound?.('click');
}

export function startPlayerTurn(run, combat, fx) {
  combat.turn++;
  combat.cardsThisTurn = 0;
  const keepBlock = run.relics.includes('tideclock') ? Math.min(combat.block, 6) : 0;
  combat.block = combat.turn === 1 ? combat.block : keepBlock;
  if (combat.powers.secondskin) combat.block += combat.powers.secondskin;
  if (run.relics.includes('ironboots')) combat.block += 5;
  if (combat.powers.regen) { run.hp = Math.min(run.maxHp, run.hp + combat.powers.regen); fx?.float?.('hero', `💚 +${combat.powers.regen}`, 'float-heal'); }
  if (combat.powers.interest) { run.gold += combat.powers.interest; run.stats.goldEarned += combat.powers.interest; }
  if (run.relics.includes('pearlengine')) { run.gold += 6; run.stats.goldEarned += 6; }
  if (combat.powers.storm) for (const e of livingEnemies(combat)) damageEnemy(run, combat, e, combat.powers.storm, fx);
  combat.energy = combat.maxEnergy + (combat.powers.ironlung ? 1 : 0);
  if (run.relics.includes('recycler') && combat.turn % 3 === 0) combat.energy += 1;
  let draw = 5 + (run.relics.includes('cardsharp') ? 1 : 0);
  if (combat.turn === 1 && run.relics.includes('compass')) draw += 1;
  drawCards(run, combat, draw, fx);
  logLine(combat, `— Turn ${combat.turn}: your move, diver.`);
}

// Damage maths in one place: Strength and Weak shape the hit, Exposed
// amplifies it, Block eats what it can.
export function attackDamage(base, attacker, defender) {
  let dmg = base + (attacker.str || 0);
  if (attacker.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (defender.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

export function damageEnemy(run, combat, enemy, amount, fx, { piercing = false } = {}) {
  if (enemy.dead) return 0;
  let remaining = amount;
  if (!piercing && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, remaining);
    enemy.block -= absorbed;
    remaining -= absorbed;
    if (absorbed > 0) fx?.float?.(enemy.uid, `🛡️ ${absorbed}`, 'float-block');
  }
  enemy.hp -= remaining;
  run.stats.damageDealt += remaining;
  if (remaining > 0) fx?.float?.(enemy.uid, `-${remaining}`, remaining >= 15 ? 'float-big' : 'float-dmg');
  fx?.hit?.(enemy.uid);
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    enemy.hp = 0;
    run.stats.kills++;
    fx?.sound?.('enemyDie');
    fx?.float?.(enemy.uid, '💀', 'float-big');
    logLine(combat, `${enemy.name} sinks into the dark.`);
    if (run.relics.includes('bloodpearl')) run.hp = Math.min(run.maxHp, run.hp + 2);
    if (run.relics.includes('goldenhook')) { run.gold += 12; run.stats.goldEarned += 12; }
  }
  return remaining;
}

export function damagePlayer(run, combat, amount, fx, { piercing = false } = {}) {
  let remaining = amount;
  if (!piercing && combat.block > 0) {
    const absorbed = Math.min(combat.block, remaining);
    combat.block -= absorbed;
    remaining -= absorbed;
    if (absorbed > 0) fx?.float?.('hero', `🛡️ ${absorbed}`, 'float-block');
  }
  if (remaining > 0) {
    run.hp -= remaining;
    fx?.float?.('hero', `-${remaining}`, 'float-hurt');
    fx?.hit?.('hero');
    fx?.shake?.();
    fx?.sound?.('hurt');
  }
  return remaining;
}

function livingEnemies(combat) {
  return combat.enemies.filter((e) => !e.dead);
}

export function effectiveCost(run, combat, entry) {
  if (run.relics.includes('stormlantern') && combat.cardsThisTurn === 0) return 0;
  return cardDef(entry).cost;
}

export function canPlay(combat, entry, run = null) {
  const cost = run ? effectiveCost(run, combat, entry) : cardDef(entry).cost;
  return !combat.over && cost <= combat.energy;
}

// Play hand[index] at targetUid (or null). Returns false if illegal.
export function playCard(run, combat, index, targetUid, fx) {
  const entry = combat.hand[index];
  if (!entry) return false;
  const def = cardDef(entry);
  const cost = effectiveCost(run, combat, entry);
  if (cost > combat.energy || combat.over) return false;
  const targets = def.target === 'all' ? livingEnemies(combat)
    : def.target === 'enemy' ? livingEnemies(combat).filter((e) => e.uid === targetUid)
    : [];
  if (def.target === 'enemy' && targets.length === 0) return false;

  combat.energy -= cost;
  combat.hand.splice(index, 1);
  combat.cardsThisTurn++;
  run.stats.cardsPlayed++;
  fx?.sound?.('cardPlay');
  logLine(combat, `You play ${def.name}.`);
  const f = def.fx;

  if (def.type === 'attack') {
    let bonus = 0;
    if (!combat.firstAttackUsed && run.relics.includes('lanterncharm')) bonus = 5;
    combat.firstAttackUsed = true;
    const hits = f.hits || 1;
    for (const target of targets) {
      for (let h = 0; h < hits && !target.dead; h++) {
        const base = f.dmgPerBlock ? combat.block
          : f.dmg + (h === 0 ? bonus : 0) + (f.dmgIfPoisoned && target.poison > 0 ? f.dmgIfPoisoned : 0);
        damageEnemy(run, combat, target, attackDamage(base, combat, target), fx);
        fx?.sound?.(base >= 14 ? 'bigHit' : 'hit');
      }
    }
  }
  if (f.block) { combat.block += f.block; fx?.float?.('hero', `🛡️ +${f.block}`, 'float-block'); fx?.sound?.('block'); }
  if (f.poison) for (const t of targets) applyPoison(run, t, f.poison, fx);
  if (f.doublePoison) for (const t of targets) { t.poison *= 2; fx?.float?.(t.uid, `☠️ ${t.poison}`, 'float-poison'); fx?.sound?.('poison'); }
  if (f.vuln) for (const t of targets) { t.vuln += f.vuln; fx?.float?.(t.uid, `🎯 +${f.vuln}`, 'float-status'); }
  if (f.vulnAll) for (const t of livingEnemies(combat)) { t.vuln += f.vulnAll; fx?.float?.(t.uid, `🎯 +${f.vulnAll}`, 'float-status'); }
  if (f.weak) for (const t of targets) { t.weak += f.weak; fx?.float?.(t.uid, `💤 +${f.weak}`, 'float-status'); }
  if (f.weakAll) for (const t of livingEnemies(combat)) { t.weak += f.weakAll; fx?.float?.(t.uid, `💤 +${f.weakAll}`, 'float-status'); }
  if (f.str) { combat.str += f.str; fx?.float?.('hero', `💪 +${f.str}`, 'float-status'); fx?.sound?.('power'); }
  if (f.energy) { combat.energy += f.energy; fx?.float?.('hero', `⚡ +${f.energy}`, 'float-energy'); }
  if (f.heal) { run.hp = Math.min(run.maxHp, run.hp + f.heal); fx?.float?.('hero', `💚 +${f.heal}`, 'float-heal'); fx?.sound?.('heal'); }
  if (f.drain) { run.hp = Math.min(run.maxHp, run.hp + f.drain); fx?.float?.('hero', `🩸 +${f.drain}`, 'float-heal'); }
  if (f.gold) { run.gold += f.gold; run.stats.goldEarned += f.gold; fx?.float?.('hero', `🦪 +${f.gold}`, 'float-energy'); }
  if (f.poisonAll) for (const t of livingEnemies(combat)) applyPoison(run, t, f.poisonAll, fx);
  if (f.blockPerEnemy) { const b = f.blockPerEnemy * livingEnemies(combat).length; combat.block += b; fx?.float?.('hero', `🛡️ +${b}`, 'float-block'); }
  if (f.power) {
    combat.powers[f.power] = f.powerValue || 4;
    fx?.float?.('hero', '✨ POWER', 'float-status');
    fx?.sound?.('power');
  }
  if (f.draw) drawCards(run, combat, f.draw, fx);

  if (combat.powers.vaultkey && combat.cardsThisTurn === 3) {
    logLine(combat, 'The Vault Key turns — draw 2.');
    drawCards(run, combat, 2, fx);
  }

  if (def.type === 'power' || f.exhaust) combat.exhaustPile.push(entry);
  else combat.discardPile.push(entry);

  checkCombatEnd(run, combat, fx);
  return true;
}

export function applyPoison(run, enemy, amount, fx) {
  const total = amount + (run.relics.includes('venomvial') ? 2 : 0);
  enemy.poison += total;
  fx?.float?.(enemy.uid, `☠️ +${total}`, 'float-poison');
  fx?.sound?.('poison');
}

// One enemy takes its turn: venom ticks first, then the intent executes.
export function enemyAct(run, combat, enemy, fx) {
  if (enemy.dead || combat.over) return;
  if (enemy.poison > 0) {
    const tick = enemy.poison;
    enemy.poison = Math.max(0, enemy.poison - 1);
    logLine(combat, `Venom eats ${enemy.name} for ${tick}.`);
    damageEnemy(run, combat, enemy, tick, fx, { piercing: true });
    fx?.sound?.('poison');
    if (enemy.dead) { checkCombatEnd(run, combat, fx); return; }
  }
  enemy.block = 0;
  if (enemy.tier === 'boss' && !enemy.enraged && enemy.hp <= enemy.maxHp / 2) {
    enemy.enraged = true;
    enemy.str += 3;
    enemy.block += 16;
    logLine(combat, '👑 PHASE 2 — the Mother of Pearls cracks open, furious!');
    fx?.float?.(enemy.uid, '👑 ENRAGED', 'float-big');
    fx?.shake?.();
  }
  const move = enemy.intent;
  if (move.kind === 'attack') {
    const hits = move.hits || 1;
    for (let h = 0; h < hits; h++) {
      damagePlayer(run, combat, attackDamage(move.dmg, enemy, combat), fx);
      const thorns = (run.relics.includes('plating') ? 3 : 0) + (combat.powers.barnacle || 0);
      if (thorns) damageEnemy(run, combat, enemy, thorns, fx, { piercing: true });
      if (enemy.dead || run.hp <= 0) break;
    }
    logLine(combat, `${enemy.name} hits you${hits > 1 ? ` ${hits} times` : ''}.`);
  } else if (move.kind === 'block') {
    enemy.block += move.block;
    fx?.float?.(enemy.uid, `🛡️ +${move.block}`, 'float-block');
    logLine(combat, `${enemy.name} braces.`);
  } else if (move.kind === 'buff') {
    enemy.str += move.str;
    fx?.float?.(enemy.uid, `💪 +${move.str}`, 'float-status');
    fx?.sound?.('power');
    logLine(combat, `${enemy.name}: ${move.label || 'grows stronger'}.`);
  } else if (move.kind === 'debuff') {
    if (move.poison) { combat.poison += move.poison; fx?.float?.('hero', `☠️ +${move.poison}`, 'float-poison'); }
    if (move.weak) { combat.weak += move.weak; fx?.float?.('hero', `💤 +${move.weak}`, 'float-status'); }
    if (move.vuln) { combat.vuln += move.vuln; fx?.float?.('hero', `🎯 +${move.vuln}`, 'float-status'); }
    fx?.sound?.('poison');
    logLine(combat, `${enemy.name}: ${move.label || 'curses you'}.`);
  } else if (move.kind === 'summon') {
    if (!enemy.summoned && livingEnemies(combat).length < 3) {
      enemy.summoned = true;
      const baby = makeEnemy(run, move.summon, run.floor);
      combat.enemies.push(baby);
      fx?.float?.(baby.uid, '🥚', 'float-big');
      logLine(combat, `${enemy.name} spawns a guardian!`);
    } else {
      enemy.block += 10;
      fx?.float?.(enemy.uid, '🛡️ +10', 'float-block');
    }
  } else {
    logLine(combat, `${enemy.name}: ${move.label || 'waits'}.`);
  }
  if (move.block && move.kind === 'attack') enemy.block += move.block;
  enemy.moveIdx++;
  enemy.intent = currentMove(enemy);
  checkCombatEnd(run, combat, fx);
}

export function endPlayerTurn(run, combat, fx) {
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  // Your own venom ticks, statuses fade.
  if (combat.poison > 0) {
    const tick = combat.poison;
    combat.poison = Math.max(0, combat.poison - 1);
    damagePlayer(run, combat, tick, fx, { piercing: true });
    logLine(combat, `Venom burns you for ${tick}.`);
  }
  combat.weak = Math.max(0, combat.weak - 1);
  combat.vuln = Math.max(0, combat.vuln - 1);
  for (const e of combat.enemies) {
    e.weak = Math.max(0, e.weak - 1);
    e.vuln = Math.max(0, e.vuln - 1);
  }
  checkCombatEnd(run, combat, fx);
}

export function checkCombatEnd(run, combat, fx) {
  if (combat.over) return;
  if (run.hp <= 0 && run.relics.includes('phoenixfeather') && !run.phoenixUsed) {
    run.phoenixUsed = true;
    run.hp = 20;
    logLine(combat, '🪶 The Phoenix Feather burns — you refuse to drown!');
    fx?.float?.('hero', '🪶 REVIVED', 'float-big');
  } else if (run.hp <= 0) {
    run.hp = 0;
    combat.over = true;
    combat.won = false;
    fx?.sound?.('defeat');
  } else if (livingEnemies(combat).length === 0) {
    combat.over = true;
    combat.won = true;
    fx?.sound?.('victory');
  }
}

// Tonics: drunk from the belt, no Air cost.
export function usePotion(run, combat, potion, fx) {
  const f = potion.fx;
  if (f.energy) { combat.energy += f.energy; fx?.float?.('hero', `⚡ +${f.energy}`, 'float-energy'); }
  if (f.heal) { run.hp = Math.min(run.maxHp, run.hp + f.heal); fx?.float?.('hero', `💚 +${f.heal}`, 'float-heal'); fx?.sound?.('heal'); }
  if (f.block) { combat.block += f.block; fx?.float?.('hero', `🛡️ +${f.block}`, 'float-block'); fx?.sound?.('block'); }
  if (f.draw) drawCards(run, combat, f.draw, fx);
  if (f.poisonAll) for (const e of livingEnemies(combat)) applyPoison(run, e, f.poisonAll, fx);
  if (f.vulnAll) for (const e of livingEnemies(combat)) e.vuln += f.vulnAll;
  if (f.str) combat.str += f.str;
  if (f.gold) { run.gold += f.gold; run.stats.goldEarned += f.gold; }
  if (f.dmgAll) for (const e of livingEnemies(combat)) damageEnemy(run, combat, e, f.dmgAll, fx);
  logLine(combat, `You drink ${potion.name}.`);
  checkCombatEnd(run, combat, fx);
}
