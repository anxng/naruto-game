# Naruto: Shinobi Clash — Real-time Fighting Game

A 1v1 arena fighter set in the Naruto universe: React + TypeScript canvas frontend,
authoritative Go WebSocket server (30 TPS), plus an offline **Practice vs Bot** mode
with a local engine that mirrors the server rules.

## Quick start

### Option A — Docker (recommended)

```bash
docker compose up --build
# open http://localhost:5173
```

The frontend container serves the built app and proxies `/ws` to the Go server.

### Option B — Local development

Prerequisites: Node 18+, Go 1.21+

```bash
npm install
npm run server   # terminal 1: Go server on http://localhost:8080
npm run dev      # terminal 2: Vite on http://localhost:5173
```

## How to play

1. **Pick a mode** on the main menu:
   - **Online 1v1** — matchmaking against a real player. Open the game in a second
     tab/window as your opponent (server pairs the first two queued players).
   - **Practice vs Bot** — instant solo match against an AI opponent; works offline.
2. **Choose your shinobi** (click a card, then the fight button — or double-click / press Enter).
3. **Fight:** drain the opponent's HP to 0 first. Hits land only **in range and facing**
   your target. A pulsing aura means that fighter's special is ready.

Full in-game instructions: **How to Play** on the menu, or press `H` / the “?” button during a fight.

### Controls

| Key | Action |
|---|---|
| `A` / `D` or `←` / `→` (hold) | Move left / right |
| `W` or `Space` | Jump |
| `J` | Basic technique |
| `K` | Special jutsu |
| `L` | Dash toward facing (100px, 5s cooldown) |
| `H` | Toggle help overlay |

There is no block — spacing, movement and dashing are your defence.

## Roster (18 fighters)

Stats are canonical on the server (`server/internal/models/roster.go`, mirrored in
`src/data/characters.ts`); the client only sends a character **id**.

| Fighter | Role | HP | Basic (`J`) | Special (`K`) |
|---|---|---|---|---|
| Naruto 🍜 | Balanced | 100 | Rasengan · 15 dmg · 1.0s · rng 50 | Shadow Clone · 30 · 8s · 100 |
| Sasuke ⚡ | Striker | 90 | Chidori · 18 · 1.2s · 60 | Amaterasu · 35 · 10s · 80 |
| Itachi 👁️ | Assassin | 85 | Kunai Throw · 12 · 0.8s · 120 | Tsukuyomi · 40 · 12s · 90 |
| Kakashi 🐺 | Versatile | 92 | Lightning Blade · 16 · 1.1s · 55 | Kamui · 38 · 11s · 90 |
| Sakura 🌸 | Bruiser | 108 | Chakra Punch · 20 · 1.3s · 48 | Sakura Impact · 34 · 9s · 70 |
| Hinata 🪷 | Skirmisher | 88 | Gentle Fist · 13 · 0.7s · 52 | Twin Lion Fists · 28 · 8s · 78 |
| Gaara 🏜️ | Zoner | 97 | Sand Shuriken · 14 · 1.0s · 135 | Sand Burial · 36 · 10.5s · 115 |
| Obito 🌀 | Rushdown | 94 | Fireball Jutsu · 17 · 1.0s · 118 | Kamui Rift · 39 · 11.5s · 92 |
| Madara 🔥 | Boss | 112 | Susanoo Blade · 21 · 1.4s · 72 | Tengai Shinsei · 45 · 13s · 135 |
| Shisui 🌠 | Assassin | 88 | Body Flicker Slash · 16 · 0.9s · 65 | Kotoamatsukami · 42 · 12s · 95 |
| Might Guy 🍃 | Rushdown | 105 | Leaf Hurricane · 18 · 0.9s · 55 | Eight Inner Gates · 44 · 12s · 80 |
| Jiraiya 🐸 | Versatile | 100 | Flame Bomb Jutsu · 16 · 1.1s · 90 | Summoning: Gamabunta · 38 · 11s · 110 |
| Shikamaru 🦌 | Zoner | 90 | Shadow Imitation · 13 · 1.0s · 125 | Shadow Dominance · 36 · 10.5s · 115 |
| Orochimaru 🐍 | Assassin | 95 | Snake Strike · 17 · 1.05s · 75 | Eight Branches · 40 · 11.5s · 100 |
| Danzo 🌪️ | Strategist | 102 | Wind Vacuum Wave · 18 · 1.15s · 105 | Izanagi · 43 · 12.5s · 85 |
| Hashirama 🌳 | Bruiser | 115 | Wood Style: Branch Attack · 19 · 1.2s · 65 | Deep Forest Emergence · 40 · 11.5s · 110 |
| Tsunade 💎 | Bruiser | 110 | Sky Kick · 20 · 1.25s · 55 | Heavenly Foot of Pain · 42 · 12s · 85 |
| Hiruzen 🐒 | Versatile | 98 | Dragon Flame Jutsu · 16 · 1.05s · 100 | Summoning: Enma · 39 · 11.5s · 105 |

## Effects & performance

- Procedurally drawn fighters (hair, outfit, headband, katana/gourd/fan/mask per character),
  layered sunset Hidden-Leaf arena pre-rendered once to an offscreen canvas.
- Pooled, hard-capped particles: slashes, projectiles with trails, dash after-images,
  damage numbers, screen shake, run dust, ambient embers/leaves, special-ready auras.
- One stable `requestAnimationFrame` loop reading state from refs (no re-subscription per
  server tick), 30 TPS network states smoothed by interpolation, canvas backing store
  capped at 2× DPR, HUD cooldowns use each ability's real maximum.

## Architecture

```
src/
  data/characters.ts       canonical roster + visual themes (mirrors Go roster)
  game/localEngine.ts      practice-mode engine + AI bot (mirrors server rules)
  components/
    MainMenu.tsx           mode cards + How to Play guide
    CharacterSelect.tsx    roster grid, role filter, stat/ability cards
    GameCanvas.tsx         arena renderer, input, FX event detection, help overlay
    GameHUD.tsx            HP bars, ability cooldown slots, match timer
    effects.ts             pooled particle system (sparks, slashes, ghosts, floaters)
server/
  main.go                  mux, CORS, /healthz, static files
  internal/game/           rooms, 30 TPS loop, matchmaking, stale-room cleanup
  internal/handlers/       WebSocket handler, rate limit, validated inputs
  internal/models/         types + canonical roster (LookupCharacter)
```

Server hardening: per-connection write mutex (Gorilla single-writer rule), write deadlines,
4 KiB message cap, 240 msg/s flood guard, whitelisted actions, malformed-input dropping
(no panics), canonical roster by id, locked state access, single-shot game-loop shutdown,
finished-room reaping, `/healthz` reporting rooms/players.

## Configuration

| Variable | Where | Default | Meaning |
|---|---|---|---|
| `PORT` | Go server | `8080` | Listen port |
| `STATIC_DIR` | Go server | `../dist` | Static frontend dir for production serving |
| `VITE_WS_URL` | Frontend build | `ws://localhost:8080/ws` | WebSocket URL; a relative path like `/ws` resolves against the page host (Docker) |

## Scripts

```bash
npm run dev        # Vite dev server
npm run build      # production build to dist/
npm run typecheck  # strict TypeScript check
npm run lint       # ESLint
npm run server     # Go server (go run .)
```

## Production build without Docker

```bash
npm run build
cd server && go build -o game-server . && PORT=8080 STATIC_DIR=../dist ./game-server
```
