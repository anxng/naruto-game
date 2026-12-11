package handlers

import (
	"encoding/json"
	"log"
	"net/http"
	"time"

	"github.com/google/uuid"
	"github.com/gorilla/websocket"

	"naruto-shinobi-clash/internal/game"
	"naruto-shinobi-clash/internal/models"
)

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	// Allow all origins for development; restrict in production deployments.
	CheckOrigin: func(r *http.Request) bool { return true },
}

const (
	maxMessageBytes   = 4096
	maxMessagesPerSec = 240 // legit client sends ~60/s (movement) + actions
)

type WebSocketHandler struct {
	gameManager *game.GameManager
}

func NewWebSocketHandler(gameManager *game.GameManager) *WebSocketHandler {
	return &WebSocketHandler{gameManager: gameManager}
}

func (h *WebSocketHandler) HandleWebSocket(w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Printf("WebSocket upgrade error: %v", err)
		return
	}
	defer conn.Close()
	conn.SetReadLimit(maxMessageBytes)

	playerID := uuid.New().String()
	player := &models.Player{ID: playerID, Conn: conn}

	log.Printf("Player connected: %s", playerID)
	h.sendMessage(player, "connected", map[string]interface{}{"playerId": playerID})

	var currentRoom *game.Room
	windowStart := time.Now()
	windowCount := 0

	for {
		var message models.WebSocketMessage
		if err := conn.ReadJSON(&message); err != nil {
			log.Printf("WebSocket read error for %s: %v", playerID, err)
			break
		}
		// Per-connection flood guard: reset the window each second.
		now := time.Now()
		if now.Sub(windowStart) >= time.Second {
			windowStart = now
			windowCount = 0
		}
		windowCount++
		if windowCount > maxMessagesPerSec {
			log.Printf("Rate limit exceeded for %s, closing", playerID)
			break
		}

		switch message.Type {
		case "find-match":
			room := h.gameManager.FindOrCreateRoom()
			if room.AddPlayer(player) {
				currentRoom = room
				h.sendMessage(player, "room-joined", models.RoomInfo{
					ID:         room.ID,
					Players:    room.PlayerIDs(),
					MaxPlayers: 2,
				})
			} else {
				h.sendMessage(player, "error", map[string]interface{}{"message": "Room is full"})
			}

		case "character-selected":
			if currentRoom == nil {
				continue
			}
			data, ok := message.Data.(map[string]interface{})
			if !ok {
				continue
			}
			id, ok := data["id"].(string)
			if !ok {
				continue
			}
			// Canonical roster only — client-sent stats are never trusted.
			if character, ok := models.LookupCharacter(id); ok {
				currentRoom.SetPlayerCharacter(playerID, character)
			} else {
				h.sendMessage(player, "error", map[string]interface{}{"message": "Unknown character"})
			}

		case "game-input":
			if currentRoom == nil {
				continue
			}
			input, ok := parseGameInput(message.Data)
			if !ok {
				continue
			}
			currentRoom.HandlePlayerInput(playerID, input)
		}
	}

	if currentRoom != nil {
		currentRoom.RemovePlayer(playerID)
	}
	log.Printf("Player disconnected: %s", playerID)
}

// parseGameInput validates the untrusted payload; anything malformed is
// dropped instead of panicking on a type assertion.
func parseGameInput(data interface{}) (*models.GameInput, bool) {
	m, ok := data.(map[string]interface{})
	if !ok {
		return nil, false
	}
	action, ok := m["action"].(string)
	if !ok {
		return nil, false
	}
	switch action {
	case "move", "attack", "dash", "jump":
	default:
		return nil, false
	}
	payload, ok := m["data"].(map[string]interface{})
	if !ok {
		payload = map[string]interface{}{}
	}
	return &models.GameInput{Action: action, Data: payload}, true
}

func (h *WebSocketHandler) sendMessage(player *models.Player, messageType string, data interface{}) {
	payload, err := json.Marshal(models.WebSocketMessage{Type: messageType, Data: data})
	if err != nil {
		log.Printf("Error marshaling message: %v", err)
		return
	}
	if err := player.Write(payload); err != nil {
		log.Printf("Error sending message to player %s: %v", player.ID, err)
	}
}
