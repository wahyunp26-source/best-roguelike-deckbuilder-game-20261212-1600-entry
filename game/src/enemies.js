// enemies.js — the abyssal bestiary. Each creature has a move pattern; the
// move it will use next is shown above it as an intent, so every turn is a
// planning problem: block the slam, race the buff, or eat the small hit.
//
// Move kinds: attack {dmg,hits} · block {block} · buff {str} ·
// debuff {weak|vuln|poison} · summon {summon} · idle (a breather).

const E = (id, name, hp, tier, scale, moves) => ({ id, name, hp, tier, scale, moves });

export const ENEMIES = [
  E('eel', 'Glass Eel', [26, 32], 'normal', 1.0, [
    { kind: 'attack', dmg: 7 }, { kind: 'attack', dmg: 4, hits: 2 }, { kind: 'debuff', weak: 1, label: 'Static Nip' },
  ]),
  E('angler', 'Lantern Angler', [34, 42], 'normal', 1.05, [
    { kind: 'attack', dmg: 9 }, { kind: 'buff', str: 2, label: 'Lure Brightens' }, { kind: 'attack', dmg: 12 },
  ]),
  E('crab', 'Coral Crab', [38, 46], 'normal', 1.05, [
    { kind: 'block', block: 9 }, { kind: 'attack', dmg: 10 }, { kind: 'attack', dmg: 6, block: 6 },
  ]),
  E('jelly', 'Jelly Drifter', [22, 28], 'normal', 0.95, [
    { kind: 'debuff', poison: 3, label: 'Sting' }, { kind: 'attack', dmg: 6 }, { kind: 'idle', label: 'Drifting…' },
  ]),
  E('squid', 'Vampire Squid', [30, 38], 'normal', 1.0, [
    { kind: 'attack', dmg: 5, hits: 2 }, { kind: 'debuff', vuln: 1, label: 'Ink Mark' }, { kind: 'attack', dmg: 11 },
  ]),
  E('isopod', 'Isopod Brute', [48, 58], 'normal', 1.15, [
    { kind: 'attack', dmg: 13 }, { kind: 'block', block: 12 }, { kind: 'attack', dmg: 8, hits: 2 },
  ]),
  E('gulper', 'Gulper Maw', [36, 44], 'normal', 1.05, [
    { kind: 'buff', str: 3, label: 'Swallows Light' }, { kind: 'attack', dmg: 10 }, { kind: 'attack', dmg: 14 },
  ]),
  E('wraith', 'Silt Wraith', [28, 34], 'normal', 1.0, [
    { kind: 'debuff', weak: 2, label: 'Cold Current' }, { kind: 'attack', dmg: 8 }, { kind: 'attack', dmg: 5, hits: 3 },
  ]),
  E('mimic', 'Mimic Chest', [44, 52], 'normal', 1.1, [
    { kind: 'attack', dmg: 12 }, { kind: 'block', block: 10 }, { kind: 'attack', dmg: 7, hits: 2 },
  ]),
  E('hatchet', 'Hatchetfish', [18, 24], 'normal', 0.85, [
    { kind: 'attack', dmg: 5 }, { kind: 'attack', dmg: 4, hits: 2 },
  ]),

  E('urchin', 'Spine Urchin', [24, 30], 'normal', 0.9, [
    { kind: 'block', block: 8 }, { kind: 'attack', dmg: 6, hits: 2 },
  ]),
  E('seahorse', 'War Seahorse', [32, 40], 'normal', 1.0, [
    { kind: 'attack', dmg: 10 }, { kind: 'debuff', vuln: 1, label: 'Trumpet Blast' }, { kind: 'attack', dmg: 7, hits: 2 },
  ]),
  E('teller', 'Drowned Teller', [36, 44], 'normal', 1.05, [
    { kind: 'debuff', weak: 1, label: 'Overdraft Fee' }, { kind: 'attack', dmg: 11 }, { kind: 'buff', str: 2, label: 'Collects Interest' },
  ]),
  E('vaultguard', 'Vault Guard', [52, 62], 'normal', 1.15, [
    { kind: 'block', block: 14 }, { kind: 'attack', dmg: 14 }, { kind: 'attack', dmg: 9, block: 8 },
  ]),
  E('lanternshark', 'Lantern Shark', [44, 54], 'normal', 1.2, [
    { kind: 'attack', dmg: 13 }, { kind: 'attack', dmg: 6, hits: 3 }, { kind: 'idle', label: 'Circling in the dark…' },
  ]),
  E('pearlthief', 'Pearl Thief', [28, 36], 'normal', 0.95, [
    { kind: 'attack', dmg: 8 }, { kind: 'debuff', poison: 2, label: 'Numbing Dart' }, { kind: 'attack', dmg: 12 },
  ]),
  E('trenchworm', 'Trench Worm', [58, 70], 'normal', 1.25, [
    { kind: 'attack', dmg: 15 }, { kind: 'debuff', poison: 4, label: 'Acid Spit' }, { kind: 'block', block: 10 },
  ]),
  E('siren', 'Trench Siren', [38, 46], 'normal', 1.05, [
    { kind: 'debuff', weak: 2, label: 'Siren Song' }, { kind: 'attack', dmg: 9, hits: 2 }, { kind: 'buff', str: 2, label: 'Voice Rises' },
  ]),

  // ---- elites: bigger, meaner patterns, a relic for your trouble ----
  E('captain', 'The Drowned Captain', [88, 98], 'elite', 1.35, [
    { kind: 'attack', dmg: 14 }, { kind: 'debuff', weak: 2, label: "Captain's Order" },
    { kind: 'attack', dmg: 7, hits: 3 }, { kind: 'buff', str: 2, label: 'Rallies the Deep' },
  ]),
  E('turtle', 'Crystalback Turtle', [105, 118], 'elite', 1.4, [
    { kind: 'block', block: 16 }, { kind: 'attack', dmg: 16 }, { kind: 'attack', dmg: 10, block: 10 },
  ]),
  E('leviathancalf', 'Pale Leviathan Calf', [95, 108], 'elite', 1.45, [
    { kind: 'attack', dmg: 18 }, { kind: 'idle', label: 'Circling…' }, { kind: 'attack', dmg: 9, hits: 2 },
    { kind: 'debuff', vuln: 2, label: 'Sonar Shriek' },
  ]),

  E('kraken', 'Young Kraken', [110, 125], 'elite', 1.5, [
    { kind: 'attack', dmg: 8, hits: 3 }, { kind: 'debuff', weak: 2, label: 'Crushing Grip' },
    { kind: 'attack', dmg: 20 }, { kind: 'block', block: 14 },
  ]),
  E('banker', 'The First Banker', [100, 112], 'elite', 1.4, [
    { kind: 'buff', str: 3, label: 'Forecloses' }, { kind: 'attack', dmg: 16 },
    { kind: 'debuff', vuln: 2, label: 'Calls the Loan' }, { kind: 'attack', dmg: 9, hits: 3 },
  ]),
  E('anglerking', 'Angler King', [118, 132], 'elite', 1.55, [
    { kind: 'summon', summon: 'hatchet', label: 'Calls the school' }, { kind: 'attack', dmg: 19 },
    { kind: 'debuff', poison: 4, label: 'Venom Lantern' }, { kind: 'attack', dmg: 10, hits: 2 },
  ]),

  // ---- the boss at the bottom of the vault ----
  E('mother', 'MOTHER OF PEARLS', [185, 185], 'boss', 1.52, [
    { kind: 'attack', dmg: 15 }, { kind: 'summon', summon: 'eel', label: 'Spawns a guardian' },
    { kind: 'attack', dmg: 8, hits: 3 }, { kind: 'block', block: 18 },
    { kind: 'buff', str: 3, label: 'The Vault Trembles' }, { kind: 'attack', dmg: 22 },
  ]),
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

// Encounter tables by depth: early floors are gentle, the deep is not.
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['mother'];
  if (kind === 'elite') return [rng.pick(['captain', 'turtle', 'leviathancalf', 'kraken', 'banker', 'anglerking'])];
  const early = [['eel'], ['jelly', 'jelly'], ['hatchet', 'hatchet', 'hatchet'], ['crab'], ['squid'], ['urchin', 'hatchet'], ['seahorse']];
  const mid = [['angler', 'eel'], ['isopod'], ['wraith', 'jelly'], ['gulper'], ['crab', 'hatchet'], ['mimic'], ['teller', 'pearlthief'], ['vaultguard'], ['seahorse', 'urchin']];
  const deep = [['angler', 'squid'], ['isopod', 'eel'], ['gulper', 'wraith'], ['mimic', 'jelly'], ['wraith', 'wraith'], ['isopod', 'crab'], ['lanternshark'], ['trenchworm'], ['siren', 'wraith'], ['vaultguard', 'teller']];
  const table = floor <= 3 ? early : floor <= 7 ? mid : deep;
  return rng.pick(table);
}

