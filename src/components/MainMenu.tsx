import React from 'react';
import { Sword, Users, Trophy } from 'lucide-react';

interface MainMenuProps {
  onFindMatch: () => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onFindMatch }) => {
  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="text-center space-y-8">
        {/* Title */}
        <div className="space-y-4">
          <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-600 drop-shadow-lg">
            NARUTO
          </h1>
          <h2 className="text-3xl font-semibold text-white drop-shadow-md">
            Shinobi Clash
          </h2>
          <p className="text-xl text-orange-200 max-w-2xl mx-auto">
            Enter the ultimate ninja battlefield. Choose your shinobi and prove your worth in intense 1v1 combat.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <div className="bg-black/30 backdrop-blur-sm rounded-lg p-6 border border-orange-500/30">
            <Sword className="w-12 h-12 text-orange-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Real-time Combat</h3>
            <p className="text-orange-200">Lightning-fast battles with responsive controls</p>
          </div>
          
          <div className="bg-black/30 backdrop-blur-sm rounded-lg p-6 border border-orange-500/30">
            <Users className="w-12 h-12 text-orange-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">1v1 Multiplayer</h3>
            <p className="text-orange-200">Challenge opponents from around the world</p>
          </div>
          
          <div className="bg-black/30 backdrop-blur-sm rounded-lg p-6 border border-orange-500/30">
            <Trophy className="w-12 h-12 text-orange-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Legendary Shinobi</h3>
            <p className="text-orange-200">Play as your favorite characters with unique abilities</p>
          </div>
        </div>

        {/* Play Button */}
        <button
          onClick={onFindMatch}
          className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold text-xl px-12 py-4 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
        >
          Find Match
        </button>

        {/* Controls Info */}
        <div className="mt-12 bg-black/20 backdrop-blur-sm rounded-lg p-6 max-w-2xl mx-auto border border-orange-500/20">
          <h3 className="text-lg font-semibold text-white mb-4">Controls</h3>
          <div className="grid grid-cols-2 gap-4 text-sm text-orange-200">
            <div>
              <span className="font-semibold text-orange-400">A/D:</span> Move left/right
            </div>
            <div>
              <span className="font-semibold text-orange-400">W:</span> Jump
            </div>
            <div>
              <span className="font-semibold text-orange-400">J:</span> Basic attack
            </div>
            <div>
              <span className="font-semibold text-orange-400">K:</span> Special ability
            </div>
            <div>
              <span className="font-semibold text-orange-400">L:</span> Dash
            </div>
            <div>
              <span className="font-semibold text-orange-400">Space:</span> Block
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainMenu;