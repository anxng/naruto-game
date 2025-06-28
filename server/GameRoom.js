export default class GameRoom {
  constructor(id, io) {
    this.id = id;
    this.io = io;
    this.players = new Map();
    this.gameState = {
      players: {},
      started: false,
      ended: false,
      winner: null,
      timestamp: Date.now()
    };
    this.gameLoop = null;
    this.GAME_WIDTH = 1200;
    this.GAME_HEIGHT = 600;
    this.GROUND_Y = 500;
  }

  addPlayer(socket) {
    if (this.players.size >= 2) return false;

    this.players.set(socket.id, socket);
    socket.join(this.id);

    // Initialize player state
    this.gameState.players[socket.id] = {
      id: socket.id,
      character: null,
      position: { x: this.players.size === 1 ? 200 : 1000, y: this.GROUND_Y },
      health: 100,
      maxHealth: 100,
      facing: this.players.size === 1 ? 'right' : 'left',
      state: 'idle',
      cooldowns: {
        basic: 0,
        special: 0,
        dash: 0
      },
      lastAction: Date.now()
    };

    return true;
  }

  removePlayer(playerId) {
    this.players.delete(playerId);
    delete this.gameState.players[playerId];
    
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }
    
    // Notify remaining player
    this.broadcast('player-disconnected', { playerId });
  }

  setPlayerCharacter(playerId, character) {
    if (this.gameState.players[playerId]) {
      this.gameState.players[playerId].character = character;
      this.gameState.players[playerId].health = character.stats.health;
      this.gameState.players[playerId].maxHealth = character.stats.health;
    }
  }

  canStartGame() {
    return this.players.size === 2 && 
           Object.values(this.gameState.players).every(p => p.character !== null);
  }

  startGame() {
    this.gameState.started = true;
    this.gameState.timestamp = Date.now();
    
    this.broadcast('game-start', this.gameState);
    
    // Start game loop (30 TPS)
    this.gameLoop = setInterval(() => {
      this.updateGame();
    }, 1000 / 30);
  }

  updateGame() {
    const now = Date.now();
    
    // Update cooldowns
    Object.values(this.gameState.players).forEach(player => {
      player.cooldowns.basic = Math.max(0, player.cooldowns.basic - 33);
      player.cooldowns.special = Math.max(0, player.cooldowns.special - 33);
      player.cooldowns.dash = Math.max(0, player.cooldowns.dash - 33);
      
      // Reset state if no recent action
      if (now - player.lastAction > 500 && player.state !== 'hurt' && player.health > 0) {
        player.state = 'idle';
      }
      
      // Check for death
      if (player.health <= 0 && player.state !== 'dead') {
        player.state = 'dead';
        this.endGame(this.getOpponent(player.id).id);
      }
    });

    this.gameState.timestamp = now;
    this.broadcast('game-update', this.gameState);
  }

  handlePlayerInput(playerId, input) {
    const player = this.gameState.players[playerId];
    if (!player || player.health <= 0) return;

    const now = Date.now();
    player.lastAction = now;

    switch (input.action) {
      case 'move':
        this.handleMove(player, input.data);
        break;
      case 'attack':
        this.handleAttack(player, input.data);
        break;
      case 'dash':
        this.handleDash(player);
        break;
      case 'jump':
        this.handleJump(player);
        break;
    }
  }

  handleMove(player, data) {
    const speed = 5;
    const newX = player.position.x + (data.direction * speed);
    
    // Boundary check
    if (newX >= 50 && newX <= this.GAME_WIDTH - 50) {
      player.position.x = newX;
      player.facing = data.direction > 0 ? 'right' : 'left';
      player.state = 'running';
    }
  }

  handleAttack(player, data) {
    const now = Date.now();
    const isBasic = data.type === 'basic';
    const cooldownKey = isBasic ? 'basic' : 'special';
    
    if (player.cooldowns[cooldownKey] > 0) return;

    const ability = isBasic ? player.character.abilities.basic : player.character.abilities.special;
    player.cooldowns[cooldownKey] = ability.cooldown;
    player.state = 'attacking';

    // Check for hit
    const opponent = this.getOpponent(player.id);
    if (opponent && this.checkHit(player, opponent, ability)) {
      this.dealDamage(opponent, ability.damage);
    }
  }

  handleDash(player) {
    if (player.cooldowns.dash > 0) return;
    
    player.cooldowns.dash = 5000; // 5 second cooldown
    const dashDistance = 100;
    const direction = player.facing === 'right' ? 1 : -1;
    const newX = player.position.x + (dashDistance * direction);
    
    // Boundary check
    if (newX >= 50 && newX <= this.GAME_WIDTH - 50) {
      player.position.x = newX;
    }
  }

  handleJump(player) {
    // Simple jump implementation
    player.state = 'jumping';
    setTimeout(() => {
      if (player.state === 'jumping') {
        player.state = 'idle';
      }
    }, 500);
  }

  checkHit(attacker, defender, ability) {
    const distance = Math.abs(attacker.position.x - defender.position.x);
    const inRange = distance <= ability.range;
    
    // Check if facing the right direction
    const facingCorrect = (attacker.facing === 'right' && defender.position.x > attacker.position.x) ||
                         (attacker.facing === 'left' && defender.position.x < attacker.position.x);
    
    return inRange && facingCorrect;
  }

  dealDamage(player, damage) {
    player.health = Math.max(0, player.health - damage);
    player.state = 'hurt';
    
    setTimeout(() => {
      if (player.state === 'hurt' && player.health > 0) {
        player.state = 'idle';
      }
    }, 300);
  }

  getOpponent(playerId) {
    return Object.values(this.gameState.players).find(p => p.id !== playerId);
  }

  endGame(winnerId) {
    this.gameState.ended = true;
    this.gameState.winner = winnerId;
    
    this.broadcast('game-end', {
      winner: winnerId,
      reason: 'knockout'
    });
    
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }
  }

  broadcast(event, data) {
    this.io.to(this.id).emit(event, data);
  }
}