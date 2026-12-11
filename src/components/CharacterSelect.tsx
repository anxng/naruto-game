import React, { useEffect, useMemo, useState } from 'react';
import { Heart, Zap, Sword, Crosshair, Timer, Bomb, Check } from 'lucide-react';
import { Character } from '../types/game';
import { CHARACTERS, ROLES } from '../data/characters';

interface CharacterSelectProps {
  onCharacterSelect: (character: Character) => void;
  title?: string;
  subtitle?: string;
}

function StatBar({ icon, label, value, max, color }: { icon: React.ReactNode; label: string; value: number; max: number; color: string }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="flex items-center gap-1 w-16 shrink-0 text-orange-100/90">{icon}{label}</span>
      <div className="flex-1 bg-gray-800 rounded-full h-2 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (value / max) * 100)}%`, backgroundColor: color }} />
      </div>
      <span className="w-7 text-right font-semibold text-white tabular-nums">{value}</span>
    </div>
  );
}

const CharacterSelect: React.FC<CharacterSelectProps> = ({ onCharacterSelect, title, subtitle }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [role, setRole] = useState<string>('All');
  const selected = useMemo(() => CHARACTERS.find((c) => c.id === selectedId) ?? null, [selectedId]);
  const visible = useMemo(() => (role === 'All' ? CHARACTERS : CHARACTERS.filter((c) => c.role === role)), [role]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && selected) onCharacterSelect(selected);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, onCharacterSelect]);

  return (
    <div className="min-h-screen p-5 sm:p-8">
      <div className="max-w-6xl mx-auto fade-up">
        <div className="text-center mb-6">
          <h1 className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-500 to-red-600 mb-2">
            {title ?? 'Choose Your Shinobi'}
          </h1>
          <p className="text-orange-100/85">{subtitle ?? 'Eighteen legends. One arena. Pick the fighter that matches your style.'}</p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-7">
          {ROLES.map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition ${role === r ? 'bg-orange-500 text-white border-orange-400 shadow-[0_0_14px_rgba(249,115,22,0.5)]' : 'bg-black/40 text-orange-200 border-orange-500/30 hover:border-orange-400'}`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-24">
          {visible.map((character) => {
            const t = character.theme;
            const isSel = selectedId === character.id;
            return (
              <div
                key={character.id}
                onClick={() => setSelectedId(character.id)}
                onDoubleClick={() => onCharacterSelect(character)}
                className={`bg-black/45 backdrop-blur-sm rounded-2xl overflow-hidden border-2 cursor-pointer transition-all duration-300 transform hover:scale-[1.02] hover:-translate-y-0.5 ${isSel ? 'shadow-[0_0_28px_rgba(249,115,22,0.5)]' : 'shadow-lg'}`}
                style={{ borderColor: isSel ? '#f97316' : `${t?.primary ?? '#f97316'}66` }}
              >
                <div
                  className="relative px-5 pt-5 pb-4"
                  style={{ background: `linear-gradient(135deg, ${t?.primary ?? '#f97316'}33, ${t?.secondary ?? '#111'}55 70%, transparent)` }}
                >
                  {isSel && (
                    <span className="absolute top-3 right-3 bg-orange-500 text-white rounded-full p-1"><Check className="w-4 h-4" /></span>
                  )}
                  <div className="flex items-center gap-4">
                    <div
                      className="text-5xl w-[4.25rem] h-[4.25rem] rounded-full flex items-center justify-center border-2 shrink-0 bg-black/40"
                      style={{ borderColor: t?.accent ?? '#f97316', boxShadow: `0 0 18px ${t?.accent ?? '#f97316'}55` }}
                    >
                      {character.avatar}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xl font-black text-white leading-tight">{character.name}</h3>
                      <p className="text-xs font-semibold" style={{ color: t?.accent }}>{character.title}</p>
                      <span className="inline-block mt-1 text-[11px] font-bold bg-black/50 border border-white/15 rounded-full px-2 py-0.5 text-orange-100">{character.role}</span>
                    </div>
                  </div>
                  <p className="text-[13px] text-orange-100/80 mt-3 leading-snug min-h-[2.2rem]">{character.description}</p>
                </div>

                <div className="px-5 py-4 space-y-2.5">
                  <StatBar icon={<Heart className="w-3.5 h-3.5 text-red-400" />} label="Health" value={character.stats.health} max={115} color="#4ade80" />
                  <StatBar icon={<Zap className="w-3.5 h-3.5 text-sky-400" />} label="Speed" value={character.stats.speed} max={100} color="#38bdf8" />
                  <StatBar icon={<Sword className="w-3.5 h-3.5 text-red-400" />} label="Attack" value={character.stats.attack} max={100} color="#f87171" />
                  <div className="flex items-center gap-1.5 pt-1" title={`Difficulty ${character.difficulty}/5`}>
                    <span className="text-[11px] text-orange-200/70 w-16">Difficulty</span>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span key={n} className="w-4 h-1.5 rounded-full" style={{ backgroundColor: n <= (character.difficulty ?? 1) ? (t?.accent ?? '#f97316') : '#374151' }} />
                    ))}
                  </div>
                </div>

                <div className="px-5 pb-5 space-y-2">
                  {[character.abilities.basic, character.abilities.special].map((a, i) => (
                    <div key={a.name} className="bg-black/35 rounded-lg px-3 py-2 border border-white/5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm flex items-center gap-1.5" style={{ color: i === 0 ? '#fb923c' : '#c084fc' }}>
                          {i === 0 ? <Sword className="w-3.5 h-3.5" /> : <Bomb className="w-3.5 h-3.5" />}
                          {a.name} <span className="text-[10px] font-semibold text-orange-200/70">[{i === 0 ? 'J' : 'K'}]</span>
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-orange-200/80 mt-0.5">
                        <span className="flex items-center gap-1"><Sword className="w-3 h-3 text-red-400" /> {a.damage} dmg</span>
                        <span className="flex items-center gap-1"><Timer className="w-3 h-3 text-sky-400" /> {(a.cooldown / 1000).toFixed(1)}s cd</span>
                        <span className="flex items-center gap-1"><Crosshair className="w-3 h-3 text-emerald-400" /> range {a.range}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {selected && (
          <div className="fixed bottom-0 inset-x-0 pb-5 pt-10 bg-gradient-to-t from-black/85 to-transparent flex justify-center pointer-events-none">
            <button
              onClick={() => onCharacterSelect(selected)}
              className="pointer-events-auto bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-black text-lg px-10 py-3.5 rounded-full transition-all duration-300 transform hover:scale-105 shadow-[0_0_25px_rgba(249,115,22,0.55)]"
              style={{ boxShadow: `0 0 25px ${selected.theme?.accent ?? '#f97316'}88` }}
            >
              {selected.avatar} Fight as {selected.name.split(' ')[0]}!
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CharacterSelect;
