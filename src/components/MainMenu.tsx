import React, { useState } from 'react';
import { Swords, Users, Bot, BookOpen, Trophy, X, WifiOff } from 'lucide-react';
import { CHARACTERS } from '../data/characters';

interface MainMenuProps {
  onFindMatch: () => void;
  onPractice: () => void;
  notice?: string | null;
}

const EMBERS = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 53 + 7) % 100}%`,
  size: 3 + ((i * 7) % 4),
  delay: `${(i * 1.7) % 9}s`,
  duration: `${7 + ((i * 3) % 6)}s`,
}));

const HOW_TO_STEPS = [
  { title: '1 · Pick a mode', body: 'Online 1v1 needs a second player (open the game in another tab or invite a friend on the same server). Practice mode puts you against a bot instantly — no server needed.' },
  { title: '2 · Choose your shinobi', body: 'Nine fighters, from balanced Naruto to the boss-tier Madara. Each has a basic technique (J) and a devastating special (K) with its own damage, range and cooldown.' },
  { title: '3 · Fight', body: 'Reduce the opponent HP to 0. Hits only land in range while facing your target — spacing, facing and cooldown timing win fights. There is no block.' },
];

const MainMenu: React.FC<MainMenuProps> = ({ onFindMatch, onPractice, notice }) => {
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-6">
      {/* Animated embers */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {EMBERS.map((e, i) => (
          <span
            key={i}
            className="ember"
            style={{ left: e.left, width: e.size, height: e.size, animationDelay: e.delay, animationDuration: e.duration }}
          />
        ))}
      </div>

      <div className="relative text-center space-y-7 max-w-5xl mx-auto w-full fade-up">
        <div className="space-y-3">
          <div className="flex items-center justify-center gap-2 text-orange-300/90 text-xs sm:text-sm font-bold tracking-[0.35em] uppercase">
            <Trophy className="w-4 h-4" /> Real-time multiplayer fighting
          </div>
          <h1 className="text-6xl sm:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-500 to-red-600 drop-shadow-[0_4px_24px_rgba(249,115,22,0.45)]">
            NARUTO
          </h1>
          <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-wide">Shinobi Clash</h2>
          <p className="text-base sm:text-lg text-orange-100/85 max-w-2xl mx-auto">
            Enter the ultimate ninja battlefield. Master your shinobi&apos;s jutsu, dash through danger,
            and prove your worth in intense 1v1 combat.
          </p>
        </div>

        {notice && (
          <div className="flex items-center justify-center gap-2 bg-red-950/70 border border-red-500/50 text-red-200 rounded-lg px-4 py-2.5 max-w-xl mx-auto text-sm">
            <WifiOff className="w-4 h-4 shrink-0" /> {notice}
          </div>
        )}

        {/* Mode cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
          <button onClick={onFindMatch} className="group bg-black/45 backdrop-blur-sm rounded-2xl p-5 border-2 border-orange-500/50 hover:border-orange-400 hover:bg-orange-500/15 transition-all duration-300 transform hover:-translate-y-1 text-left">
            <Users className="w-10 h-10 text-orange-400 mb-3 group-hover:scale-110 transition" />
            <h3 className="text-xl font-bold text-white mb-1">Online 1v1</h3>
            <p className="text-sm text-orange-200/85">Matchmaking vs a real opponent on the game server. Needs a second player.</p>
            <span className="inline-block mt-3 text-sm font-bold text-orange-300">Find Match →</span>
          </button>
          <button onClick={onPractice} className="group bg-black/45 backdrop-blur-sm rounded-2xl p-5 border-2 border-emerald-500/50 hover:border-emerald-400 hover:bg-emerald-500/15 transition-all duration-300 transform hover:-translate-y-1 text-left">
            <Bot className="w-10 h-10 text-emerald-400 mb-3 group-hover:scale-110 transition" />
            <h3 className="text-xl font-bold text-white mb-1">Practice vs Bot</h3>
            <p className="text-sm text-orange-200/85">Instant solo fight against an AI shinobi. Learn jutsu, ranges and cooldowns.</p>
            <span className="inline-block mt-3 text-sm font-bold text-emerald-300">Start Practice →</span>
          </button>
          <button onClick={() => setShowHelp(true)} className="group bg-black/45 backdrop-blur-sm rounded-2xl p-5 border-2 border-purple-500/50 hover:border-purple-400 hover:bg-purple-500/15 transition-all duration-300 transform hover:-translate-y-1 text-left">
            <BookOpen className="w-10 h-10 text-purple-400 mb-3 group-hover:scale-110 transition" />
            <h3 className="text-xl font-bold text-white mb-1">How to Play</h3>
            <p className="text-sm text-orange-200/85">Controls, goal, fighter guide and battle tips — reads in under a minute.</p>
            <span className="inline-block mt-3 text-sm font-bold text-purple-300">Read Guide →</span>
          </button>
        </div>

        {/* Roster strip */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {CHARACTERS.map((c) => (
            <span
              key={c.id}
              title={`${c.name} — ${c.role}${c.title ? ` · ${c.title}` : ''}`}
              className="flex items-center gap-1.5 bg-black/40 border border-white/10 hover:border-orange-400/60 rounded-full pl-1 pr-3 py-1 text-xs text-orange-100 transition cursor-default"
            >
              <span className="text-base">{c.avatar}</span> {c.name.split(' ')[0]}
            </span>
          ))}
        </div>

        {/* Controls summary */}
        <div className="bg-black/35 backdrop-blur-sm rounded-xl px-5 py-3.5 max-w-3xl mx-auto border border-orange-500/25 text-sm text-orange-100/90 flex flex-wrap justify-center gap-x-5 gap-y-1.5">
          <span><kbd className="kbd">A</kbd>/<kbd className="kbd">D</kbd> Move</span>
          <span><kbd className="kbd">W</kbd>/<kbd className="kbd">Space</kbd> Jump</span>
          <span><kbd className="kbd">J</kbd> Basic attack</span>
          <span><kbd className="kbd">K</kbd> Special</span>
          <span><kbd className="kbd">L</kbd> Dash</span>
          <span><kbd className="kbd">H</kbd> Help in-game</span>
        </div>
      </div>

      {showHelp && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowHelp(false)}>
          <div className="bg-stone-900 border-2 border-orange-500/70 rounded-2xl max-w-2xl w-full p-6 sm:p-8 text-orange-100 shadow-2xl max-h-[90vh] overflow-y-auto fade-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-3xl font-black text-orange-400 flex items-center gap-2"><BookOpen className="w-7 h-7" /> How to Play</h3>
              <button onClick={() => setShowHelp(false)} className="text-orange-300 hover:text-white" aria-label="Close"><X className="w-6 h-6" /></button>
            </div>

            <div className="space-y-4 mb-6">
              {HOW_TO_STEPS.map((s) => (
                <div key={s.title}>
                  <h4 className="font-bold text-white">{s.title}</h4>
                  <p className="text-sm text-orange-200/85 leading-relaxed">{s.body}</p>
                </div>
              ))}
            </div>

            <h4 className="font-bold text-white mb-2 flex items-center gap-2"><Swords className="w-4 h-4 text-orange-400" /> Controls</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm mb-6 text-orange-100/90">
              <div><kbd className="kbd">A</kbd> / <kbd className="kbd">D</kbd> or <kbd className="kbd">←</kbd> / <kbd className="kbd">→</kbd> — hold to move</div>
              <div><kbd className="kbd">W</kbd> or <kbd className="kbd">Space</kbd> — jump</div>
              <div><kbd className="kbd">J</kbd> — basic technique (fast, ~1s cooldown)</div>
              <div><kbd className="kbd">K</kbd> — special jutsu (huge damage, 8–13s cooldown)</div>
              <div><kbd className="kbd">L</kbd> — dash toward facing (5s cooldown)</div>
              <div><kbd className="kbd">H</kbd> — toggle this help during a fight</div>
            </div>

            <h4 className="font-bold text-white mb-2">Battle tips</h4>
            <ul className="list-disc list-inside text-sm space-y-1.5 text-orange-200/85 mb-6">
              <li>Hits land only <b>in range and facing</b> the enemy — approach first, then attack.</li>
              <li>A <b className="text-yellow-300">glowing aura</b> around a fighter means their special is ready. Yours: unleash it now. Theirs: keep distance.</li>
              <li>Basic attacks on cooldown do nothing — watch the HUD bars under the health bars.</li>
              <li>Dash to close distance or escape a corner; it teleports you toward where you face.</li>
              <li>Long-range fighters (Gaara, Itachi, Obito) win at distance; bruisers (Sakura, Madara) win up close.</li>
            </ul>

            <h4 className="font-bold text-white mb-2">The roster</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-orange-200/85 mb-6">
              {CHARACTERS.map((c) => (
                <div key={c.id} className="flex items-baseline gap-2">
                  <span>{c.avatar}</span>
                  <b className="text-white">{c.name}</b>
                  <span className="text-orange-300/70">{c.role} · {c.abilities.special.name}</span>
                </div>
              ))}
            </div>

            <button onClick={() => setShowHelp(false)} className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold py-3 rounded-full transition">
              Got it — let&apos;s fight
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MainMenu;
