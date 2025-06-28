package game

import (
	"encoding/json"
	"log"
	"sync"
	"time"

	"naruto-shinobi-clash/internal/models"
)

type Room struct {
	ID        string
	Players   map[string]*models.Player
	GameState *models.GameState
	mutex     sync.RWMutex
	ticker    *time.Ticker
	done      chan bool
}

func NewRoom(id string) *Room {
	return &Room{
		ID:      id,
		Players: make(map[string]*models.Player),
		GameState: &models.GameState{
			Players:   make(map[string]*models.PlayerState),
			Started:   false,
			Ended:     false,
			Timestamp: time.Now().UnixMilli(),
		},
		done: make(chan bool),
	}
}

func (r *Room) AddPlayer(player *models.Player) bool {
	r.mutex.Lock()
	defer r.mutex.Unlock()

	if len(r.Players) >= 2 {
		return false
	}

	r.Players[player.ID] = player

	// Initialize player state
	position := models.Position{X: 200, Y: 500}
	if len(r.Players) == 2 {
		position.X = 1000
	}

	r.GameState.Players[player.ID] = &models.PlayerState{
		ID:        player.ID,
		Character: nil,
		Position:  position,
		Health:    100,
		MaxHealth: 100,
		Facing:    "right",
		State:     "idle",
		Cooldowns: models.Cooldowns{
			Basic:   0,
			Special: 0,
			Dash:    0,
		},
		LastAction: time.Now().UnixMilli(),
	}

	if len(r.Players) == 2 {
		r.BroadcastToRoom("room-full", nil)
	}

	log.Printf("Player %s joined room %s (%d/2)", player.ID, r.ID, len(r.Players))
	return true
}

func (r *Room) RemovePlayer(playerID string) {
	r.mutex.Lock()
	defer r.mutex.Unlock()

	delete(r.Players, playerID)
	delete(r.GameState.Players, playerID)

	if r.ticker != nil {
		r.ticker.Stop()
		r.ticker = nil
	}

	r.BroadcastToRoom("player-disconnected", map[string]interface{}{
		"playerId": playerID,
	})

	log.Printf("Player %s left room %s", playerID, r.ID)
}

func (r *Room) SetPlayerCharacter(playerID string, character *models.Character) {
	r.mutex.Lock()
	defer r.mutex.Unlock()

	if playerState, exists := r.GameState.Players[playerID]; exists {
		playerState.Character = character
		playerState.Health = character.Stats.Health
		playerState.MaxHealth = character.Stats.Health

		// Check if both players have selected characters
		if r.canStartGame() {
			r.startGame()
		}
	}
}

func (r *Room) canStartGame() bool {
	if len(r.Players) != 2 {
		return false
	}

	for _, playerState := range r.GameState.Players {
		if playerState.Character == nil {
			return false
		}
	}
	return true
}

func (r *Room) startGame() {
	r.GameState.Started = true
	r.GameState.Timestamp = time.Now().UnixMilli()

	r.BroadcastToRoom("game-start", r.GameState)

	// Start game loop (30 TPS)
	r.ticker = time.NewTicker(time.Second / 30)
	go r.gameLoop()

	log.Printf("Game started in room %s", r.ID)
}

func (r *Room) gameLoop() {
	for {
		select {
		case <-r.ticker.C:
			r.updateGame()
		case <-r.done:
			return
		}
	}
}

func (r *Room) updateGame() {
	r.mutex.Lock()
	defer r.mutex.Unlock()

	now := time.Now().UnixMilli()

	// Update cooldowns and states
	for _, playerState := range r.GameState.Players {
		// Update cooldowns
		playerState.Cooldowns.Basic = maxInt64(0, playerState.Cooldowns.Basic-33)
		playerState.Cooldowns.Special = maxInt64(0, playerState.Cooldowns.Special-33)
		playerState.Cooldowns.Dash = maxInt64(0, playerState.Cooldowns.Dash-33)

		// Reset state if no recent action
		if now-playerState.LastAction > 500 && playerState.State != "hurt" && playerState.Health > 0 {
			playerState.State = "idle"
		}

		// Check for death
		if playerState.Health <= 0 && playerState.State != "dead" {
			playerState.State = "dead"
			r.endGame(r.getOpponent(playerState.ID).ID)
			return
		}
	}

	r.GameState.Timestamp = now
	r.BroadcastToRoom("game-update", r.GameState)
}

