// cards.js — the whole card pool, relics and tonics as data. Combat reads
// the `fx` fields; the card face text is generated from them, so a card can
// never promise one thing and do another. `up` is the upgraded version.

export const RARITY = {
  starter: { label: 'Starter', frame: '#7d8fa3', glow: '#9fb4c9' },
  common: { label: 'Common', frame: '#3fa7a0', glow: '#5fd6cc' },
  uncommon: { label: 'Uncommon', frame: '#4a7fd6', glow: '#7fb0ff' },
  rare: { label: 'Rare', frame: '#e0a83c', glow: '#ffd166' },
};

const C = (id, name, cost, type, rarity, target, icon, hue, fx, up = {}) =>
  ({ id, name, cost, type, rarity, target, icon, hue, fx, up });

export const CARDS = [
  // ---- starter deck ----
  C('jab', 'Harpoon Jab', 1, 'attack', 'starter', 'enemy', 'harpoon', 190, { dmg: 6 }, { fx: { dmg: 9 } }),
  C('brace', 'Bulkhead Brace', 1, 'skill', 'starter', 'none', 'shield', 210, { block: 5 }, { fx: { block: 8 } }),
  C('flare', 'Lantern Flare', 1, 'attack', 'starter', 'enemy', 'lantern', 38, { dmg: 4, vuln: 1 }, { fx: { dmg: 6, vuln: 2 } }),

  // ---- common ----
  C('anchor', 'Rusty Anchor', 1, 'attack', 'common', 'enemy', 'anchor', 16, { dmg: 8 }, { fx: { dmg: 11 } }),
  C('net', 'Net Cast', 1, 'attack', 'common', 'enemy', 'net', 150, { dmg: 4, weak: 1 }, { fx: { dmg: 6, weak: 2 } }),
  C('suit', 'Pressure Suit', 1, 'skill', 'common', 'none', 'suit', 200, { block: 7 }, { fx: { block: 10 } }),
  C('breath', 'Quick Breath', 0, 'skill', 'common', 'none', 'bubble', 185, { draw: 2, exhaust: true }, { fx: { draw: 3 } }),
  C('shards', 'Barnacle Shards', 1, 'attack', 'common', 'enemy', 'shard', 280, { dmg: 3, hits: 2 }, { fx: { dmg: 4 } }),
  C('sonar', 'Sonar Ping', 0, 'skill', 'common', 'enemy', 'sonar', 170, { vuln: 1, draw: 1 }, { fx: { vuln: 2 } }),
  C('chum', 'Chum Bucket', 1, 'skill', 'common', 'enemy', 'bucket', 350, { poison: 5 }, { fx: { poison: 8 } }),
  C('ballast', 'Ballast Drop', 2, 'attack', 'common', 'enemy', 'weight', 230, { dmg: 15 }, { fx: { dmg: 19 } }),
  C('patch', 'Patch Kit', 1, 'skill', 'common', 'none', 'patch', 120, { block: 4, heal: 3, exhaust: true }, { fx: { block: 6, heal: 5 } }),
  C('hook', 'Tide Hook', 1, 'attack', 'common', 'enemy', 'hook', 195, { dmg: 6, draw: 1 }, { fx: { dmg: 9 } }),
  C('silt', 'Silt Cloud', 1, 'skill', 'common', 'all', 'cloud', 45, { block: 5, weakAll: 1 }, { fx: { block: 8 } }),
  C('kelp', 'Kelp Wrap', 1, 'skill', 'common', 'none', 'kelp', 135, { block: 6, draw: 1 }, { fx: { block: 9 } }),

  // ---- uncommon ----
  C('venom', 'Abyssal Venom', 1, 'skill', 'uncommon', 'enemy', 'vial', 110, { poison: 8 }, { fx: { poison: 12 } }),
  C('aegis', 'Coral Aegis', 2, 'skill', 'uncommon', 'none', 'coral', 330, { block: 14 }, { cost: 1 }),
  C('twin', 'Twin Harpoons', 1, 'attack', 'uncommon', 'enemy', 'twin', 190, { dmg: 5, hits: 2 }, { fx: { dmg: 7 } }),
  C('riptide', 'Riptide Sweep', 1, 'attack', 'uncommon', 'all', 'wave', 200, { dmg: 7, aoe: true }, { fx: { dmg: 10 } }),
  C('oil', 'Lantern Oil', 0, 'skill', 'uncommon', 'none', 'oil', 40, { energy: 2, exhaust: true }, { fx: { energy: 3 } }),
  C('spike', 'Pressure Spike', 1, 'attack', 'uncommon', 'enemy', 'spike', 260, { dmgPerBlock: true }, { cost: 0 }),
  C('magnet', 'Salvage Magnet', 1, 'skill', 'uncommon', 'none', 'magnet', 0, { draw: 3 }, { fx: { draw: 4 } }),
  C('barbed', 'Barbed Line', 1, 'attack', 'uncommon', 'enemy', 'line', 100, { dmg: 7, poison: 3 }, { fx: { dmg: 9, poison: 5 } }),
  C('decomp', 'Decompression', 1, 'power', 'uncommon', 'none', 'gauge', 175, { str: 2 }, { fx: { str: 3 } }),
  C('ink', 'Ink Screen', 1, 'skill', 'uncommon', 'all', 'ink', 265, { weakAll: 2, block: 4 }, { fx: { block: 7 } }),
  C('current', 'Favourable Current', 1, 'skill', 'uncommon', 'none', 'current', 185, { energy: 1, draw: 2 }, { fx: { draw: 3 } }),
  C('pearlknife', 'Pearl Knife', 0, 'attack', 'uncommon', 'enemy', 'knife', 45, { dmg: 5 }, { fx: { dmg: 8 } }),

  // ---- rare ----
  C('heart', 'Leviathan Heart', 2, 'power', 'rare', 'none', 'heart', 345, { str: 3, block: 6 }, { fx: { str: 4, block: 9 } }),
  C('charge', 'Depth Charge', 3, 'attack', 'rare', 'all', 'bomb', 20, { dmg: 19, aoe: true }, { fx: { dmg: 25 } }),
  C('blackpearl', 'The Black Pearl', 0, 'skill', 'rare', 'none', 'pearl', 270, { energy: 2, draw: 2, exhaust: true }, { fx: { draw: 3 } }),
  C('maelstrom', 'Maelstrom', 2, 'attack', 'rare', 'all', 'vortex', 205, { dmg: 11, aoe: true, vulnAll: 2 }, { fx: { dmg: 14, vulnAll: 3 } }),
  C('ironlung', 'Iron Lung', 2, 'power', 'rare', 'none', 'lung', 160, { power: 'ironlung', note: 'Gain +1 Air at the start of every turn.' }, { cost: 1 }),
  C('secondskin', 'Second Skin', 1, 'power', 'rare', 'none', 'shell', 320, { power: 'secondskin', note: 'Gain 4 Block at the start of every turn.' }, { fx: { note: 'Gain 6 Block at the start of every turn.', powerValue: 6 } }),
  C('bloom', 'Catalyst Bloom', 1, 'skill', 'rare', 'enemy', 'bloom', 300, { doublePoison: true }, { cost: 0 }),
  C('grasp', 'Trench Grasp', 2, 'attack', 'rare', 'enemy', 'claw', 240, { dmg: 17, weak: 2 }, { fx: { dmg: 21, weak: 3 } }),
  C('glasscannon', 'Glass Cannon', 2, 'attack', 'rare', 'enemy', 'cannon', 190, { dmg: 4, hits: 4 }, { fx: { dmg: 5 } }),
  C('vaultkey', 'Vault Key', 1, 'power', 'rare', 'none', 'key', 45, { power: 'vaultkey', note: 'Whenever you play 3 cards in a turn, draw 2.' }, { cost: 0 }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const REWARD_POOL = CARDS.filter((c) => c.rarity !== 'starter');

// A deck entry is { id, up } — the definition plus whether it was upgraded.
export function cardDef(entry) {
  const base = CARD_BY_ID[entry.id];
  if (!entry.up) return { ...base, upgraded: false };
  return {
    ...base,
    upgraded: true,
    name: `${base.name}+`,
    cost: base.up.cost ?? base.cost,
    fx: { ...base.fx, ...(base.up.fx || {}) },
  };
}

export function describeCard(def) {
  const f = def.fx;
  const lines = [];
  if (f.note) lines.push(f.note);
  if (f.dmgPerBlock) lines.push('Deal damage equal to your Block.');
  if (f.dmg) lines.push(`Deal ${f.dmg}${f.hits > 1 ? ` × ${f.hits}` : ''} damage${f.aoe ? ' to ALL enemies' : ''}.`);
  if (f.block) lines.push(`Gain ${f.block} Block.`);
  if (f.poison) lines.push(`Apply ${f.poison} Venom.`);
  if (f.doublePoison) lines.push("Double an enemy's Venom.");
  if (f.vuln) lines.push(`Apply ${f.vuln} Exposed.`);
  if (f.vulnAll) lines.push(`Apply ${f.vulnAll} Exposed to ALL.`);
  if (f.weak) lines.push(`Apply ${f.weak} Weak.`);
  if (f.weakAll) lines.push(`Apply ${f.weakAll} Weak to ALL.`);
  if (f.str) lines.push(`Gain ${f.str} Strength.`);
  if (f.energy) lines.push(`Gain ${f.energy} Air.`);
  if (f.draw) lines.push(`Draw ${f.draw} card${f.draw > 1 ? 's' : ''}.`);
  if (f.heal) lines.push(`Heal ${f.heal} HP.`);
  if (f.exhaust) lines.push('Exhaust.');
  return lines;
}

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push({ id: 'jab', up: false });
  for (let i = 0; i < 4; i++) deck.push({ id: 'brace', up: false });
  deck.push({ id: 'flare', up: false });
  return deck;
}

// ---- relics: passive rig mods, one clear rule each ----
export const RELICS = [
  { id: 'compass', name: 'Brass Compass', icon: '🧭', text: 'Draw 1 extra card on the first turn of each fight.' },
  { id: 'hull', name: 'Reinforced Hull', icon: '🛟', text: '+14 Max HP. Heal 14 now.' },
  { id: 'abacus', name: 'Pearl Abacus', icon: '🧮', text: 'Earn 30% more pearls from fights.' },
  { id: 'recycler', name: 'Air Recycler', icon: '♻️', text: 'Every 3rd turn, gain +1 Air.' },
  { id: 'venomvial', name: 'Venom Vial', icon: '🧪', text: 'Your Venom applies +2 extra.' },
  { id: 'plating', name: 'Spiked Plating', icon: '🦔', text: 'Attackers take 3 damage back.' },
  { id: 'lanterncharm', name: 'Lantern Charm', icon: '🏮', text: 'Your first Attack each fight deals +5 damage.' },
  { id: 'medgel', name: 'Med-Gel Rig', icon: '💉', text: 'Heal 3 HP after every fight.' },
  { id: 'doubloon', name: 'Lucky Doubloon', icon: '🪙', text: 'Everything in the shop costs 25% less.' },
  { id: 'anchorchain', name: 'Anchor Chain', icon: '⚓', text: 'Start each fight with 8 Block.' },
  { id: 'pearlheart', name: 'Pearl Heart', icon: '🤍', text: 'Start each fight with 1 Strength.' },
  { id: 'tideclock', name: 'Tide Clock', icon: '🕰️', text: 'At the end of your turn, keep up to 6 Block.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

// ---- tonics: one-shot bottles, three slots on the belt ----
export const POTIONS = [
  { id: 'air', name: 'Air Canister', icon: '🫧', text: 'Gain 2 Air.', fx: { energy: 2 } },
  { id: 'med', name: 'Med Gel', icon: '🩹', text: 'Heal 14 HP.', fx: { heal: 14 } },
  { id: 'venomflask', name: 'Venom Flask', icon: '☠️', text: 'Apply 9 Venom to ALL enemies.', fx: { poisonAll: 9 } },
  { id: 'blast', name: 'Blast Charge', icon: '💥', text: 'Deal 16 damage to ALL enemies.', fx: { dmgAll: 16 } },
  { id: 'iron', name: 'Iron Tonic', icon: '🧲', text: 'Gain 14 Block.', fx: { block: 14 } },
  { id: 'swift', name: 'Swift Draught', icon: '🌊', text: 'Draw 3 cards.', fx: { draw: 3 } },
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

export const KEYWORDS = [
  ['⚡ Air', 'Your energy. Refills every turn; cards cost Air to play.'],
  ['🛡️ Block', 'Absorbs damage. Fades at the start of your turn.'],
  ['☠️ Venom', 'Poison. At the start of its turn the creature takes this much damage, then Venom drops by 1.'],
  ['🎯 Exposed', 'Takes 50% more damage from attacks. Drops by 1 each turn.'],
  ['💤 Weak', 'Deals 25% less attack damage. Drops by 1 each turn.'],
  ['💪 Strength', 'Every attack hit deals this much extra damage.'],
  ['🔥 Exhaust', 'Gone for the rest of the fight once played.'],
];
