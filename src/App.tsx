import { useCallback, useEffect, useRef, useState } from 'react';
import CharacterSelect from './components/CharacterSelect';
import GameCanvas from './components/GameCanvas';
import MainMenu from './components/MainMenu';
import LoadingScreen from './components/LoadingScreen';
import { Character, GameInputData, GameState, RoomInfo } from './types/game';
import { CHARACTERS } from './data/characters';
import { LocalEngine, LOCAL_PLAYER_ID, randomOpponent } from './game/localEngine';

type AppState = 'menu' | 'loading' | 'character-select' | 'waiting' | 'game';
type Mode = 'online' | 'practice';

interface ServerPayload {
  playerId?: string;
  players?: string[];
  id?: string;
  winner?: string;
  state?: GameState;
  message?: string;
}
interface ServerMessage {
  type: string;
  data: ServerPayload;
}

function resolveWsUrl(): string {
  const raw: unknown = import.meta.env.VITE_WS_URL;
  if (typeof raw === 'string' && raw.length > 0) {
    if (raw.startsWith('ws://') || raw.startsWith('wss://')) return raw;
    // Relative path (e.g. "/ws" behind the Docker nginx proxy) -> same host
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}${raw.startsWith('/') ? raw : `/${raw}`}`;
  }
  return 'ws://localhost:8080/ws';
}

function App() {
  const [appState, setAppState] = useState<AppState>('menu');
  const [mode, setMode] = useState<Mode>('online');
  const [playerId, setPlayerId] = useState('');
  const [roomInfo, setRoomInfo] = useState<RoomInfo | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [localFight, setLocalFight] = useState<{ player: Character; bot: Character } | null>(null);

  const socketRef = useRef<WebSocket | null>(null);
  const engineRef = useRef<LocalEngine | null>(null);
  const endTimerRef = useRef<number | null>(null);
  const modeRef = useRef<Mode>('online');
  modeRef.current = mode;

  const clearEndTimer = useCallback(() => {
    if (endTimerRef.current) { clearTimeout(endTimerRef.current); endTimerRef.current = null; }
  }, []);

  const exitToMenu = useCallback(() => {
    clearEndTimer();
    engineRef.current = null;
    setLocalFight(null);
    setGameState(null);
    setRoomInfo(null);
    setSelectedCharacter(null);
    setMode('online');
    setAppState('menu');
  }, [clearEndTimer]);

  useEffect(() => {
    const ws = new WebSocket(resolveWsUrl());
    socketRef.current = ws;

    ws.onopen = () => {
      console.log('Connected to game server');
      setNotice((n) => (n?.startsWith('Disconnected') ? null : n));
    };

    ws.onmessage = (event) => {
      const message: ServerMessage = JSON.parse(event.data);
      switch (message.type) {
        case 'connected':
          setPlayerId(message.data.playerId ?? '');
          break;
        case 'room-joined':
          setRoomInfo({
            id: message.data.id ?? '',
            players: message.data.players ?? [],
            maxPlayers: 2,
          });
          setAppState(message.data.players && message.data.players.length === 1 ? 'character-select' : 'waiting');
          break;
        case 'room-full':
          setAppState('character-select');
          break;
        case 'game-start':
          if (message.data.state) setGameState(message.data.state);
          setAppState('game');
          break;
        case 'game-update':
          if (message.data.state) setGameState(message.data.state);
          break;
        case 'game-end': {
          if (message.data.state) setGameState(message.data.state);
          clearEndTimer();
          endTimerRef.current = setTimeout(() => exitToMenu(), 6000);
          break;
        }
        case 'player-disconnected':
          setNotice('Your opponent disconnected. The match has ended.');
          exitToMenu();
          setNotice('Your opponent disconnected. The match has ended.');
          break;
        case 'error':
          console.error('Server error:', message.data.message);
          setNotice(message.data.message ?? 'Server error — please try again.');
          setAppState('menu');
          break;
      }
    };

    ws.onclose = () => {
      console.log('Disconnected from game server');
      if (modeRef.current === 'online') {
        setNotice('Disconnected from the game server. Start it with `cd server && go run .`, then refresh. Practice vs Bot works offline.');
        setAppState('menu');
      }
    };

    ws.onerror = () => {
      if (modeRef.current === 'online') {
        setNotice('Could not reach the game server. Start it with `cd server && go run .`, then refresh. Practice vs Bot works offline.');
      }
    };

    return () => { ws.close(); socketRef.current = null; };
    // exitToMenu/clearEndTimer are stable (useCallback)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Practice-mode loop: tick the local engine at 30 TPS and publish fresh state.
  useEffect(() => {
    if (appState !== 'game' || mode !== 'practice') return;
    const interval = setInterval(() => {
      const engine = engineRef.current;
      if (!engine) return;
      engine.tick();
      const s = engine.getState();
      setGameState({ ...s, players: { ...s.players } });
    }, 33);
    return () => clearInterval(interval);
  }, [appState, mode]);

  const handleFindMatch = useCallback(() => {
    clearEndTimer();
    setNotice(null);
    setMode('online');
    const socket = socketRef.current;
    if (socket && socket.readyState === WebSocket.OPEN) {
      setAppState('loading');
      socket.send(JSON.stringify({ type: 'find-match', data: {} }));
    } else {
      setNotice('Not connected to the game server yet. Start it with `cd server && go run .`, then try again — or use Practice vs Bot.');
      setAppState('menu');
    }
  }, [clearEndTimer]);

  const handlePractice = useCallback(() => {
    clearEndTimer();
    setNotice(null);
    setMode('practice');
    setAppState('character-select');
  }, [clearEndTimer]);

  const handleCharacterSelect = useCallback((character: Character) => {
    setSelectedCharacter(character);
    if (modeRef.current === 'practice') {
      const bot = randomOpponent(character.id, CHARACTERS);
      const engine = new LocalEngine(character, bot);
      engineRef.current = engine;
      setLocalFight({ player: character, bot });
      setPlayerId(LOCAL_PLAYER_ID);
      setGameState({ ...engine.getState(), players: { ...engine.getState().players } });
      setAppState('game');
      return;
    }
    const socket = socketRef.current;
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: 'character-selected', data: character }));
      setAppState('waiting');
    }
  }, []);

  const handleGameInput = useCallback((action: string, data: GameInputData) => {
    if (modeRef.current === 'practice') {
      engineRef.current?.handleInput(LOCAL_PLAYER_ID, action, data);
      return;
    }
    const socket = socketRef.current;
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: 'game-input', data: { action, data } }));
    }
  }, []);

  const handleLocalRematch = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || !localFight) return;
    engine.reset(localFight.player, localFight.bot);
    const s = engine.getState();
    setGameState({ ...s, players: { ...s.players } });
  }, [localFight]);

  const handleOnlineRematch = useCallback(() => {
    clearEndTimer();
    setGameState(null);
    setRoomInfo(null);
    setSelectedCharacter(null);
    handleFindMatch();
  }, [clearEndTimer, handleFindMatch]);

  const renderCurrentState = () => {
    switch (appState) {
      case 'menu':
        return <MainMenu onFindMatch={handleFindMatch} onPractice={handlePractice} notice={notice} />;
      case 'loading':
        return <LoadingScreen message="Finding opponent..." />;
      case 'character-select':
        return (
          <CharacterSelect
            onCharacterSelect={handleCharacterSelect}
            subtitle={mode === 'practice' ? 'Your practice opponent is a random rival shinobi.' : undefined}
          />
        );
      case 'waiting':
        return <LoadingScreen message="Waiting for opponent to select character..." />;
      case 'game':
        return gameState ? (
          <GameCanvas
            gameState={gameState}
            playerId={playerId}
            onGameInput={handleGameInput}
            onExit={exitToMenu}
            onRematch={mode === 'practice' ? handleLocalRematch : handleOnlineRematch}
            rematchLabel={mode === 'practice' ? 'Rematch' : 'Find new match'}
          />
        ) : null;
      default:
        return <MainMenu onFindMatch={handleFindMatch} onPractice={handlePractice} notice={notice} />;
    }
  };

  void roomInfo;
  void selectedCharacter;
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-950 via-red-950 to-stone-950">
      {renderCurrentState()}
    </div>
  );
}

export default App;
