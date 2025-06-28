import React, { useRef, useEffect, useState, useCallback } from 'react';
import { GameState, Player } from '../types/game';
import GameHUD from './GameHUD';

interface GameCanvasProps {
  gameState: GameState;
  playerId: string;
  onGameInput: (action: string, data: any) => void;
}

const CANVAS_WIDTH = 1200;
const CANVAS_HEIGHT = 600;
const GROUND_Y = 500;

const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, playerId, onGameInput }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [keys, setKeys] = useState<Set<string>>(new Set());
  const animationFrameRef = useRef<number>();

  const player = gameState.players[playerId];
  const opponent = Object.values(gameState.players).find(p => p.id !== playerId);

  // Input handling
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    setKeys(prev => new Set(prev).add(key));

    switch (key) {
      case 'j':
        onGameInput('attack', { type: 'basic' });
        break;
      case 'k':
        onGameInput('attack', { type: 'special' });
        break;
      case 'l':
        onGameInput('dash', {});
        break;
      case 'w':
      case ' ':
        onGameInput('jump', {});
        break;
    }
  }, [onGameInput]);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    setKeys(prev => {
      const newKeys = new Set(prev);
      newKeys.delete(key);
      return newKeys;
    });
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  // Movement input
  useEffect(() => {
    const interval = setInterval(() => {
      let direction = 0;
      if (keys.has('a') || keys.has('arrowleft')) direction -= 1;
      if (keys.has('d') || keys.has('arrowright')) direction += 1;
      
      if (direction !== 0) {
        onGameInput('move', { direction });
      }
    }, 16); // ~60 FPS

    return () => clearInterval(interval);
  }, [keys, onGameInput]);

  // Draw character
  const drawCharacter = (ctx: CanvasRenderingContext2D, player: Player, isOpponent: boolean = false) => {
    const { x, y } = player.position;
    const size = 60;
    
    // Character body
    ctx.fillStyle = player.state === 'hurt' ? '#ff6b6b' : 
                   player.state === 'attacking' ? '#ffd93d' : 
                   isOpponent ? '#6b73ff' : '#ff6b6b';
    
    // Simple character representation
    ctx.fillRect(x - size/2, y - size, size, size);
    
    // Character avatar/emoji
    ctx.font = '40px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(player.character.avatar, x, y - size/2);
    
    // Name tag
    ctx.font = '16px Arial';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(player.character.name, x, y - size - 10);
    
    // Facing direction indicator
    ctx.fillStyle = '#ffffff';
    const arrowX = player.facing === 'right' ? x + size/2 + 10 : x - size/2 - 10;
    ctx.fillText(player.facing === 'right' ? '→' : '←', arrowX, y - size/2);
  };

  // Draw attack effects
  const drawAttackEffect = (ctx: CanvasRenderingContext2D, player: Player) => {
    if (player.state === 'attacking') {
      const { x, y } = player.position;
      const range = player.character.abilities.basic.range;
      
      ctx.fillStyle = 'rgba(255, 215, 0, 0.5)';
      const effectX = player.facing === 'right' ? x + 30 : x - range - 30;
      ctx.fillRect(effectX, y - 60, range, 60);
    }
  };

  // Main render function
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, '#1a365d');
    gradient.addColorStop(0.7, '#2d5a87');
    gradient.addColorStop(1, '#4a90a4');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Ground
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);
    
    // Ground texture
    ctx.fillStyle = '#A0522D';
    for (let i = 0; i < CANVAS_WIDTH; i += 40) {
      ctx.fillRect(i, GROUND_Y, 20, CANVAS_HEIGHT - GROUND_Y);
    }

    // Draw players
    if (player) {
      drawAttackEffect(ctx, player);
      drawCharacter(ctx, player, false);
    }
    
    if (opponent) {
      drawAttackEffect(ctx, opponent);
      drawCharacter(ctx, opponent, true);
    }

    animationFrameRef.current = requestAnimationFrame(render);
  }, [player, opponent]);

  useEffect(() => {
    render();
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [render]);

  if (!player || !opponent) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Loading game...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
      <GameHUD player={player} opponent={opponent} />
      
      <div className="relative border-4 border-orange-500 rounded-lg overflow-hidden shadow-2xl">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="block"
        />
        
        {/* Game over overlay */}
        {gameState.ended && (
          <div className="absolute inset-0 bg-black/75 flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-4xl font-bold text-white mb-4">
                {gameState.winner === playerId ? 'Victory!' : 'Defeat!'}
              </h2>
              <p className="text-xl text-orange-200">
                {gameState.winner === playerId ? 'You have proven your worth as a shinobi!' : 'Train harder and come back stronger!'}
              </p>
            </div>
          </div>
        )}
      </div>
      
      {/* Controls reminder */}
      <div className="mt-4 bg-black/50 rounded-lg p-3 text-sm text-orange-200">
        <span className="font-semibold">Controls:</span> A/D - Move | W - Jump | J - Attack | K - Special | L - Dash
      </div>
    </div>
  );
};

export default GameCanvas;