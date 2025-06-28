package handlers

import (
	"log"
	"net/http"

	"github.com/google/uuid"
	"github.com/gorilla/websocket"

	"naruto-shinobi-clash/internal/game"
	"naruto-shinobi-clash/internal/models"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true // Allow all origins for development
	},
}

type WebSocketHandler struct {
	gameManager *game.GameManager
}

func NewWebSocketHandler(gameManager *game.GameManager) *WebSocketHandler {
	return &WebSocketHandler{
		gameManager: gameManager,
	}
}

func (h *WebSocketHandler) HandleWebSocket(w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Printf("WebSocket upgrade error: %v", err)
		return
	}
	defer conn.Close()

	playerID := uuid.New().String()
	player := &models.Player{
		ID:   playerID,
		Conn: conn,
	}

	log.Printf("Player connected: %s", playerID)

	// Send connection confirmation
	h.sendMessage(conn, "connected", map[string]interface{}{
		"playerId": playerID,
	})

	var currentRoom *game.Room

	for {
		var message models.WebSocketMessage
		err := conn.ReadJSON(&message)
		if err != nil {
			log.Printf("WebSocket read error: %v", err)
			break
		}

		switch message.Type {
		case "find-match":
			room := h.gameManager.FindOrCreateRoom()
			if room.AddPlayer(player) {
				currentRoom = room

				playerIDs := make([]string, 0, len(room.Players))
				for id := range room.Players {
					playerIDs = append(playerIDs, id)
				}

				h.sendMessage(conn, "room-joined", models.RoomInfo{
					ID:         room.ID,
					Players:    playerIDs,
					MaxPlayers: 2,
				})
			} else {
				h.sendMessage(conn, "error", map[string]interface{}{
					"message": "Room is full",
				})
			}

		case "character-selected":
			if currentRoom != nil {
				var characterData map[string]interface{}
				if data, ok := message.Data.(map[string]interface{}); ok {
					characterData = data
				}

				character := h.parseCharacter(characterData)
				if character != nil {
					currentRoom.SetPlayerCharacter(playerID, character)
				}
			}

		case "game-input":
			if currentRoom != nil && currentRoom.GameState.Started && !currentRoom.GameState.Ended {
				var inputData map[string]interface{}
				if data, ok := message.Data.(map[string]interface{}); ok {
					inputData = data
				}

				gameInput := &models.GameInput{
					Action: inputData["action"].(string),
					Data:   inputData["data"].(map[string]interface{}),
				}

				currentRoom.HandlePlayerInput(playerID, gameInput)
			}
		}
	}

	// Cleanup on disconnect
	if currentRoom != nil {
		currentRoom.RemovePlayer(playerID)
	}
	log.Printf("Player disconnected: %s", playerID)
}

func (h *WebSocketHandler) sendMessage(conn *websocket.Conn, messageType string, data interface{}) {
	message := models.WebSocketMessage{
		Type: messageType,
		Data: data,
	}

	err := conn.WriteJSON(message)
	if err != nil {
		log.Printf("Error sending message: %v", err)
	}
}

func (h *WebSocketHandler) parseCharacter(data map[string]interface{}) *models.Character {
	if data == nil {
		return nil
	}

	// Get predefined characters
	characters := map[string]*models.Character{
		"naruto": {
			ID:          "naruto",
			Name:        "Naruto Uzumaki",
			Description: "The unpredictable ninja with the Nine-Tails power",
			Avatar:      "🍜",
			Stats: models.Stats{
				Health: 100,
				Speed:  85,
				Attack: 80,
			},
			Abilities: models.Abilities{
				Basic: models.Ability{
					Name:     "Rasengan",
					Damage:   15,
					Cooldown: 1000,
					Range:    50,
				},
				Special: models.Ability{
					Name:     "Shadow Clone Jutsu",
					Damage:   30,
					Cooldown: 8000,
					Range:    100,
				},
			},
		},
		"sasuke": {
			ID:          "sasuke",
			Name:        "Sasuke Uchiha",
			Description: "The last Uchiha with Sharingan abilities",
			Avatar:      "⚡",
			Stats: models.Stats{
				Health: 90,
				Speed:  90,
				Attack: 95,
			},
			Abilities: models.Abilities{
				Basic: models.Ability{
					Name:     "Chidori",
					Damage:   18,
					Cooldown: 1200,
					Range:    60,
				},
				Special: models.Ability{
					Name:     "Amaterasu",
					Damage:   35,
					Cooldown: 10000,
					Range:    80,
				},
			},
		},
		"itachi": {
			ID:          "itachi",
			Name:        "Itachi Uchiha",
			Description: "The prodigy of the Uchiha clan",
			Avatar:      "👁️",
			Stats: models.Stats{
				Health: 85,
				Speed:  95,
				Attack: 90,
			},
			Abilities: models.Abilities{
				Basic: models.Ability{
					Name:     "Kunai Throw",
					Damage:   12,
					Cooldown: 800,
					Range:    120,
				},
				Special: models.Ability{
					Name:     "Tsukuyomi",
					Damage:   40,
					Cooldown: 12000,
					Range:    90,
				},
			},
		},
	}

	if id, ok := data["id"].(string); ok {
		return characters[id]
	}

	return nil
}