func (r *Room) HandlePlayerInput(playerID string, input *models.GameInput) {
	playerState, exists := r.GameState.Players[playerID]
	if !exists {
		return
	}

	playerState.LastAction = time.Now().UnixMilli()

	switch input.Action {
	case "move":
		r.handleMove(playerState, input.Data)
	case "attack":
		r.handleAttack(playerState, input.Data)
	case "dash":
		r.handleDash(playerState)
	case "jump":
		r.handleJump(playerState)
	}
}

func (r *Room) handleMove(player *models.PlayerState, data map[string]interface{}) {
	direction, ok := data["direction"].(float64)
	if !ok {
		return
	}

	speed := 5.0
	newX := player.Position.X + (direction * speed)

	// Boundary check
	if newX >= 50 && newX <= 1150 {
		player.Position.X = newX
		if direction > 0 {
			player.Facing = "right"
		} else {
			player.Facing = "left"
		}
		player.State = "running"
	}
}

func (r *Room) handleAttack(player *models.PlayerState, data map[string]interface{}) {
	attackType, ok := data["type"].(string)
	if !ok {
		return
	}

	isBasic := attackType == "basic"

	var ability *models.Ability
	var cooldownPtr *int64

	if isBasic {
		ability = &player.Character.Abilities.Basic
		cooldownPtr = &player.Cooldowns.Basic
	} else {
		ability = &player.Character.Abilities.Special
		cooldownPtr = &player.Cooldowns.Special
	}

	if *cooldownPtr > 0 {
		return
	}

	*cooldownPtr = ability.Cooldown
	player.State = "attacking"

	// Check for hit
	opponent := r.getOpponent(player.ID)
	if opponent != nil && r.checkHit(player, opponent, ability) {
		r.dealDamage(opponent, ability.Damage)
	}
}

func (r *Room) handleDash(player *models.PlayerState) {
	if player.Cooldowns.Dash > 0 {
		return
	}

	player.Cooldowns.Dash = 5000 // 5 second cooldown
	dashDistance := 100.0

	direction := 1.0
	if player.Facing == "left" {
		direction = -1.0
	}

	newX := player.Position.X + (dashDistance * direction)

	// Boundary check
	if newX >= 50 && newX <= 1150 {
		player.Position.X = newX
	}
}

func (r *Room) handleJump(player *models.PlayerState) {
	player.State = "jumping"
	go func() {
		time.Sleep(500 * time.Millisecond)
		r.mutex.Lock()
		if player.State == "jumping" {
			player.State = "idle"
		}
		r.mutex.Unlock()
	}()
}

func (r *Room) checkHit(attacker, defender *models.PlayerState, ability *models.Ability) bool {
	distance := abs(attacker.Position.X - defender.Position.X)
	inRange := distance <= float64(ability.Range)

	// Check if facing the right direction
	facingCorrect := (attacker.Facing == "right" && defender.Position.X > attacker.Position.X) ||
		(attacker.Facing == "left" && defender.Position.X < attacker.Position.X)

	return inRange && facingCorrect
}

func (r *Room) dealDamage(player *models.PlayerState, damage int) {
	player.Health = maxInt(0, player.Health-damage)
	player.State = "hurt"

	go func() {
		time.Sleep(300 * time.Millisecond)
		r.mutex.Lock()
		if player.State == "hurt" && player.Health > 0 {
			player.State = "idle"
		}
		r.mutex.Unlock()
	}()
}

func (r *Room) getOpponent(playerID string) *models.PlayerState {
	for id, player := range r.GameState.Players {
		if id != playerID {
			return player
		}
	}
	return nil
}

func (r *Room) endGame(winnerID string) {
	r.GameState.Ended = true
	r.GameState.Winner = winnerID

	r.BroadcastToRoom("game-end", map[string]interface{}{
		"winner": winnerID,
		"reason": "knockout",
	})

	if r.ticker != nil {
		r.ticker.Stop()
		r.ticker = nil
	}

	log.Printf("Game ended in room %s, winner: %s", r.ID, winnerID)
}

func (r *Room) BroadcastToRoom(eventType string, data interface{}) {
	message := models.WebSocketMessage{
		Type: eventType,
		Data: data,
	}

	messageBytes, err := json.Marshal(message)
	if err != nil {
		log.Printf("Error marshaling message: %v", err)
		return
	}

	for _, player := range r.Players {
		if player.Conn != nil {
			err := player.Conn.WriteMessage(1, messageBytes)
			if err != nil {
				log.Printf("Error sending message to player %s: %v", player.ID, err)
			}
		}
	}
}

// Helper functions
func maxInt64(a, b int64) int64 {
	if a > b {
		return a
	}
	return b
}

func maxInt(a, b int) int {
	if a > b {
		return a
	}
	return b
}

func abs(x float64) float64 {
	if x < 0 {
		return -x
	}
	return x
}
