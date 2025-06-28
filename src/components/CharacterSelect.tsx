import React, { useState } from 'react';
import { Character } from '../types/game';
import { Zap, Shield, Sword } from 'lucide-react';

interface CharacterSelectProps {
  onCharacterSelect: (character: Character) => void;
}

const characters: Character[] = [
  {
    id: 'naruto',
    name: 'Naruto Uzumaki',
    description: 'The unpredictable ninja with the Nine-Tails power. Balanced fighter with explosive potential.',
    avatar: '🍜',
    stats: {
      health: 100,
      speed: 85,
      attack: 80
    },
    abilities: {
      basic: {
        name: 'Rasengan',
        damage: 15,
        cooldown: 1000,
        range: 50
      },
      special: {
        name: 'Shadow Clone Jutsu',
        damage: 30,
        cooldown: 8000,
        range: 100
      }
    }
  },
  {
    id: 'sasuke',
    name: 'Sasuke Uchiha',
    description: 'The last Uchiha with Sharingan abilities. High damage output with precise strikes.',
    avatar: '⚡',
    stats: {
      health: 90,
      speed: 90,
      attack: 95
    },
    abilities: {
      basic: {
        name: 'Chidori',
        damage: 18,
        cooldown: 1200,
        range: 60
      },
      special: {
        name: 'Amaterasu',
        damage: 35,
        cooldown: 10000,
        range: 80
      }
    }
  },
  {
    id: 'itachi',
    name: 'Itachi Uchiha',
    description: 'The prodigy of the Uchiha clan. Master of genjutsu with devastating special attacks.',
    avatar: '👁️',
    stats: {
      health: 85,
      speed: 95,
      attack: 90
    },
    abilities: {
      basic: {
        name: 'Kunai Throw',
        damage: 12,
        cooldown: 800,
        range: 120
      },
      special: {
        name: 'Tsukuyomi',
        damage: 40,
        cooldown: 12000,
        range: 90
      }
    }
  }
];

const CharacterSelect: React.FC<CharacterSelectProps> = ({ onCharacterSelect }) => {
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);

  const handleCharacterClick = (character: Character) => {
    setSelectedCharacter(character);
  };

  const handleConfirm = () => {
    if (selectedCharacter) {
      onCharacterSelect(selectedCharacter);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-600 mb-4">
            Choose Your Shinobi
          </h1>
          <p className="text-xl text-orange-200">
            Select a character that matches your fighting style
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {characters.map((character) => (
            <div
              key={character.id}
              onClick={() => handleCharacterClick(character)}
              className={`bg-black/40 backdrop-blur-sm rounded-lg p-6 border-2 cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                selectedCharacter?.id === character.id
                  ? 'border-orange-500 bg-orange-500/20'
                  : 'border-orange-500/30 hover:border-orange-400'
              }`}
            >
              <div className="text-center mb-6">
                <div className="text-6xl mb-4">{character.avatar}</div>
                <h3 className="text-2xl font-bold text-white mb-2">{character.name}</h3>
                <p className="text-orange-200 text-sm">{character.description}</p>
              </div>

              {/* Stats */}
              <div className="space-y-3 mb-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Shield className="w-4 h-4 text-green-400" />
                    <span className="text-white text-sm">Health</span>
                  </div>
                  <div className="flex-1 mx-3">
                    <div className="bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-green-400 h-2 rounded-full"
                        style={{ width: `${character.stats.health}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-white text-sm">{character.stats.health}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Zap className="w-4 h-4 text-blue-400" />
                    <span className="text-white text-sm">Speed</span>
                  </div>
                  <div className="flex-1 mx-3">
                    <div className="bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-blue-400 h-2 rounded-full"
                        style={{ width: `${character.stats.speed}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-white text-sm">{character.stats.speed}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Sword className="w-4 h-4 text-red-400" />
                    <span className="text-white text-sm">Attack</span>
                  </div>
                  <div className="flex-1 mx-3">
                    <div className="bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-red-400 h-2 rounded-full"
                        style={{ width: `${character.stats.attack}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-white text-sm">{character.stats.attack}</span>
                </div>
              </div>

              {/* Abilities */}
              <div className="space-y-2">
                <div className="bg-black/20 rounded-lg p-3">
                  <div className="font-semibold text-orange-400 text-sm">{character.abilities.basic.name}</div>
                  <div className="text-xs text-orange-200">
                    Damage: {character.abilities.basic.damage} | Cooldown: {character.abilities.basic.cooldown/1000}s
                  </div>
                </div>
                <div className="bg-black/20 rounded-lg p-3">
                  <div className="font-semibold text-purple-400 text-sm">{character.abilities.special.name}</div>
                  <div className="text-xs text-purple-200">
                    Damage: {character.abilities.special.damage} | Cooldown: {character.abilities.special.cooldown/1000}s
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {selectedCharacter && (
          <div className="text-center">
            <button
              onClick={handleConfirm}
              className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold text-xl px-12 py-4 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              Confirm Selection
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CharacterSelect;