export interface Character {
  id: string;
  name: string;
  description: string;
  avatar: string;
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

export interface GameInput {
  action: 'move' | 'attack' | 'special' | 'dash' | 'jump';
  data: any;
  timestamp: number;
}