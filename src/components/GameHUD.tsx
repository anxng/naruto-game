import React from 'react';
import { Heart, Swords, Wind, Zap, Sparkles } from 'lucide-react';
import { Player } from '../types/game';
import { getCharacter } from '../data/characters';

interface GameHUDProps {
  player: Player;
  opponent: Player;
  elapsedSeconds?: number;
}

function formatTime(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

function AbilitySlot({ label, name, keyLabel, cooldown, maxCooldown, accent, icon }: {
  label: string; name: string; keyLabel: string; cooldown: number; maxCooldown: number; accent: string; icon: React.ReactNode;
}) {
  const ready = cooldown <= 0;
  const readyPct = maxCooldown > 0 ? Math.max(0, Math.min(100, ((maxCooldown - cooldown) / maxCooldown) * 100)) : 100;
  return (
    <div className="text-center w-[4.5rem]">
      <div className="text-[11px] font-semibold mb-1 truncate" style={{ color: accent }}>{label}</div>
      <div
        className={`relative w-12 h-12 mx-auto rounded-lg border-2 overflow-hidden bg-gray-800 ${ready ? 'border-yellow-300 shadow-[0_0_12px_rgba(253,224,71,0.65)] animate-pulse' : ''}`}
        style={ready ? undefined : { borderColor: accent }}
        title={`${name}${ready ? ' — READY' : ` — ${Math.ceil(cooldown / 1000)}s`}`}
      >
        <div className="absolute bottom-0 left-0 right-0 transition-all duration-100" style={{ height: `${readyPct}%`, backgroundColor: accent, opacity: 0.55 }} />
        <div className="absolute inset-0 flex items-center justify-center text-white">{icon}</div>
        {!ready && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs text-white font-bold drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">{(cooldown / 1000).toFixed(1)}</span>
          </div>
        )}
      </div>
      <div className="mt-1 text-[10px] text-orange-200/80 leading-tight">
        <span className="font-bold text-white">{keyLabel}</span> {name}
      </div>
    </div>
  );
}

function FighterCard({ fighter, align, you }: { fighter: Player; align: 'left' | 'right'; you: boolean }) {
  const theme = fighter.character.theme ?? getCharacter(fighter.character.id)?.theme;
  const accent = theme?.accent ?? '#f97316';
  const pct = Math.max(0, (fighter.health / fighter.maxHealth) * 100);
  const low = pct <= 25 && fighter.health > 0;
  return (
    <div className={`flex-1 max-w-sm bg-black/55 backdrop-blur-sm rounded-xl p-4 border-2 ${you ? 'border-blue-400' : 'border-red-400'} ${low ? 'animate-pulse' : ''}`}>
      <div className={`flex items-center space-x-3 mb-2.5 ${align === 'right' ? 'flex-row-reverse text-right' : ''}`}>
        <div
          className="text-3xl w-12 h-12 rounded-full flex items-center justify-center border-2 shrink-0"
          style={{ borderColor: accent, background: `linear-gradient(145deg, ${theme?.primary ?? '#f97316'}55, transparent)` }}
        >
          {fighter.character.avatar}
        </div>
        <div className="min-w-0">
          <h3 className="text-base sm:text-lg font-bold text-white truncate">{fighter.character.name}</h3>
          <p className="text-xs" style={{ color: accent }}>{you ? 'You' : 'Opponent'}{low ? ' · Critical!' : ''}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Heart className="w-4 h-4 text-red-400 shrink-0" />
        <div className="flex-1 bg-gray-800 rounded-full h-3.5 overflow-hidden border border-white/10">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${pct}%`,
              background: pct > 50 ? 'linear-gradient(90deg,#16a34a,#4ade80)' : pct > 25 ? 'linear-gradient(90deg,#d97706,#facc15)' : 'linear-gradient(90deg,#b91c1c,#f87171)',
            }}
          />
        </div>
        <span className="text-white text-sm font-semibold tabular-nums">{fighter.health}/{fighter.maxHealth}</span>
      </div>
    </div>
  );
}

const GameHUD: React.FC<GameHUDProps> = ({ player, opponent, elapsedSeconds = 0 }) => {
  const basicMax = player.character.abilities.basic.cooldown;
  const specialMax = player.character.abilities.special.cooldown;
  const specialReady = player.cooldowns.special <= 0;
  return (
    <div className="w-full max-w-6xl mb-4 px-1">
      <div className="flex justify-between items-stretch gap-3 mb-3">
        <FighterCard fighter={player} align="left" you />
        <div className="hidden sm:flex flex-col items-center justify-center bg-black/55 backdrop-blur-sm rounded-xl px-4 border-2 border-orange-500/70 min-w-[7.5rem]">
          <Swords className="w-5 h-5 text-orange-400 mb-0.5" />
          <div className="text-lg font-black text-orange-300 tabular-nums leading-none">{formatTime(elapsedSeconds)}</div>
          <div className="text-[10px] uppercase tracking-wider text-orange-200/70 mt-1">First to K.O.</div>
        </div>
        <FighterCard fighter={opponent} align="right" you={false} />
      </div>

      <div className="flex justify-center">
        <div className="bg-black/55 backdrop-blur-sm rounded-xl px-4 py-2.5 border border-orange-500/30 flex items-end gap-4">
          <AbilitySlot
            label="Basic" name={player.character.abilities.basic.name} keyLabel="J"
            cooldown={player.cooldowns.basic} maxCooldown={basicMax} accent="#fb923c"
            icon={<Zap className="w-6 h-6" />}
          />
          <AbilitySlot
            label={specialReady ? 'SPECIAL!' : 'Special'} name={player.character.abilities.special.name} keyLabel="K"
            cooldown={player.cooldowns.special} maxCooldown={specialMax} accent="#c084fc"
            icon={<Sparkles className="w-6 h-6" />}
          />
          <AbilitySlot
            label="Dash" name="Dash" keyLabel="L"
            cooldown={player.cooldowns.dash} maxCooldown={5000} accent="#38bdf8"
            icon={<Wind className="w-6 h-6" />}
          />
        </div>
      </div>
    </div>
  );
};

export default GameHUD;