export function intentLabel(move, strength = 0) {
  switch (move.kind) {
    case 'attack': {
      const dmg = move.dmg + strength;
      return { icon: '⚔️', text: move.hits > 1 ? `${dmg}×${move.hits}` : `${dmg}`, cls: 'intent-attack',
        title: `Will attack for ${dmg}${move.hits > 1 ? `, ${move.hits} times` : ''}` };
    }
    case 'block': return { icon: '🛡️', text: `${move.block}`, cls: 'intent-block', title: `Will gain ${move.block} Block` };
    case 'buff': return { icon: '💪', text: `+${move.str}`, cls: 'intent-buff', title: move.label || `Gains ${move.str} Strength` };
    case 'debuff': {
      if (move.poison) return { icon: '☠️', text: `${move.poison}`, cls: 'intent-debuff', title: `${move.label || 'Venom'}: applies ${move.poison} Venom to you` };
      if (move.weak) return { icon: '💤', text: `${move.weak}`, cls: 'intent-debuff', title: `${move.label || 'Weak'}: applies ${move.weak} Weak to you` };
      return { icon: '🎯', text: `${move.vuln}`, cls: 'intent-debuff', title: `${move.label || 'Exposed'}: applies ${move.vuln} Exposed to you` };
    }
    case 'summon': return { icon: '🥚', text: '', cls: 'intent-buff', title: move.label || 'Summons help' };
    default: return { icon: '💭', text: '', cls: 'intent-idle', title: move.label || 'Doing nothing this turn' };
  }
}
