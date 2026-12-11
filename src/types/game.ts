export interface CharacterTheme {
  /** Jacket / cloak colour */
  primary: string;
  /** Pants / trim colour */
  secondary: string;
  /** FX + aura colour */
  accent: string;
  hair: string;
  hairStyle: 'spiky' | 'tall' | 'long' | 'short' | 'hood' | 'duck' | 'ponytail';
  skin: string;
  eyes: string;
  accessory: 'none' | 'katana' | 'gourd' | 'mask' | 'fan' | 'staff';
  /** Kakashi-style lower-face mask */
  faceMask?: boolean;
  /** Naruto whisker marks */
  whiskers?: boolean;
  /** Uchiha clan crest on the back/shoulder */
  crest?: boolean;
  /** Sasuke-style rope belt colour (subtle) */
  ropeBelt?: string;
  /** Akatsuki cloak with red clouds */
  akatsuki?: boolean;
  /** Flak/jonin vest colour with pockets */
  vest?: string;
  /** Madara-style spiked shoulder armour */
  armor?: boolean;
  /** Thick eyebrows (Might Guy) */
  thickBrows?: boolean;
  /** Kanji printed on the forehead protector (Gaara) */
  foreheadKanji?: string;
  /** White pupil-less Byakugan eyes (Hinata) */
  byakugan?: boolean;
  /** Tilted headband covering one eye (Kakashi) */
  tiltedHeadband?: boolean;
  /** Purple diamond seal on the forehead protector (Tsunade) */
  seal?: boolean;
  /** White beard on the lower face (Hiruzen) */
  beard?: boolean;
  /** Vertical torso stripe colour (Naruto tracksuit) */
  stripe?: string;
}

export interface Character {
  id: string;
  name: string;
  description: string;
  avatar: string;
  title?: string;
  role?: string;
  difficulty?: number;
  theme?: CharacterTheme;
  stats: {
    health: number;
    speed: number;
    attack: number;
  };
  abilities: {
    basic: Ability;
    special: Ability;
  };
}

export interface Ability {
  name: string;
  damage: number;
  cooldown: number;
  range: number;
}

export interface Player {
  id: string;
  character: Character;
  position: { x: number; y: number };
  health: number;
  maxHealth: number;
  facing: 'left' | 'right';
  state: 'idle' | 'running' | 'jumping' | 'attacking' | 'hurt' | 'dead';
  cooldowns: {
    basic: number;
    special: number;
    dash: number;
  };
  lastAction: number;
}

export interface GameState {
  players: { [id: string]: Player };
  started: boolean;
  ended: boolean;
  winner?: string;
  timestamp: number;
}

export interface RoomInfo {
  id: string;
  players: string[];
  maxPlayers: number;
}

/** Typed payload for every player action (move/attack/dash/jump). */
export interface GameInputData {
  direction?: number;
  type?: 'basic' | 'special';
}

export interface GameInput {
  action: 'move' | 'attack' | 'special' | 'dash' | 'jump';
  data: GameInputData;
  timestamp: number;
}