// state.js — one dive: the diver, the deck, the descent chart, and the
// strange things that happen between fights. Pure data + map generation;
// rendering and combat live in their own files.

import { Rng } from './rng.js';
import { starterDeck, REWARD_POOL, RELICS, POTIONS } from './cards.js';

export const FLOORS = 15; // 3 acts × 5 rows of rooms, then the Vault itself
export const ACTS = [
  { name: 'ACT I — THE SUNLIT WRECKS', depth: '0–600 m', icon: '☀️' },
  { name: 'ACT II — THE DROWNED BANK', depth: '600–1,200 m', icon: '🏦' },
  { name: 'ACT III — THE TRENCH OF TEETH', depth: '1,200–1,560 m', icon: '🦷' },
];
export const actForRow = (row) => ACTS[Math.min(2, Math.floor(row / 5))];

export function newRun(seedText) {
  const rng = new Rng(seedText);
  return {
    seed: seedText,
    rng,
    hp: 82,
    maxHp: 82,
    gold: 55,
    deck: starterDeck(),
    relics: [],
    potions: ['air', null, null],
    map: generateMap(rng),
    nodeId: null, // null = still on the surface
    floor: 0,
    stats: { fights: 0, kills: 0, cardsPlayed: 0, goldEarned: 0, elites: 0, damageDealt: 0 },
    over: false,
    won: false,
  };
}

// A branching descent chart: FLOORS rows of rooms wired to the row below,
// ending in one Vault door. Every room is reachable from the surface and
// every path ends at the boss — the choice is which dangers to buy.
export function generateMap(rng) {
  const rows = [];
  let id = 0;
  for (let row = 0; row < FLOORS; row++) {
    const count = row === 0 ? 3 : rng.weighted([[4, 3], [5, 2], [3, 1]]);
    const nodes = [];
    for (let col = 0; col < count; col++) {
      nodes.push({
        id: id++, row, col,
        x: count === 1 ? 0.5 : 0.09 + (0.82 * col) / (count - 1) + rng.next() * 0.04 - 0.02,
        type: 'combat', next: [], visited: false,
      });
    }
    rows.push(nodes);
  }
  const boss = { id: id++, row: FLOORS, col: 0, x: 0.5, type: 'boss', next: [], visited: false };
  rows.push([boss]);

  for (let row = 0; row < FLOORS; row++) {
    const here = rows[row];
    const below = rows[row + 1];
    for (const node of here) {
      const sorted = [...below].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && Math.abs(sorted[1].x - node.x) < 0.3 && rng.chance(0.6)) node.next.push(sorted[1].id);
      if (sorted[2] && Math.abs(sorted[2].x - node.x) < 0.3 && rng.chance(0.14)) node.next.push(sorted[2].id);
      node.next = [...new Set(node.next)];
    }
    // No orphan rooms: anything below with no way in gets wired from its
    // nearest neighbour above.
    for (const target of below) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = [...here].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }

  for (let row = 0; row < FLOORS; row++) {
    for (const node of rows[row]) node.type = roomType(rng, row);
  }
  // Guaranteed landmarks so every descent has a shape.
  rows[4][rng.int(0, rows[4].length - 1)].type = 'treasure'; // end of Act I
  rows[6][rng.int(0, rows[6].length - 1)].type = 'shop';
  rows[8][rng.int(0, rows[8].length - 1)].type = 'elite';
  rows[9][rng.int(0, rows[9].length - 1)].type = 'treasure'; // end of Act II
  rows[11][rng.int(0, rows[11].length - 1)].type = 'shop';
  rows[12][rng.int(0, rows[12].length - 1)].type = 'elite';
  for (const node of rows[FLOORS - 1]) node.type = 'rest'; // breathe before the Vault

  return { rows, bossId: boss.id, byId: Object.fromEntries(rows.flat().map((n) => [n.id, n])) };
}

function roomType(rng, row) {
  if (row === 0) return 'combat';
  if (row === 1) return rng.weighted([['combat', 8], ['event', 2]]);
  return rng.weighted([
    ['combat', 46], ['event', 14], ['elite', row >= 3 ? 13 : 0],
    ['rest', 12], ['shop', 9], ['treasure', 5],
  ]);
}

export function reachableNodes(run) {
  if (run.nodeId === null) return run.map.rows[0];
  const current = run.map.byId[run.nodeId];
  return current.next.map((id) => run.map.byId[id]);
}

// ---- rewards & loot rolls ----
export function rollCardChoices(rng, count = 3, eliteBoost = false) {
  const choices = [];
  let guard = 0;
  while (choices.length < count && guard++ < 60) {
    const rarity = rng.weighted(eliteBoost
      ? [['common', 34], ['uncommon', 42], ['rare', 24]]
      : [['common', 58], ['uncommon', 32], ['rare', 10]]);
    const pool = REWARD_POOL.filter((c) => c.rarity === rarity && !choices.some((x) => x.id === c.id));
    if (pool.length) choices.push({ id: rng.pick(pool).id, up: false });
  }
  return choices;
}

