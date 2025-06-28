import React from 'react';
import { Player } from '../types/game';
import { Heart, Zap, Shield } from 'lucide-react';

interface GameHUDProps {
  player: Player;
  opponent: Player;
}

const GameHUD: React.FC<GameHUDProps> = ({ player, opponent }) => {
  const formatCooldown = (cooldown: number) => {
    return cooldown > 0 ? (cooldown / 1000).toFixed(1) : '0';
  };

  const getCooldownPercentage = (current: number, max: number) => {
    return Math.max(0, Math.min(100, ((max - current) / max) * 100));
  };

  return (
    <div className="w-full max-w-6xl mb-6 px-4">
      {/* Top HUD */}
      <div className="flex justify-between items-start mb-4">
        {/* Player Info */}
        <div className="bg-black/50 backdrop-blur-sm rounded-lg p-4 border-2 border-blue-500">
          <div className="flex items-center space-x-3 mb-3">
            <div className="text-3xl">{player.character.avatar}</div>
            <div>
              <h3 className="text-lg font-bold text-white">{player.character.name}</h3>
              <p className="text-blue-300 text-sm">You</p>
            </div>
          </div>
          
          {/* Health Bar */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center space-x-1">
                <Heart className="w-4 h-4 text-red-400" />
                <span className="text-white text-sm font-semibold">Health</span>
              </div>
              <span className="text-white text-sm">{player.health}/{player.maxHealth}</span>
            </div>
            <div className="w-48 bg-gray-700 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-red-500 to-red-400 h-3 rounded-full transition-all duration-300"
                style={{ width: `${(player.health / player.maxHealth) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Round Timer / Status */}
        <div className="bg-black/50 backdrop-blur-sm rounded-lg p-4 border-2 border-orange-500">
          <div className="text-center">
            <h3 className="text-xl font-bold text-orange-400">SHINOBI CLASH</h3>
            <p className="text-orange-200">Fight!</p>
          </div>
        </div>

        {/* Opponent Info */}
        <div className="bg-black/50 backdrop-blur-sm rounded-lg p-4 border-2 border-red-500">
          <div className="flex items-center space-x-3 mb-3 flex-row-reverse">
            <div className="text-3xl">{opponent.character.avatar}</div>
            <div className="text-right">
              <h3 className="text-lg font-bold text-white">{opponent.character.name}</h3>
              <p className="text-red-300 text-sm">Opponent</p>
            </div>
          </div>
          
          {/* Health Bar */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-white text-sm">{opponent.health}/{opponent.maxHealth}</span>
              <div className="flex items-center space-x-1">
                <span className="text-white text-sm font-semibold">Health</span>
                <Heart className="w-4 h-4 text-red-400" />
              </div>
            </div>
            <div className="w-48 bg-gray-700 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-red-500 to-red-400 h-3 rounded-full transition-all duration-300"
                style={{ width: `${(opponent.health / opponent.maxHealth) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom HUD - Player Abilities */}
      <div className="flex justify-center">
        <div className="bg-black/50 backdrop-blur-sm rounded-lg p-4 border border-orange-500/30">
          <div className="flex space-x-6">
            {/* Basic Attack */}
            <div className="text-center">
              <div className="text-xs text-orange-300 mb-1">Basic (J)</div>
              <div className="relative w-12 h-12 bg-gray-700 rounded-lg border-2 border-orange-400 overflow-hidden">
                <div 
                  className="absolute bottom-0 left-0 right-0 bg-orange-400 transition-all duration-100"
                  style={{ height: `${getCooldownPercentage(player.cooldowns.basic, 1000)}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                {player.cooldowns.basic > 0 && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs text-white font-bold">
                      {formatCooldown(player.cooldowns.basic)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Special Attack */}
            <div className="text-center">
              <div className="text-xs text-purple-300 mb-1">Special (K)</div>
              <div className="relative w-12 h-12 bg-gray-700 rounded-lg border-2 border-purple-400 overflow-hidden">
                <div 
                  className="absolute bottom-0 left-0 right-0 bg-purple-400 transition-all duration-100"
                  style={{ height: `${getCooldownPercentage(player.cooldowns.special, 8000)}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                {player.cooldowns.special > 0 && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs text-white font-bold">
                      {formatCooldown(player.cooldowns.special)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Dash */}
            <div className="text-center">
              <div className="text-xs text-blue-300 mb-1">Dash (L)</div>
              <div className="relative w-12 h-12 bg-gray-700 rounded-lg border-2 border-blue-400 overflow-hidden">
                <div 
                  className="absolute bottom-0 left-0 right-0 bg-blue-400 transition-all duration-100"
                  style={{ height: `${getCooldownPercentage(player.cooldowns.dash, 5000)}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-white text-lg">⚡</span>
                </div>
                {player.cooldowns.dash > 0 && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs text-white font-bold">
                      {formatCooldown(player.cooldowns.dash)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameHUD;