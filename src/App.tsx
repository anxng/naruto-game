import React, { useState, useEffect } from 'react';
import CharacterSelect from './components/CharacterSelect';
import GameCanvas from './components/GameCanvas';
import MainMenu from './components/MainMenu';
import LoadingScreen from './components/LoadingScreen';
import { Character, GameState, Player, RoomInfo } from './types/game';

type AppState = 'menu' | 'loading' | 'character-select' | 'waiting' | 'game';

function App() {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [appState, setAppState] = useState<AppState>('menu');
  const [playerId, setPlayerId] = useState<string>('');
  const [roomInfo, setRoomInfo] = useState<RoomInfo | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8080/ws');
    setSocket(ws);

    ws.onopen = () => {
      console.log('Connected to game server');
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      
      switch (message.type) {
        case 'connected':
          setPlayerId(message.data.playerId);
          break;
          
        case 'room-joined':
          setRoomInfo(message.data);
          if (message.data.players.length === 1) {
            setAppState('character-select');
          } else {
            setAppState('waiting');
          }
          break;
          
        case 'room-full':
          setAppState('character-select');
          break;
          
        case 'game-start':
          setGameState(message.data);
          setAppState('game');
          break;
          
        case 'game-update':
          setGameState(message.data);
          break;
          
        case 'game-end':
          console.log('Game ended:', message.data);
          setTimeout(() => {
            setAppState('menu');
            setGameState(null);
            setRoomInfo(null);
            setSelectedCharacter(null);
          }, 3000);
          break;
          
        case 'error':
          console.error('Server error:', message.data.message);
          setAppState('menu');
          break;
      }
    };

    ws.onclose = () => {
      console.log('Disconnected from game server');
      setAppState('menu');
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setAppState('menu');
    };

    return () => {
      ws.close();
    };
  }, []);

  const handleFindMatch = () => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      setAppState('loading');
      socket.send(JSON.stringify({
        type: 'find-match',
        data: {}
      }));
    }
  };

  const handleCharacterSelect = (character: Character) => {
    setSelectedCharacter(character);
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'character-selected',
        data: character
      }));
      setAppState('waiting');
    }
  };

  const handleGameInput = (action: string, data: any) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'game-input',
        data: { action, data }
      }));
    }
  };

  const renderCurrentState = () => {
    switch (appState) {
      case 'menu':
        return <MainMenu onFindMatch={handleFindMatch} />;
      case 'loading':
        return <LoadingScreen message="Finding opponent..." />;
      case 'character-select':
        return <CharacterSelect onCharacterSelect={handleCharacterSelect} />;
      case 'waiting':
        return <LoadingScreen message="Waiting for opponent to select character..." />;
      case 'game':
        return gameState ? (
          <GameCanvas 
            gameState={gameState} 
            playerId={playerId}
            onGameInput={handleGameInput}
          />
        ) : null;
      default:
        return <MainMenu onFindMatch={handleFindMatch} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-900 via-red-900 to-yellow-900">
      {renderCurrentState()}
    </div>
  );
}

export default App;