export function rollRelic(run) {
  const pool = RELICS.filter((r) => !run.relics.includes(r.id));
  return pool.length ? run.rng.pick(pool) : null;
}

export function rollPotion(rng) {
  return rng.pick(POTIONS).id;
}

export function gainRelic(run, relic) {
  if (!relic || run.relics.includes(relic.id)) return;
  run.relics.push(relic.id);
  if (relic.id === 'hull') { run.maxHp += 14; run.hp = Math.min(run.maxHp, run.hp + 14); }
}

export function gainPotion(run, potionId) {
  const slot = run.potions.indexOf(null);
  if (slot === -1) return false;
  run.potions[slot] = potionId;
  return true;
}

export function heal(run, amount) {
  run.hp = Math.min(run.maxHp, run.hp + amount);
}

export function gainGold(run, amount) {
  run.gold += amount;
  run.stats.goldEarned += amount;
}

// ---- strange currents: events with a real choice and a real price ----
export const EVENTS = [
  {
    id: 'shrine', icon: '🗿', title: 'The Listening Statue',
    text: 'A stone face the size of a house. Its ear is a perfect spiral shell. Old divers swear it trades memories for strength — and that it always keeps the change.',
    choices: [
      { label: 'Whisper a memory', desc: 'Lose 7 HP. Gain a random relic.', outcome: { hp: -7, relic: true, text: 'The statue sighs, satisfied. Something brass and warm settles into your rig.' } },
      { label: 'Listen instead', desc: 'Heal 12 HP.', outcome: { heal: 12, text: 'Inside the shell: your own heartbeat, slowed to a calm, deep rhythm.' } },
      { label: 'Swim on', desc: 'Nothing happens.', outcome: { text: 'Some doors are better left unopened. This one had ears.' } },
    ],
  },
  {
    id: 'wreck', icon: '🚢', title: 'A Fresh Wreck',
    text: 'A courier sub, still warm, its cargo hatch jammed half-open. Pearls glitter inside. So does something with too many joints, folded in the dark.',
    choices: [
      { label: 'Reach in fast', desc: 'Gain 70–110 pearls. Take 9 damage.', outcome: { gold: [70, 110], hp: -9, text: 'You come away rich and bleeding. The joints unfold behind you, too late.' } },
      { label: 'Pry it properly', desc: 'Gain a random card.', outcome: { card: true, text: 'Slow work, but the cargo is yours: a new trick for the deck.' } },
      { label: 'Mark it and leave', desc: 'Heal 6 HP.', outcome: { heal: 6, text: 'You rest in the lee of the hull and watch the snow of the deep fall.' } },
    ],
  },
  {
    id: 'garden', icon: '🪸', title: 'The Glass Garden',
    text: 'Coral like blown glass, chiming in the current. One bloom pulses with a slow, edible-looking light. The gardener — whatever it is — is nowhere to be seen.',
    choices: [
      { label: 'Eat the bloom', desc: 'Gain 8 Max HP. Gain a random tonic.', outcome: { maxHp: 8, potion: true, text: 'It tastes of lightning and plums. Your ribs feel… roomier.' } },
      { label: 'Cut a cutting', desc: 'Upgrade a random card.', outcome: { upgradeRandom: true, text: 'The cutting grafts itself onto your gear and sharpens something.' } },
      { label: 'Take pearls, leave roots', desc: 'Gain 45 pearls.', outcome: { gold: [45, 45], text: 'The chimes follow you for a long way down.' } },
    ],
  },
  {
    id: 'toll', icon: '🦑', title: 'The Tollkeeper',
    text: 'An octopus in a waistcoat of woven kelp extends one arm, palm up, with enormous dignity. A hand-painted sign reads: DEEPER = DEARER.',
    choices: [
      { label: 'Pay the toll', desc: 'Pay 50 pearls. Gain a random relic.', outcome: { gold: [-50, -50], relic: true, text: 'It bows, produces a relic from nowhere, and vanishes in a puff of ink.' } },
      { label: 'Haggle', desc: '50%: gain 60 pearls. 50%: lose 10 HP.', outcome: { gamble: true, text: '' } },
      { label: 'Swim around', desc: 'Lose 4 HP to the current.', outcome: { hp: -4, text: 'The current is rude. The Tollkeeper watches, unoffended, already richer in principle.' } },
    ],
  },
  {
    id: 'bell', icon: '🔔', title: 'The Drowned Bell',
    text: 'A ship\'s bell, green with age, hanging in a cathedral of ribs. Strike it and something below will answer. Divers ring it for luck, or for company.',
    choices: [
      { label: 'Ring it once', desc: 'Upgrade a random card. Lose 5 HP.', outcome: { upgradeRandom: true, hp: -5, text: 'The note rolls down the trench like a slow wave. Your gear hums in sympathy.' } },
      { label: 'Ring it thrice', desc: 'Gain a rare card. Take 12 damage.', outcome: { rareCard: true, hp: -12, text: 'The answer is immediate, enormous, and — mercifully — only curious.' } },
      { label: 'Touch it gently', desc: 'Heal 9 HP.', outcome: { heal: 9, text: 'A single soft tone, like the sea clearing its throat.' } },
    ],
  },
  {
    id: 'casino', icon: '🎰', title: 'The Sunken Casino',
    text: 'A roulette wheel the size of a carriage, still spinning after a century. A brass plaque reads: THE HOUSE ALWAYS SINKS. Chips are pearls. The croupier is a crab in a bow tie.',
    choices: [
      { label: 'Bet 40 pearls on black', desc: '50%: gain 120 pearls. 50%: lose 40.', outcome: { gamble: true, text: '' } },
      { label: 'Pocket a lucky chip', desc: 'Gain a random tonic.', outcome: { potion: true, text: 'The crab pretends not to notice. Professional courtesy.' } },
      { label: 'Watch one spin', desc: 'Upgrade a random card.', outcome: { upgradeRandom: true, text: 'The wheel teaches you something about timing. Everything clicks.' } },
    ],
  },
  {
    id: 'library', icon: '📚', title: 'The Drowned Library',
    text: 'Shelves of ledgers, charts and love letters, all perfectly preserved in oilskin. One volume glows faintly: THE COMPLETE SALVAGE MANUAL, annotated in three hands.',
    choices: [
      { label: 'Study the manual', desc: 'Gain a random card. Heal 5 HP.', outcome: { card: true, heal: 5, text: 'Chapter one: breathe. Chapter two: everything else.' } },
      { label: 'Read the love letters', desc: 'Heal 14 HP.', outcome: { heal: 14, text: 'Someone waited on a pier for forty years. You surface in your heart, briefly.' } },
      { label: 'Sell the charts', desc: 'Gain 65 pearls.', outcome: { gold: [65, 65], text: 'The Shell Market pays well for other people\'s shortcuts.' } },
    ],
  },
  {
    id: 'forge', icon: '⚒️', title: 'The Vent Forge',
    text: 'A blacksmith\'s anvil bolted over a hydrothermal vent, hammer still warm. A sign, hammered flat: ONE UPGRADE. NO REFUNDS. NO QUESTIONS.',
    choices: [
      { label: 'Forge your gear', desc: 'Upgrade a random card. Lose 6 HP.', outcome: { upgradeRandom: true, hp: -6, text: 'Sparks rise like reverse snow. Your kit hums, sharper.' } },
      { label: 'Quench in the vent', desc: 'Gain 8 Max HP.', outcome: { maxHp: 8, text: 'The heat rewires something in your ribs. Sturdier now.' } },
      { label: 'Take the spare hammer', desc: 'Gain a random relic.', outcome: { relic: true, text: 'It fits your rig like it was always yours. Perhaps it was.' } },
    ],
  },
  {
    id: 'choir', icon: '🎶', title: 'The Siren Choir',
    text: 'Five silhouettes on a ridge of wreckage, singing in harmony so beautiful your compass spins. They wave you closer, smiling with too many teeth.',
    choices: [
      { label: 'Sing along', desc: 'Gain a rare card. Lose 10 HP.', outcome: { rareCard: true, hp: -10, text: 'Your voice cracks. Theirs does not. The song stays in your deck.' } },
      { label: 'Plug your ears, swim past', desc: 'Gain 50 pearls.', outcome: { gold: [50, 50], text: 'Pearls litter the ridge — offerings from less careful divers.' } },
      { label: 'Offer a tonic', desc: 'Heal 16 HP.', outcome: { heal: 16, text: 'They accept with a bow and sing your wounds closed.' } },
    ],
  },
  {
    id: 'vaultdoor', icon: '🚪', title: 'A Door With No Wall',
    text: 'A bank vault door stands alone on the silt, slightly ajar, light leaking from the seam. Behind it: either treasure, or the reason the bank drowned.',
    choices: [
      { label: 'Open it wide', desc: 'Gain a random relic. Take 11 damage.', outcome: { relic: true, hp: -11, text: 'Both, as it turns out. You keep the treasure. The other thing keeps a bite.' } },
      { label: 'Peek through the seam', desc: 'Gain 80 pearls.', outcome: { gold: [80, 80], text: 'A shelf of pearl sacks, just within arm\'s reach. Just.' } },
      { label: 'Knock politely', desc: 'Heal 10 HP.', outcome: { heal: 10, text: 'Something knocks back, twice, and the current turns kind.' } },
    ],
  },
];
