import { Character, GameInputData, GameState, Player } from '../types/game';

export const LOCAL_PLAYER_ID = 'local-player';
export const BOT_PLAYER_ID = 'bot-player';

const GROUND_Y = 500;
const MIN_X = 50;
const MAX_X = 1150;
const TICK_MS = 33;

/**
 * Single-player practice engine. Mirrors the Go server rules (range +
 * facing hit checks, cooldowns, dash distance) so solo practice teaches
 * the same timings as online play. Speed stat is honoured here
 * (server uses a fixed step); 85 speed ≈ the online 5px/input.
 */
export class LocalEngine {
  private state: GameState;
  private hurtUntil = new Map<string, number>();
  private jumpUntil = new Map<string, number>();
  private attackUntil = new Map<string, number>();
  private aiNextThink = 0;
  private aiStuck = 0;

  constructor(playerChar: Character, botChar: Character) {
    this.state = this.freshState(playerChar, botChar);
  }

  private freshState(a: Character, b: Character): GameState {
    const mk = (id: string, c: Character, x: number, facing: Player['facing']): Player => ({
      id, character: c,
      position: { x, y: GROUND_Y },
      health: c.stats.health, maxHealth: c.stats.health,
      facing, state: 'idle',
      cooldowns: { basic: 0, special: 0, dash: 0 },
      lastAction: Date.now(),
    });
    return {
      players: { [LOCAL_PLAYER_ID]: mk(LOCAL_PLAYER_ID, a, 200, 'right'), [BOT_PLAYER_ID]: mk(BOT_PLAYER_ID, b, 1000, 'left') },
      started: true, ended: false, timestamp: Date.now(),
    };
  }

  reset(playerChar: Character, botChar: Character) {
    this.state = this.freshState(playerChar, botChar);
    this.hurtUntil.clear(); this.jumpUntil.clear(); this.attackUntil.clear();
    this.aiNextThink = 0; this.aiStuck = 0;
  }

  getState(): GameState {
    return this.state;
  }

  handleInput(playerId: string, action: string, data: GameInputData) {
    if (this.state.ended) return;
    const p = this.state.players[playerId];
    if (!p || p.health <= 0) return;
    p.lastAction = Date.now();
    switch (action) {
      case 'move': {
        const dir = data?.direction;
        if (dir !== -1 && dir !== 1) return;
        const step = 2.5 + p.character.stats.speed * 0.03;
        const nx = Math.min(MAX_X, Math.max(MIN_X, p.position.x + dir * step));
        p.position.x = nx;
        p.facing = dir === 1 ? 'right' : 'left';
        if (p.state !== 'attacking') p.state = 'running';
        break;
      }
      case 'attack': {
        const special = data?.type === 'special';
        const ability = special ? p.character.abilities.special : p.character.abilities.basic;
        const key = special ? 'special' : 'basic';
        if (p.cooldowns[key] > 0) return;
        p.cooldowns[key] = ability.cooldown;
        p.state = 'attacking';
        this.attackUntil.set(playerId, Date.now() + 280);
        const opp = this.opponent(playerId);
        if (opp && this.checkHit(p, opp, ability.range)) this.dealDamage(opp, ability.damage);
        break;
      }
      case 'dash': {
        if (p.cooldowns.dash > 0) return;
        p.cooldowns.dash = 5000;
        const dir = p.facing === 'right' ? 1 : -1;
        p.position.x = Math.min(MAX_X, Math.max(MIN_X, p.position.x + dir * 100));
        break;
      }
      case 'jump': {
        p.state = 'jumping';
        this.jumpUntil.set(playerId, Date.now() + 500);
        break;
      }
    }
  }

