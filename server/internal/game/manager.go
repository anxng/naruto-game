package game

import (
	"log"
	"sync"
	"time"

	"github.com/google/uuid"
)

type GameManager struct {
	rooms       map[string]*Room
	waitingRoom *Room
	mutex       sync.RWMutex
}

func NewGameManager() *GameManager {
	return &GameManager{
		rooms: make(map[string]*Room),
	}
}

func (gm *GameManager) FindOrCreateRoom() *Room {
	gm.mutex.Lock()
	defer gm.mutex.Unlock()

	// Check if there's a waiting room with space
	if gm.waitingRoom != nil && len(gm.waitingRoom.Players) < 2 {
		return gm.waitingRoom
	}

	// Create new room
	roomID := uuid.New().String()
	room := NewRoom(roomID)
	gm.rooms[roomID] = room
	gm.waitingRoom = room

	// Start room cleanup goroutine
	go gm.cleanupRoom(room)

	log.Printf("Created new room: %s", roomID)
	return room
}

func (gm *GameManager) GetRoom(roomID string) *Room {
	gm.mutex.RLock()
	defer gm.mutex.RUnlock()
	return gm.rooms[roomID]
}

func (gm *GameManager) RemoveRoom(roomID string) {
	gm.mutex.Lock()
	defer gm.mutex.Unlock()

	if room, exists := gm.rooms[roomID]; exists {
		if gm.waitingRoom == room {
			gm.waitingRoom = nil
		}
		delete(gm.rooms, roomID)
		log.Printf("Removed room: %s", roomID)
	}
}

func (gm *GameManager) cleanupRoom(room *Room) {
	// Wait for room to be empty for 30 seconds before cleanup
	ticker := time.NewTicker(30 * time.Second)
	defer ticker.Stop()

	for range ticker.C {
		room.mutex.RLock()
		playerCount := len(room.Players)
		room.mutex.RUnlock()

		if playerCount == 0 {
			gm.RemoveRoom(room.ID)
			return
		}
	}
}