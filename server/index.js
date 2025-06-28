import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import GameRoom from './GameRoom.js';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const rooms = new Map();
const playerQueue = [];

// Game characters data
const characters = {
  'naruto': {
    id: 'naruto',
    name: 'Naruto Uzumaki',
    avatar: '🍜',
    stats: { health: 100, speed: 85, attack: 80 },
    abilities: {
      basic: { name: 'Rasengan', damage: 15, cooldown: 1000, range: 50 },
      special: { name: 'Shadow Clone Jutsu', damage: 30, cooldown: 8000, range: 100 }
    }
  },
  'sasuke': {
    id: 'sasuke',
    name: 'Sasuke Uchiha',
    avatar: '⚡',
    stats: { health: 90, speed: 90, attack: 95 },
    abilities: {
      basic: { name: 'Chidori', damage: 18, cooldown: 1200, range: 60 },
      special: { name: 'Amaterasu', damage: 35, cooldown: 10000, range: 80 }
    }
  },
  'itachi': {
    id: 'itachi',
    name: 'Itachi Uchiha',
    avatar: '👁️',
    stats: { health: 85, speed: 95, attack: 90 },
    abilities: {
      basic: { name: 'Kunai Throw', damage: 12, cooldown: 800, range: 120 },
      special: { name: 'Tsukuyomi', damage: 40, cooldown: 12000, range: 90 }
    }
  }
};

function createRoom() {
  const roomId = 'room_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  const room = new GameRoom(roomId, io);
  rooms.set(roomId, room);
  return room;
}

function findOrCreateRoom() {
  // Find a room with space
  for (const room of rooms.values()) {
    if (room.players.size < 2) {
      return room;
    }
  }
  // Create new room if none available
  return createRoom();
}

io.on('connection', (socket) => {
  console.log('Player connected:', socket.id);

  socket.on('find-match', () => {
    const room = findOrCreateRoom();
    room.addPlayer(socket);
    
    socket.emit('room-joined', {
      id: room.id,
      players: Array.from(room.players.keys()),
      maxPlayers: 2
    });

    if (room.players.size === 2) {
      // Notify both players that room is full
      room.broadcast('room-full');
    }
  });

  socket.on('character-selected', (character) => {
    const room = findRoomByPlayer(socket.id);
    if (room) {
      room.setPlayerCharacter(socket.id, characters[character.id]);
      
      // Check if both players have selected characters
      if (room.canStartGame()) {
        room.startGame();
      }
    }
  });

  socket.on('game-input', (input) => {
    const room = findRoomByPlayer(socket.id);
    if (room && room.gameState.started && !room.gameState.ended) {
      room.handlePlayerInput(socket.id, input);
    }
  });

  socket.on('disconnect', () => {
    console.log('Player disconnected:', socket.id);
    const room = findRoomByPlayer(socket.id);
    if (room) {
      room.removePlayer(socket.id);
      if (room.players.size === 0) {
        rooms.delete(room.id);
      }
    }
  });
});

function findRoomByPlayer(playerId) {
  for (const room of rooms.values()) {
    if (room.players.has(playerId)) {
      return room;
    }
  }
  return null;
}

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Game server running on port ${PORT}`);
});