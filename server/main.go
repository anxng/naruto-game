package main

import (
	"log"
	"net/http"
	"os"

	"naruto-shinobi-clash/internal/game"
	"naruto-shinobi-clash/internal/handlers"
)

func main() {
	// Initialize game manager
	gameManager := game.NewGameManager()

	// Setup WebSocket handler
	wsHandler := handlers.NewWebSocketHandler(gameManager)

	// Setup routes
	http.HandleFunc("/ws", wsHandler.HandleWebSocket)

	// Serve static files for development
	http.Handle("/", http.FileServer(http.Dir("../dist/")))

	// Enable CORS for development
	http.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("OK"))
	})

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Game server starting on port %s", port)
	log.Fatal(http.ListenAndServe(":"+port, nil))
}