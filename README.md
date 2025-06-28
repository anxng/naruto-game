# Naruto: Shinobi Clash - Real-time Fighting Game

A production-ready real-time 1v1 browser-based fighting game set in the Naruto universe, featuring a React/TypeScript frontend and Golang WebSocket backend.

## 🎮 Features

- **Real-time Multiplayer Combat**: WebSocket-based 1v1 battles with 30 TPS server updates
- **Character Selection**: Play as Naruto, Sasuke, or Itachi with unique abilities and stats
- **Responsive Controls**: Fluid movement, attacks, and special abilities
- **Beautiful UI**: Production-worthy design with Naruto-themed aesthetics
- **Room-based Matchmaking**: Automatic player pairing and game state management
- **Comprehensive Game Mechanics**: Health systems, cooldowns, hit detection, and win conditions

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Go 1.21+

### Installation & Setup

1. **Install frontend dependencies:**
   ```bash
   npm install
   ```

2. **Initialize Go backend:**
   ```bash
   cd server
   go mod tidy
   ```

3. **Start the Golang server:**
   ```bash
   cd server
   go run .
   ```
   Server runs on `http://localhost:8080`

4. **Start the frontend development server:**
   ```bash
   npm run dev
   ```
   Frontend runs on `http://localhost:5173`

## 🎯 Game Controls

- **A/D**: Move left/right
- **W**: Jump
- **J**: Basic attack
- **K**: Special ability
- **L**: Dash
- **Space**: Block (future feature)

## 🏗️ Architecture

### Frontend (React/TypeScript)
- **Canvas Rendering**: 60 FPS HTML5 Canvas with smooth animations
- **WebSocket Client**: Real-time communication with game server
- **State Management**: React hooks for game state and UI management
- **Responsive Design**: Tailwind CSS with mobile-friendly interface

### Backend (Golang)
- **WebSocket Server**: Gorilla WebSocket for real-time communication
- **Game Engine**: 30 TPS game loop with precise state synchronization
- **Room Management**: Automatic matchmaking and player pairing
- **Concurrent Safety**: Mutex-protected game state for thread safety

## 📁 Project Structure

```
├── src/                    # Frontend React application
│   ├── components/         # React components
│   ├── types/             # TypeScript type definitions
│   └── App.tsx            # Main application component
├── server/                # Golang backend
│   ├── internal/
│   │   ├── game/          # Game logic and room management
│   │   ├── handlers/      # WebSocket handlers
│   │   └── models/        # Data structures
│   ├── go.mod             # Go module definition
│   └── main.go            # Server entry point
└── README.md
```

## 🎮 Game Mechanics

### Characters

**Naruto Uzumaki** 🍜
- Health: 100 | Speed: 85 | Attack: 80
- Basic: Rasengan (15 damage, 1s cooldown)
- Special: Shadow Clone Jutsu (30 damage, 8s cooldown)

**Sasuke Uchiha** ⚡
- Health: 90 | Speed: 90 | Attack: 95
- Basic: Chidori (18 damage, 1.2s cooldown)
- Special: Amaterasu (35 damage, 10s cooldown)

**Itachi Uchiha** 👁️
- Health: 85 | Speed: 95 | Attack: 90
- Basic: Kunai Throw (12 damage, 0.8s cooldown)
- Special: Tsukuyomi (40 damage, 12s cooldown)

### Combat System
- **Hit Detection**: Range-based collision with directional facing requirements
- **Cooldown Management**: Individual ability cooldowns prevent spam
- **State System**: Idle, running, jumping, attacking, hurt, and dead states
- **Damage System**: Health reduction with visual feedback

## 🔧 Development

### Building for Production

1. **Build frontend:**
   ```bash
   npm run build
   ```

2. **Build backend:**
   ```bash
   cd server
   go build -o game-server .
   ```

### Environment Variables

- `PORT`: Server port (default: 8080)

## 🌟 Features in Development

- [ ] Enhanced sprite animations
- [ ] Sound effects and music
- [ ] Spectator mode
- [ ] Tournament system
- [ ] Player statistics
- [ ] Mobile touch controls
- [ ] Additional characters

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🎯 Performance

- **Frontend**: 60 FPS canvas rendering with optimized React components
- **Backend**: 30 TPS game loop with efficient WebSocket communication
- **Latency**: Sub-100ms response times for optimal real-time gameplay
- **Scalability**: Concurrent room management supporting multiple simultaneous games

---

**Ready to become the ultimate shinobi? Start your journey now!** 🥷