package models

import (
	"sync"
	"time"

	"github.com/gorilla/websocket"
)

type Character struct {
	ID          string    `json:"id"`
	Name        string    `json:"name"`
	Description string    `json:"description"`
	Avatar      string    `json:"avatar"`
	Stats       Stats     `json:"stats"`
	Abilities   Abilities `json:"abilities"`
}

type Stats struct {
	Health int `json:"health"`
	Speed  int `json:"speed"`
	Attack int `json:"attack"`
}

type Abilities struct {
	Basic   Ability `json:"basic"`
	Special Ability `json:"special"`
}

type Ability struct {
	Name     string `json:"name"`
	Damage   int    `json:"damage"`
	Cooldown int64  `json:"cooldown"`
	Range    int    `json:"range"`
}

type Player struct {
	ID   string          `json:"id"`
	Conn *websocket.Conn `json:"-"`
	mu   sync.Mutex
}

// Write sends one WebSocket text message. Gorilla allows only one concurrent
// writer per conn, so every send (handler + room broadcasts) goes through here.
func (p *Player) Write(data []byte) error {
	p.mu.Lock()
	defer p.mu.Unlock()
	if p.Conn == nil {
		return nil
	}
	_ = p.Conn.SetWriteDeadline(time.Now().Add(10 * time.Second))
	return p.Conn.WriteMessage(websocket.TextMessage, data)
}

type PlayerState struct {
	ID         string     `json:"id"`
	Character  *Character `json:"character"`
	Position   Position   `json:"position"`
	Health     int        `json:"health"`
	MaxHealth  int        `json:"maxHealth"`
	Facing     string     `json:"facing"`
	State      string     `json:"state"`
	Cooldowns  Cooldowns  `json:"cooldowns"`
	LastAction int64      `json:"lastAction"`
}

type Position struct {
	X float64 `json:"x"`
	Y float64 `json:"y"`
}

type Cooldowns struct {
	Basic   int64 `json:"basic"`
	Special int64 `json:"special"`
	Dash    int64 `json:"dash"`
}

type GameState struct {
	Players   map[string]*PlayerState `json:"players"`
	Started   bool                    `json:"started"`
	Ended     bool                    `json:"ended"`
	Winner    string                  `json:"winner,omitempty"`
	Timestamp int64                   `json:"timestamp"`
}

type GameInput struct {
	Action string                 `json:"action"`
	Data   map[string]interface{} `json:"data"`
}

type WebSocketMessage struct {
	Type string      `json:"type"`
	Data interface{} `json:"data"`
}

type RoomInfo struct {
	ID         string   `json:"id"`
	Players    []string `json:"players"`
	MaxPlayers int      `json:"maxPlayers"`
}