  tick() {
    if (this.state.ended) return;
    const now = Date.now();
    this.thinkAI(now);
    for (const p of Object.values(this.state.players)) {
      p.cooldowns.basic = Math.max(0, p.cooldowns.basic - TICK_MS);
      p.cooldowns.special = Math.max(0, p.cooldowns.special - TICK_MS);
      p.cooldowns.dash = Math.max(0, p.cooldowns.dash - TICK_MS);
      if (p.state === 'hurt' && now >= (this.hurtUntil.get(p.id) ?? 0) && p.health > 0) p.state = 'idle';
      if (p.state === 'jumping' && now >= (this.jumpUntil.get(p.id) ?? 0)) p.state = 'idle';
      if (p.state === 'attacking' && now >= (this.attackUntil.get(p.id) ?? 0)) p.state = 'idle';
      if (now - p.lastAction > 500 && p.state === 'running') p.state = 'idle';
      if (p.health <= 0 && p.state !== 'dead') {
        p.state = 'dead';
        const opp = this.opponent(p.id);
        this.state.ended = true;
        this.state.winner = opp?.id ?? p.id;
      }
    }
    this.state.timestamp = now;
  }

  private opponent(playerId: string): Player | undefined {
    return Object.values(this.state.players).find((p) => p.id !== playerId);
  }

  private checkHit(attacker: Player, defender: Player, range: number): boolean {
    const dist = Math.abs(attacker.position.x - defender.position.x);
    const facingCorrect = attacker.facing === 'right'
      ? defender.position.x > attacker.position.x
      : defender.position.x < attacker.position.x;
    return dist <= range && facingCorrect;
  }

  private dealDamage(defender: Player, damage: number) {
    defender.health = Math.max(0, defender.health - damage);
    defender.state = 'hurt';
    this.hurtUntil.set(defender.id, Date.now() + 300);
  }

  /**
   * Bot brain, re-evaluated ~4x/sec (human-like reactions, not frame-perfect).
   * Keeps a preferred band near its basic range, uses specials in range,
   * dashes to close big gaps, occasionally jumps/dashes back when cornered.
   */
  private thinkAI(now: number) {
    if (now < this.aiNextThink || this.state.ended) return;
    this.aiNextThink = now + 220 + Math.random() * 120;
    const bot = this.state.players[BOT_PLAYER_ID];
    const foe = this.state.players[LOCAL_PLAYER_ID];
    if (!bot || !foe || bot.health <= 0 || foe.health <= 0) return;

    const dist = Math.abs(bot.position.x - foe.position.x);
    const toward: 1 | -1 = foe.position.x > bot.position.x ? 1 : -1;
    const basic = bot.character.abilities.basic;
    const special = bot.character.abilities.special;
    const roll = Math.random();

    if (bot.cooldowns.special <= 0 && dist <= special.range && roll < 0.75) {
      this.handleInput(BOT_PLAYER_ID, 'attack', { type: 'special' });
      return;
    }
    if (dist <= basic.range + 6) {
      // In band: face foe (nudge), attack when ready, sometimes hop/dash out.
      if ((bot.facing === 'right' ? 1 : -1) !== toward) this.handleInput(BOT_PLAYER_ID, 'move', { direction: toward });
      if (bot.cooldowns.basic <= 0 && roll < 0.82) this.handleInput(BOT_PLAYER_ID, 'attack', { type: 'basic' });
      else if (roll > 0.92) this.handleInput(BOT_PLAYER_ID, 'jump', {});
      else if (roll > 0.96 && bot.cooldowns.dash <= 0) this.handleInput(BOT_PLAYER_ID, 'dash', {});
      return;
    }
    if (dist > 260 && bot.cooldowns.dash <= 0 && roll < 0.35) {
      this.handleInput(BOT_PLAYER_ID, 'dash', {});
      return;
    }
    // Approach; if movement produced no progress (cornered), jump/dash.
    const before = bot.position.x;
    this.handleInput(BOT_PLAYER_ID, 'move', { direction: toward });
    if (Math.abs(bot.position.x - before) < 0.01) {
      this.aiStuck++;
      if (this.aiStuck > 2) { this.handleInput(BOT_PLAYER_ID, 'jump', {}); this.aiStuck = 0; }
    } else this.aiStuck = 0;
    if (dist <= special.range && bot.cooldowns.special <= 0 && roll < 0.4) {
      this.handleInput(BOT_PLAYER_ID, 'attack', { type: 'special' });
    }
  }
}

export function randomOpponent(excludeId: string, roster: Character[]): Character {
  const pool = roster.filter((c) => c.id !== excludeId);
  return pool[Math.floor(Math.random() * pool.length)];
}
