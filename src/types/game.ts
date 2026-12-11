export interface CharacterTheme {
  /** Jacket / cloak colour */
  primary: string;
  /** Pants / trim colour */
  secondary: string;
  /** FX + aura colour */
  accent: string;
  hair: string;
  hairStyle: 'spiky' | 'tall' | 'long' | 'short' | 'hood';
  skin: string;
  eyes: string;
  accessory: 'none' | 'katana' | 'gourd' | 'mask' | 'fan';
  /** Kakashi-style lower-face mask */
  faceMask?: boolean;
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