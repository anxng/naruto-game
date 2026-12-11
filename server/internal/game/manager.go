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
	if gm.waitingRoom != nil && gm.waitingRoom.PlayerCount() < 2 {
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

// Stats returns aggregate counts for the health endpoint.
func (gm *GameManager) Stats() (rooms int, players int) {
	gm.mutex.RLock()
	list := make([]*Room, 0, len(gm.rooms))
	for _, room := range gm.rooms {
		list = append(list, room)
	}
	gm.mutex.RUnlock()
	for _, room := range list {
		players += room.PlayerCount()
	}
	return len(list), players
}

func (gm *GameManager) cleanupRoom(room *Room) {
	ticker := time.NewTicker(5 * time.Second)
	defer ticker.Stop()

	for range ticker.C {
		if room.PlayerCount() == 0 {
			gm.RemoveRoom(room.ID)
			return
		}
		// Drop finished rooms shortly after the end screen so their player
		// pointers cannot receive broadcasts meant for a later match.
		if endedAt := room.EndedAt(); !endedAt.IsZero() && time.Since(endedAt) > 15*time.Second {
			room.ForceClose()
			gm.RemoveRoom(room.ID)
			return
		}
	}
}
