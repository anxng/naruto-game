import { Character } from '../types/game';

/**
 * Canonical roster. Stats/abilities MUST stay in sync with
 * server/internal/models/roster.go — the server re-derives the character
 * from the id alone, so client-sent numbers are never trusted.
 */
export const CHARACTERS: Character[] = [
  {
    id: 'naruto', name: 'Naruto Uzumaki', title: 'The Seventh Hokage', role: 'Balanced',
    description: 'Unpredictable brawler with Nine-Tails chakra. Forgiving range, solid HP pool.',
    avatar: '🍜', difficulty: 1,
    theme: { primary: '#f97316', secondary: '#1e3a8a', accent: '#facc15', hair: '#fbbf24', hairStyle: 'spiky', skin: '#f1c27d', eyes: '#2563eb', accessory: 'none', whiskers: true, stripe: '#111827' },
    stats: { health: 100, speed: 85, attack: 80 },
    abilities: {
      basic: { name: 'Rasengan', damage: 15, cooldown: 1000, range: 50 },
      special: { name: 'Shadow Clone Jutsu', damage: 30, cooldown: 8000, range: 100 },
    },
  },
  {
    id: 'sasuke', name: 'Sasuke Uchiha', title: 'Shadow Hokage', role: 'Striker',
    description: 'High-damage precision fighter. Chidori chains punish anyone who stays in range.',
    avatar: '⚡', difficulty: 3,
    theme: { primary: '#e5e7eb', secondary: '#1f2937', accent: '#38bdf8', hair: '#111827', hairStyle: 'duck', skin: '#f1c27d', eyes: '#dc2626', accessory: 'katana', crest: true, ropeBelt: '#7c3aed' },
    stats: { health: 90, speed: 90, attack: 95 },
    abilities: {
      basic: { name: 'Chidori', damage: 18, cooldown: 1200, range: 60 },
      special: { name: 'Amaterasu', damage: 35, cooldown: 10000, range: 80 },
    },
  },
  {
    id: 'itachi', name: 'Itachi Uchiha', title: 'The Phantom', role: 'Assassin',
    description: 'Fragile genjutsu master. Longest basic reach; Tsukuyomi deletes almost half a health bar.',
    avatar: '👁️', difficulty: 4,
    theme: { primary: '#111827', secondary: '#450a0a', accent: '#ef4444', hair: '#111827', hairStyle: 'long', skin: '#f5d7b5', eyes: '#dc2626', accessory: 'none', akatsuki: true, crest: true },
    stats: { health: 85, speed: 95, attack: 90 },
    abilities: {
      basic: { name: 'Kunai Throw', damage: 12, cooldown: 800, range: 120 },
      special: { name: 'Tsukuyomi', damage: 40, cooldown: 12000, range: 90 },
    },
  },
  {
    id: 'kakashi', name: 'Kakashi Hatake', title: 'The Copy Ninja', role: 'Versatile',
    description: 'Calm all-rounder with copied jutsu. Kamui snipes from mid-range.',
    avatar: '🐺', difficulty: 3,
    theme: { primary: '#065f46', secondary: '#111827', accent: '#38bdf8', hair: '#e5e7eb', hairStyle: 'tall', skin: '#f1c27d', eyes: '#111827', accessory: 'none', faceMask: true, vest: '#2f5d3a', tiltedHeadband: true },
    stats: { health: 92, speed: 88, attack: 88 },
    abilities: {
      basic: { name: 'Lightning Blade', damage: 16, cooldown: 1100, range: 55 },
      special: { name: 'Kamui', damage: 38, cooldown: 11000, range: 90 },
    },
  },
  {
    id: 'sakura', name: 'Sakura Haruno', title: 'Medical Ninja', role: 'Bruiser',
    description: 'Slowest feet, heaviest fists. Highest HP pool — trade hits and win the war of attrition.',
    avatar: '🌸', difficulty: 2,
    theme: { primary: '#dc2626', secondary: '#831843', accent: '#f9a8d4', hair: '#f472b6', hairStyle: 'long', skin: '#ffd9b3', eyes: '#059669', accessory: 'none' },
    stats: { health: 108, speed: 76, attack: 92 },
    abilities: {
      basic: { name: 'Chakra Punch', damage: 20, cooldown: 1300, range: 48 },
      special: { name: 'Sakura Impact', damage: 34, cooldown: 9000, range: 70 },
    },
  },
  {
    id: 'hinata', name: 'Hinata Hyuga', title: 'Byakugan Princess', role: 'Skirmisher',
    description: 'Fastest basic cycle in the roster. Gentle Fist overwhelms with pressure.',
    avatar: '🪷', difficulty: 2,
    theme: { primary: '#5b21b6', secondary: '#ede9fe', accent: '#a78bfa', hair: '#312e81', hairStyle: 'long', skin: '#ffe4c4', eyes: '#ddd6fe', accessory: 'none', byakugan: true },
    stats: { health: 88, speed: 84, attack: 80 },
    abilities: {
      basic: { name: 'Gentle Fist', damage: 13, cooldown: 700, range: 52 },
      special: { name: 'Twin Lion Fists', damage: 28, cooldown: 8000, range: 78 },
    },
  },
  {
    id: 'gaara', name: 'Gaara', title: 'Kazekage of the Sand', role: 'Zoner',
    description: 'Slow on foot, controls huge space with sand. Never let him set his range.',
    avatar: '🏜️', difficulty: 3,
    theme: { primary: '#92400e', secondary: '#451a03', accent: '#f59e0b', hair: '#991b1b', hairStyle: 'short', skin: '#f5d7b5', eyes: '#0d9488', accessory: 'gourd', foreheadKanji: '愛' },
    stats: { health: 97, speed: 72, attack: 86 },
    abilities: {
      basic: { name: 'Sand Shuriken', damage: 14, cooldown: 1000, range: 135 },
      special: { name: 'Sand Burial', damage: 36, cooldown: 10500, range: 115 },
    },
  },
  {
    id: 'obito', name: 'Obito Uchiha', title: 'The Masked Man', role: 'Rushdown',
    description: 'Blinks through attacks with Kamui. Relentless mid-range fireball pressure.',
    avatar: '🌀', difficulty: 4,
    theme: { primary: '#111827', secondary: '#374151', accent: '#f97316', hair: '#374151', hairStyle: 'short', skin: '#f1c27d', eyes: '#ef4444', accessory: 'mask', akatsuki: true },
    stats: { health: 94, speed: 92, attack: 90 },
    abilities: {
      basic: { name: 'Fireball Jutsu', damage: 17, cooldown: 1000, range: 118 },
      special: { name: 'Kamui Rift', damage: 39, cooldown: 11500, range: 92 },
    },
  },
  {
    id: 'madara', name: 'Madara Uchiha', title: 'Ghost of the Uchiha', role: 'Boss',
    description: 'The final boss. Massive HP, heavy Susanoo slashes, and a meteor for a special.',
    avatar: '🔥', difficulty: 5,
    theme: { primary: '#7f1d1d', secondary: '#111827', accent: '#fbbf24', hair: '#111827', hairStyle: 'tall', skin: '#f1c27d', eyes: '#a855f7', accessory: 'fan', armor: true },
    stats: { health: 112, speed: 86, attack: 98 },
    abilities: {
      basic: { name: 'Susanoo Blade', damage: 21, cooldown: 1400, range: 72 },
      special: { name: 'Tengai Shinsei', damage: 45, cooldown: 13000, range: 135 },
    },
  },
  {
    id: 'shisui', name: 'Shisui Uchiha', title: 'The Teleporter', role: 'Assassin',
    description: 'Body-flicker phantom with the ultimate genjutsu. Fastest feet in the roster — blink in, strike, vanish.',
    avatar: '🌠', difficulty: 4,
    theme: { primary: '#134e4a', secondary: '#111827', accent: '#2dd4bf', hair: '#111827', hairStyle: 'spiky', skin: '#f1c27d', eyes: '#dc2626', accessory: 'katana', crest: true },
    stats: { health: 88, speed: 97, attack: 90 },
    abilities: {
      basic: { name: 'Body Flicker Slash', damage: 16, cooldown: 900, range: 65 },
      special: { name: 'Kotoamatsukami', damage: 42, cooldown: 12000, range: 95 },
    },
  },
  {
    id: 'guy', name: 'Might Guy', title: 'The Noble Green Beast', role: 'Rushdown',
    description: 'Pure taijutsu, zero ninjutsu. Opens the Eight Gates and ends fights by force alone.',
    avatar: '🍃', difficulty: 3,
    theme: { primary: '#16a34a', secondary: '#052e16', accent: '#fde047', hair: '#111827', hairStyle: 'short', skin: '#e8b88a', eyes: '#111827', accessory: 'none', thickBrows: true, stripe: '#052e16' },
    stats: { health: 105, speed: 94, attack: 95 },
    abilities: {
      basic: { name: 'Leaf Hurricane', damage: 18, cooldown: 900, range: 55 },
      special: { name: 'Eight Inner Gates', damage: 44, cooldown: 12000, range: 80 },
    },
  },
  {
    id: 'jiraiya', name: 'Jiraiya', title: 'The Toad Sage', role: 'Versatile',
    description: 'Sannin sage who fights with oil fire and summoned toads. Dangerous at every range.',
    avatar: '🐸', difficulty: 3,
    theme: { primary: '#b91c1c', secondary: '#111827', accent: '#fb923c', hair: '#e5e7eb', hairStyle: 'long', skin: '#f1c27d', eyes: '#111827', accessory: 'none' },
    stats: { health: 100, speed: 82, attack: 88 },
    abilities: {
      basic: { name: 'Flame Bomb Jutsu', damage: 16, cooldown: 1100, range: 90 },
      special: { name: 'Summoning: Gamabunta', damage: 38, cooldown: 11000, range: 110 },
    },
  },
  {
    id: 'shikamaru', name: 'Shikamaru Nara', title: 'The Lazy Strategist', role: 'Zoner',
    description: 'Fights ten moves ahead. Traps you with shadows from across the arena — approach carefully.',
    avatar: '🦌', difficulty: 2,
    theme: { primary: '#065f46', secondary: '#111827', accent: '#84cc16', hair: '#111827', hairStyle: 'ponytail', skin: '#f1c27d', eyes: '#111827', accessory: 'none', vest: '#3f6212' },
    stats: { health: 90, speed: 80, attack: 78 },
    abilities: {
      basic: { name: 'Shadow Imitation', damage: 13, cooldown: 1000, range: 125 },
      special: { name: 'Shadow Dominance', damage: 36, cooldown: 10500, range: 115 },
    },
  },
  {
    id: 'orochimaru', name: 'Orochimaru', title: 'Sannin of Snakes', role: 'Assassin',
    description: 'Immortal snake sage. Kusanagi strikes and the eight-headed Yamata crush pursuers.',
    avatar: '🐍', difficulty: 4,
    theme: { primary: '#c4b5fd', secondary: '#4c1d95', accent: '#c084fc', hair: '#111827', hairStyle: 'long', skin: '#e7e5e4', eyes: '#facc15', accessory: 'katana' },
    stats: { health: 95, speed: 88, attack: 92 },
    abilities: {
      basic: { name: 'Snake Strike', damage: 17, cooldown: 1050, range: 75 },
      special: { name: 'Eight Branches', damage: 40, cooldown: 11500, range: 100 },
    },
  },
  {
    id: 'danzo', name: 'Danzo Shimura', title: 'Darkness of the Village', role: 'Strategist',
    description: 'Root commander hiding a stolen Sharingan. Vacuum winds and Izanagi rewrite his mistakes.',
    avatar: '🌪️', difficulty: 4,
    theme: { primary: '#1e3a8a', secondary: '#111827', accent: '#93c5fd', hair: '#9ca3af', hairStyle: 'short', skin: '#e8b88a', eyes: '#dc2626', accessory: 'none' },
    stats: { health: 102, speed: 84, attack: 94 },
    abilities: {
      basic: { name: 'Wind Vacuum Wave', damage: 18, cooldown: 1150, range: 105 },
      special: { name: 'Izanagi', damage: 43, cooldown: 12500, range: 85 },
    },
  },
  {
    id: 'hashirama', name: 'Hashirama Senju', title: 'First Hokage', role: 'Bruiser',
    description: 'God of Shinobi and founder of the Leaf. Wood-release roots crush entire battlefields.',
    avatar: '🌳', difficulty: 4,
    theme: { primary: '#3f3f46', secondary: '#991b1b', accent: '#4ade80', hair: '#111827', hairStyle: 'long', skin: '#e8b88a', eyes: '#451a03', accessory: 'none', armor: true },
    stats: { health: 115, speed: 78, attack: 92 },
    abilities: {
      basic: { name: 'Wood Style: Branch Attack', damage: 19, cooldown: 1200, range: 65 },
      special: { name: 'Deep Forest Emergence', damage: 40, cooldown: 11500, range: 110 },
    },
  },
  {
    id: 'tsunade', name: 'Tsunade', title: 'Fifth Hokage', role: 'Bruiser',
    description: 'Legendary Sannin medic whose punch can crater the ground. Slow to anger, fatal to underestimate.',
    avatar: '💎', difficulty: 3,
    theme: { primary: '#166534', secondary: '#e7e5e4', accent: '#c084fc', hair: '#fde68a', hairStyle: 'long', skin: '#ffd9b3', eyes: '#92400e', accessory: 'none', seal: true },
    stats: { health: 110, speed: 80, attack: 96 },
    abilities: {
      basic: { name: 'Sky Kick', damage: 20, cooldown: 1250, range: 55 },
      special: { name: 'Heavenly Foot of Pain', damage: 42, cooldown: 12000, range: 85 },
    },
  },
  {
    id: 'hiruzen', name: 'Hiruzen Sarutobi', title: 'The Professor', role: 'Versatile',
    description: 'Third Hokage who mastered every Leaf technique. Fire-style barrages backed by Enma\u2019s staff.',
    avatar: '🐒', difficulty: 3,
    theme: { primary: '#991b1b', secondary: '#1f2937', accent: '#fbbf24', hair: '#e5e7eb', hairStyle: 'short', skin: '#e8b88a', eyes: '#451a03', accessory: 'staff', beard: true },
    stats: { health: 98, speed: 82, attack: 90 },
    abilities: {
      basic: { name: 'Dragon Flame Jutsu', damage: 16, cooldown: 1050, range: 100 },
      special: { name: 'Summoning: Enma', damage: 39, cooldown: 11500, range: 105 },
    },
  },
];

const byId = new Map(CHARACTERS.map((c) => [c.id, c]));

export function getCharacter(id: string | undefined): Character | undefined {
  return id ? byId.get(id) : undefined;
}

export const ROLES = ['All', ...Array.from(new Set(CHARACTERS.map((c) => c.role ?? 'Other')))];
