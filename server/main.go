package main

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
	"time"

	"naruto-shinobi-clash/internal/game"
	"naruto-shinobi-clash/internal/handlers"
)

func withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func main() {
	gameManager := game.NewGameManager()
	wsHandler := handlers.NewWebSocketHandler(gameManager)

	mux := http.NewServeMux()
	mux.HandleFunc("/ws", wsHandler.HandleWebSocket)

	health := func(w http.ResponseWriter, r *http.Request) {
		rooms, players := gameManager.Stats()
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]interface{}{
			"status":  "ok",
			"rooms":   rooms,
			"players": players,
		})
	}
	mux.HandleFunc("/healthz", health)
	mux.HandleFunc("/health", health) // legacy alias

	// Static frontend (production build). Missing dir is fine: APIs still work.
	staticDir := os.Getenv("STATIC_DIR")
	if staticDir == "" {
		staticDir = "../dist"
	}
	mux.Handle("/", http.FileServer(http.Dir(staticDir)))

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	srv := &http.Server{
		Addr:              ":" + port,
		Handler:           withCORS(mux),
		ReadHeaderTimeout: 10 * time.Second,
	}

	log.Printf("Game server starting on port %s (static: %s)", port, staticDir)
	log.Fatal(srv.ListenAndServe())
}
