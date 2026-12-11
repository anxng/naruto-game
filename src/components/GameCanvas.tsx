import React, { useCallback, useEffect, useRef, useState } from 'react';
import { HelpCircle, Home, RotateCcw, Trophy, X } from 'lucide-react';
import { CharacterTheme, GameInputData, GameState, Player } from '../types/game';
import { getCharacter } from '../data/characters';
import { ParticleSystem, roundRect } from './effects';
import GameHUD from './GameHUD';

const W = 1200;
const H = 600;
const GROUND_Y = 500;

interface GameCanvasProps {
  gameState: GameState;
  playerId: string;
  onGameInput: (action: string, data: GameInputData) => void;
  onExit?: () => void;
  onRematch?: () => void;
  rematchLabel?: string;
}

const DEFAULT_THEME: CharacterTheme = {
  primary: '#f97316', secondary: '#1e3a8a', accent: '#facc15', hair: '#fbbf24',
  hairStyle: 'spiky', skin: '#f1c27d', eyes: '#111827', accessory: 'none',
};

function themeOf(player: Player): CharacterTheme {
  return player.character.theme ?? getCharacter(player.character.id)?.theme ?? DEFAULT_THEME;
}

/** Sunset Hidden-Leaf arena, pre-rendered once at 2x and blitted per frame. */
function makeBackground(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = W * 2; c.height = H * 2;
  const x = c.getContext('2d')!;
  x.scale(2, 2);

  const sky = x.createLinearGradient(0, 0, 0, 460);
  sky.addColorStop(0, '#0f172a'); sky.addColorStop(0.45, '#581c2d');
  sky.addColorStop(0.78, '#b45309'); sky.addColorStop(1, '#f59e0b');
  x.fillStyle = sky; x.fillRect(0, 0, W, 470);

  // Sun low over the village
  const sun = x.createRadialGradient(880, 330, 8, 880, 330, 150);
  sun.addColorStop(0, 'rgba(253,230,138,0.95)'); sun.addColorStop(0.25, 'rgba(245,158,11,0.55)'); sun.addColorStop(1, 'rgba(245,158,11,0)');
  x.fillStyle = sun; x.fillRect(700, 150, 360, 360);
  x.fillStyle = '#fde68a';
  x.beginPath(); x.arc(880, 330, 38, 0, Math.PI * 2); x.fill();

  // Far mountains
  x.fillStyle = '#3b2f4a';
  x.beginPath(); x.moveTo(0, 430);
  const peaks: Array<[number, number]> = [[120, 300], [260, 380], [420, 280], [580, 390], [740, 320], [980, 380], [1100, 310], [1200, 370]];
  for (const [px, py] of peaks) x.lineTo(px, py);
  x.lineTo(W, 470); x.lineTo(0, 470); x.closePath(); x.fill();

  // Hokage rock: cliff band with four carved faces (stylised silhouettes)
  x.fillStyle = '#57534e';
  x.beginPath();
  x.moveTo(60, 470); x.lineTo(90, 210); x.lineTo(430, 185); x.lineTo(470, 470); x.closePath(); x.fill();
  x.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 4; i++) {
    const fx = 140 + i * 82;
    x.beginPath(); x.arc(fx, 300, 27, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.ellipse(fx, 352, 34, 22, 0, Math.PI, 0); x.fill();
  }

  // Village rooftops + torii silhouette
  x.fillStyle = '#1c1917';
  for (let i = 0; i < 9; i++) {
    const bx = i * 140 - 20, bh = 430 + ((i * 37) % 26);
    x.fillRect(bx, bh, 120, 470 - bh);
    x.beginPath(); x.moveTo(bx - 8, bh); x.lineTo(bx + 60, bh - 26); x.lineTo(bx + 128, bh); x.closePath(); x.fill();
  }
  x.fillRect(880, 318, 170, 14); // torii top beam
  x.fillRect(898, 332, 12, 138); x.fillRect(1020, 332, 12, 138);
  x.fillRect(890, 366, 150, 10);

  // Trees framing the arena
  x.fillStyle = '#14532d';
  for (const tx of [36, 1120]) {
    x.beginPath(); x.arc(tx, 330, 78, 0, Math.PI * 2); x.arc(tx + 50, 380, 56, 0, Math.PI * 2); x.arc(tx - 46, 392, 50, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#451a03'; x.fillRect(tx - 10, 390, 20, 110); x.fillStyle = '#14532d';
  }

  // Ground: stone tiles with a warm sunlit edge
  const ground = x.createLinearGradient(0, GROUND_Y, 0, H);
  ground.addColorStop(0, '#57534e'); ground.addColorStop(0.25, '#44403c'); ground.addColorStop(1, '#1c1917');
  x.fillStyle = ground; x.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  x.fillStyle = '#d97706'; x.fillRect(0, GROUND_Y, W, 3);
  x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    const gy = GROUND_Y + 14 + row * 30;
    x.beginPath(); x.moveTo(0, gy); x.lineTo(W, gy); x.stroke();
    const off = row % 2 ? 60 : 0;
    for (let vx = off; vx < W; vx += 120) { x.beginPath(); x.moveTo(vx, gy); x.lineTo(vx - 18, gy + 30); x.stroke(); }
  }
  x.fillStyle = 'rgba(255,255,255,0.06)';
  for (let i = 0; i < 26; i++) { x.beginPath(); x.ellipse((i * 173) % W, GROUND_Y + 12 + ((i * 41) % 78), 22, 4, 0, 0, Math.PI * 2); x.fill(); }
  return c;
}

interface Pose { x: number; y: number; runPhase: number; jumpAt: number; }

function drawFighter(ctx: CanvasRenderingContext2D, p: Player, theme: CharacterTheme, pose: Pose, now: number, isMe: boolean) {
  const dir = p.facing === 'right' ? 1 : -1;
  const feetX = pose.x;
  const lift = p.state === 'jumping' ? Math.sin(Math.min(1, (now - pose.jumpAt) / 500) * Math.PI) * -44 : 0;
  const feetY = pose.y + lift;
  const bob = p.state === 'running' ? Math.abs(Math.sin(pose.runPhase)) * -2.5 : Math.sin(now * 0.004 + pose.x) * 1.6;
  const dead = p.state === 'dead';

  // Shadow stays on the ground and shrinks while airborne
  const airT = Math.min(1, Math.abs(lift) / 44);
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${0.38 - airT * 0.18})`;
  ctx.beginPath(); ctx.ellipse(feetX, GROUND_Y + 6, 34 - airT * 12, 8 - airT * 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Aura when the special is ready
  if (!dead && p.cooldowns.special <= 0) {
    const pulse = 0.5 + Math.sin(now * 0.006 + pose.x) * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.16 + pulse * 0.14;
    ctx.strokeStyle = theme.accent; ctx.lineWidth = 2.5;
    ctx.shadowColor = theme.accent; ctx.shadowBlur = 12 + pulse * 8;
    ctx.beginPath(); ctx.ellipse(feetX, feetY - 66, 46 + pulse * 5, 78 + pulse * 6, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(feetX, feetY + bob);
  ctx.scale(dir, 1);
  ctx.scale(1.28, 1.28);
  if (dead) { ctx.rotate(-1.15); ctx.globalAlpha = 0.85; ctx.translate(0, -8); }
  else if (p.state === 'hurt') ctx.rotate(-0.13);
  else if (p.state === 'attacking') ctx.rotate(0.09);
  const hurtFlash = p.state === 'hurt';

  const legSwing = p.state === 'running' ? Math.sin(pose.runPhase) * 9 : 0;
  // Back leg + shoe
  ctx.fillStyle = theme.secondary;
  roundRect(ctx, -11 + legSwing * 0.7, -36, 10, 34, 4); ctx.fill();
  ctx.fillStyle = '#111827';
  roundRect(ctx, -12 + legSwing, -5, 15, 6, 3); ctx.fill();
  // Front leg + shoe
  ctx.fillStyle = theme.secondary;
  roundRect(ctx, 2 - legSwing * 0.7, -36, 10, 34, 4); ctx.fill();
  ctx.fillStyle = '#111827';
  roundRect(ctx, 1 - legSwing, -5, 15, 6, 3); ctx.fill();

  // Back accessory: katana scabbard / gourd / fan
  if (theme.accessory === 'katana') {
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-14, -46); ctx.lineTo(-30, -88); ctx.stroke();
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-14, -46); ctx.lineTo(-28, -82); ctx.stroke();
  } else if (theme.accessory === 'gourd') {
    ctx.fillStyle = '#92400e';
    ctx.beginPath(); ctx.ellipse(-21, -62, 11, 19, 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#451a03'; ctx.fillRect(-25, -84, 9, 7);
  } else if (theme.accessory === 'fan') {
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-10, -52); ctx.lineTo(-26, -82); ctx.stroke();
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath(); ctx.arc(-27, -84, 12, Math.PI * 0.9, Math.PI * 2.05); ctx.closePath(); ctx.fill();
  }

  // Long hair behind the torso
  if (theme.hairStyle === 'long') {
    ctx.fillStyle = theme.hair;
    roundRect(ctx, -15, -114, 30, 58, 12); ctx.fill();
  }

  // Torso / jacket
  ctx.fillStyle = hurtFlash ? '#f87171' : theme.primary;
  roundRect(ctx, -17, -86, 34, 50, 9); ctx.fill();
  ctx.fillStyle = theme.secondary;
  roundRect(ctx, -17, -44, 34, 9, 4); ctx.fill(); // belt / sash
  ctx.fillStyle = theme.accent;
  ctx.fillRect(-3, -86, 6, 34); // zip / trim line
  ctx.globalAlpha *= 1;

  // Back arm
  ctx.fillStyle = theme.primary;
  ctx.save(); ctx.translate(-13, -78); ctx.rotate(p.state === 'running' ? Math.sin(pose.runPhase) * 0.5 : 0.25);
  roundRect(ctx, -4, 0, 9, 30, 4); ctx.fill(); ctx.restore();

  // Front arm / weapon hand
  const attacking = p.state === 'attacking';
  ctx.save();
  ctx.translate(13, -76);
  if (attacking) {
    ctx.rotate(0.15);
    ctx.fillStyle = theme.primary;
    roundRect(ctx, 0, -5, 30, 10, 5); ctx.fill();
    ctx.fillStyle = theme.skin;
    ctx.beginPath(); ctx.arc(34, 0, 6, 0, Math.PI * 2); ctx.fill();
    if (theme.accessory === 'katana') {
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.shadowColor = theme.accent; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.moveTo(36, 0); ctx.lineTo(62, -14); ctx.stroke();
    } else if (theme.accessory === 'fan') {
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath(); ctx.arc(52, -6, 16, -0.4, Math.PI * 0.75); ctx.closePath(); ctx.fill();
    } else {
      // Charged hand: rasengan / chidori style glow
      ctx.shadowColor = theme.accent; ctx.shadowBlur = 16;
      ctx.fillStyle = theme.accent;
      ctx.beginPath(); ctx.arc(40, 0, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(40, 0, 4, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.rotate(p.state === 'running' ? -Math.sin(pose.runPhase) * 0.5 : -0.3);
    ctx.fillStyle = theme.primary;
    roundRect(ctx, -4, 0, 9, 28, 4); ctx.fill();
  }
  ctx.restore();

  // Head
  if (theme.accessory === 'mask') {
    ctx.fillStyle = '#f97316';
    ctx.beginPath(); ctx.arc(2, -97, 15.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 2.4;
    for (const [r, ox] of [[10, 1], [6.5, 2.5], [3, 4]] as Array<[number, number]>) {
      ctx.beginPath(); ctx.arc(2 + ox, -97, r, Math.PI * 0.25, Math.PI * 1.7); ctx.stroke();
    }
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(9, -99, 2.4, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = theme.skin;
    ctx.beginPath(); ctx.arc(2, -97, 15, 0, Math.PI * 2); ctx.fill();
    if (theme.faceMask) {
      ctx.fillStyle = theme.secondary;
      roundRect(ctx, -11, -94, 26, 13, 5); ctx.fill();
    }
    // Eye (front side)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(8, -98, 3.6, 4.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = theme.eyes;
    ctx.beginPath(); ctx.arc(9.2, -98, 2.1, 0, Math.PI * 2); ctx.fill();
    if (theme.eyes === '#dc2626') { ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(9.2, -98, 0.9, 0, Math.PI * 2); ctx.fill(); }
  }

  // Hair styles
  ctx.fillStyle = theme.hair;
  if (theme.hairStyle === 'spiky') {
    for (const [hx, hy, hr] of [[-12, -106, -0.5], [-5, -114, -0.2], [3, -116, 0.15], [11, -112, 0.45], [15, -104, 0.8]] as Array<[number, number, number]>) {
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(hr);
      ctx.beginPath(); ctx.moveTo(-5, 4); ctx.lineTo(0, -13); ctx.lineTo(5, 4); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  } else if (theme.hairStyle === 'tall') {
    for (const [hx, hy, hr] of [[-10, -108, -0.35], [-2, -118, 0], [7, -116, 0.3], [14, -108, 0.6]] as Array<[number, number, number]>) {
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(hr);
      ctx.beginPath(); ctx.moveTo(-6, 5); ctx.lineTo(1, -19); ctx.lineTo(7, 5); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  } else if (theme.hairStyle === 'short') {
    ctx.beginPath(); ctx.arc(2, -100, 15.5, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill();
  } else if (theme.hairStyle === 'long') {
    ctx.beginPath(); ctx.arc(2, -99, 15.5, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill();
    ctx.fillRect(-13, -104, 5, 22); ctx.fillRect(13, -104, 5, 22);
  }

  // Forehead protector
  if (theme.accessory !== 'mask') {
    ctx.fillStyle = '#cbd5e1';
    roundRect(ctx, -12, -109, 27, 7, 3); ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.arc(1, -105.5, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.beginPath(); ctx.moveTo(-12, -104); ctx.lineTo(-19, -98); ctx.lineTo(-11, -97); ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // Name + mini HP bar (unflipped)
  if (!dead) {
    const pct = Math.max(0, p.health / p.maxHealth);
    ctx.save();
    ctx.font = `700 13px 'Segoe UI', system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    const label = `${p.character.avatar} ${p.character.name}${isMe ? ' (You)' : ''}`;
    ctx.strokeText(label, feetX, feetY - 184);
    ctx.fillStyle = '#ffffff'; ctx.fillText(label, feetX, feetY - 184);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    roundRect(ctx, feetX - 34, feetY - 178, 68, 6, 3); ctx.fill();
    ctx.fillStyle = pct > 0.5 ? '#4ade80' : pct > 0.25 ? '#facc15' : '#f87171';
    if (pct > 0) { roundRect(ctx, feetX - 34, feetY - 178, 68 * pct, 6, 3); ctx.fill(); }
    ctx.restore();
  }
}

interface Snap { health: number; basic: number; special: number; dash: number; x: number; state: string; }

const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, playerId, onGameInput, onExit, onRematch, rematchLabel }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [keys, setKeys] = useState<Set<string>>(new Set());
  const [showHelp, setShowHelp] = useState(false);
  const stateRef = useRef(gameState);
  const fxRef = useRef<ParticleSystem | null>(null);
  if (!fxRef.current) fxRef.current = new ParticleSystem();
  const bgRef = useRef<HTMLCanvasElement | null>(null);
  const snapsRef = useRef<Map<string, Snap>>(new Map());
  const posesRef = useRef<Map<string, Pose>>(new Map());
  const shakeRef = useRef(0);
  const startedAtRef = useRef<number | null>(null);
  const cloudsRef = useRef<Array<{ x: number; y: number; s: number; v: number }>>([
    { x: 140, y: 74, s: 1, v: 0.008 }, { x: 520, y: 120, s: 0.7, v: 0.012 },
    { x: 900, y: 58, s: 1.25, v: 0.006 }, { x: 330, y: 170, s: 0.55, v: 0.016 },
  ]);
  const ambienceRef = useRef(0);

  const player = gameState.players[playerId];
  const opponent = Object.values(gameState.players).find((p) => p.id !== playerId);

  if (startedAtRef.current === null && gameState.timestamp) startedAtRef.current = gameState.timestamp;
  const elapsed = startedAtRef.current ? Math.max(0, Math.floor((gameState.timestamp - startedAtRef.current) / 1000)) : 0;

  // ---- FX event detection from state diffs (works for online 30TPS and local) ----
  useEffect(() => {
    stateRef.current = gameState;
    const fx = fxRef.current!;
    const players = Object.values(gameState.players);
    for (const p of players) {
      const prev = snapsRef.current.get(p.id);
      const theme = themeOf(p);
      const dir = (p.facing === 'right' ? 1 : -1) as 1 | -1;
      const frontX = p.position.x + dir * 44;
      const chestY = p.position.y - 72;
      if (prev) {
        // Teleport-scale jump on X = dash: leave ghost trail
        if (Math.abs(p.position.x - prev.x) > 55) {
          for (let i = 1; i <= 3; i++) fx.ghost(prev.x + (p.position.x - prev.x) * (i / 4), p.position.y, dir, theme.primary, theme.accent);
          fx.dust(p.position.x, p.position.y, dir, 5);
        }
        // Attack started (cooldown jumped up)
        if (p.cooldowns.basic > prev.basic + 100) {
          const a = p.character.abilities.basic;
          fx.slash(frontX, chestY, dir, a.range * 0.62, theme.accent);
          if (a.range > 90) fx.projectile(frontX, chestY, dir, a.range, theme.accent);
          fx.burst(frontX, chestY, theme.accent, 7, 0.14, 'spark', 2.6);
        }
        if (p.cooldowns.special > prev.special + 100) {
          const a = p.character.abilities.special;
          fx.ring(p.position.x, p.position.y - 8, theme.accent, a.range * 0.8, 460);
          fx.projectile(frontX, chestY, dir, a.range, theme.accent, true);
          fx.slash(frontX, chestY, dir, a.range * 0.7, theme.accent, true);
          fx.burst(frontX, chestY, theme.accent, 18, 0.22, 'spark', 3.4);
          fx.floater(p.position.x, p.position.y - 208, a.name + '!', theme.accent, 24);
          shakeRef.current = Math.min(16, shakeRef.current + 8);
        }
        // Damage taken
        if (p.health < prev.health) {
          const dmg = prev.health - p.health;
          const attacker = players.find((o) => o.id !== p.id);
          const color = attacker ? themeOf(attacker).accent : '#fca5a5';
          fx.burst(p.position.x, chestY, '#fecaca', Math.min(16, 4 + dmg), 0.2, 'spark', 3);
          fx.burst(p.position.x, chestY, color, 6, 0.16, 'shard', 2.6);
          fx.floater(p.position.x, p.position.y - 202, `-${dmg}`, dmg >= 25 ? '#fde047' : '#fecaca', 20 + Math.min(14, dmg * 0.4));
          shakeRef.current = Math.min(14, shakeRef.current + (dmg >= 25 ? 7 : 2.5));
        }
        if (p.state === 'dead' && prev.state !== 'dead') {
          fx.ring(p.position.x, p.position.y - 10, theme.accent, 150, 700);
          fx.burst(p.position.x, p.position.y - 60, theme.accent, 34, 0.3, 'spark', 4);
          shakeRef.current = 16;
        }
        if (p.state === 'jumping' && prev.state !== 'jumping') {
          const pose = posesRef.current.get(p.id);
          if (pose) pose.jumpAt = performance.now();
          fx.dust(p.position.x, p.position.y, dir, 3);
        }
      }
      snapsRef.current.set(p.id, { health: p.health, basic: p.cooldowns.basic, special: p.cooldowns.special, dash: p.cooldowns.dash, x: p.position.x, state: p.state });
      if (!posesRef.current.has(p.id)) {
        posesRef.current.set(p.id, { x: p.position.x, y: p.position.y, runPhase: 0, jumpAt: 0 });
      }
    }
  }, [gameState]);

  // ---- Input ----
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    if (key === ' ' || key.startsWith('arrow')) e.preventDefault();
    setKeys((prev) => { const n = new Set(prev); n.add(key); return n; });
    if (e.repeat) return;
    switch (key) {
      case 'j': onGameInput('attack', { type: 'basic' }); break;
      case 'k': onGameInput('attack', { type: 'special' }); break;
      case 'l': onGameInput('dash', {}); break;
      case 'w': case ' ': onGameInput('jump', {}); break;
      case 'h': case '?': setShowHelp((v) => !v); break;
    }
  }, [onGameInput]);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    setKeys((prev) => { const n = new Set(prev); n.delete(key); return n; });
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => { window.removeEventListener('keydown', handleKeyDown); window.removeEventListener('keyup', handleKeyUp); };
  }, [handleKeyDown, handleKeyUp]);

  useEffect(() => {
    const interval = setInterval(() => {
      let direction = 0;
      if (keys.has('a') || keys.has('arrowleft')) direction -= 1;
      if (keys.has('d') || keys.has('arrowright')) direction += 1;
      if (direction !== 0) onGameInput('move', { direction });
    }, 16);
    return () => clearInterval(interval);
  }, [keys, onGameInput]);

  // ---- Render loop: one stable rAF, reads latest state/poses from refs ----
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!bgRef.current) bgRef.current = makeBackground();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const fx = fxRef.current!;
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(50, now - last); last = now;
      const st = stateRef.current;
      fx.update(dt);

      // Smoothed display positions (hides 30TPS stepping over the network)
      const k = 1 - Math.exp(-dt * 0.022);
      for (const p of Object.values(st.players)) {
        let pose = posesRef.current.get(p.id);
        if (!pose) { pose = { x: p.position.x, y: p.position.y, runPhase: 0, jumpAt: 0 }; posesRef.current.set(p.id, pose); }
        const dx = p.position.x - pose.x;
        if (Math.abs(dx) > 220) pose.x = p.position.x;
        else pose.x += dx * k;
        pose.y += (p.position.y - pose.y) * k;
        if (p.state === 'running') pose.runPhase += dt * 0.018;
      }

      // Ambient embers/leaves + run dust
      ambienceRef.current += dt;
      if (ambienceRef.current > 380) { ambienceRef.current = 0; fx.ember(Math.random() * W, GROUND_Y - 6); }
      for (const p of Object.values(st.players)) {
        if (p.state === 'running' && Math.random() < 0.16) {
          fx.dust(p.position.x, p.position.y, (p.facing === 'right' ? 1 : -1) as 1 | -1, 1);
        }
      }
      for (const c of cloudsRef.current) { c.x += c.v * dt; if (c.x > W + 160) c.x = -160; }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      shakeRef.current *= Math.pow(0.0015, dt / 1000);
      if (shakeRef.current > 0.15) {
        ctx.translate((Math.random() - 0.5) * 2 * shakeRef.current, (Math.random() - 0.5) * 2 * shakeRef.current);
      }
      ctx.drawImage(bgRef.current!, 0, 0, W, H);

      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.13)';
      for (const c of cloudsRef.current) {
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, 52 * c.s, 13 * c.s, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x + 34 * c.s, c.y + 3, 36 * c.s, 10 * c.s, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      const pid = playerIdRef.current;
      for (const p of Object.values(st.players)) {
        const pose = posesRef.current.get(p.id);
        if (pose) drawFighter(ctx, p, themeOf(p), pose, now, p.id === pid);
      }
      fx.draw(ctx);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // playerIdRef keeps the loop stable; updates via effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playerIdRef = useRef(playerId);
  useEffect(() => { playerIdRef.current = playerId; }, [playerId]);

  if (!player || !opponent) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Loading game...</div>
      </div>
    );
  }

  const winner = gameState.winner ? gameState.players[gameState.winner] : undefined;

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
      <GameHUD player={player} opponent={opponent} elapsedSeconds={elapsed} />

      <div className="relative border-4 border-orange-500/80 rounded-xl overflow-hidden shadow-[0_0_45px_rgba(249,115,22,0.35)] w-full max-w-6xl">
        <canvas ref={canvasRef} width={W} height={H} className="block w-full h-auto" />

        <button
          onClick={() => setShowHelp((v) => !v)}
          className="absolute top-3 right-3 flex items-center gap-1.5 bg-black/60 hover:bg-black/85 text-orange-200 text-sm font-semibold px-3 py-1.5 rounded-full border border-orange-500/50 transition"
          title="How to play (H)"
        >
          <HelpCircle className="w-4 h-4" /> How to play
        </button>

        {showHelp && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-10">
            <div className="bg-stone-900 border-2 border-orange-500/70 rounded-2xl max-w-lg w-full p-6 text-orange-100 shadow-2xl max-h-full overflow-y-auto">
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-2xl font-bold text-orange-400">How to Play</h3>
                <button onClick={() => setShowHelp(false)} className="text-orange-300 hover:text-white" aria-label="Close help"><X className="w-6 h-6" /></button>
              </div>
              <p className="text-sm text-orange-200/90 mb-4">
                <b>Goal:</b> drain your opponent&apos;s HP to 0 before they drain yours. Attacks only land
                <b> in range and facing your target</b> — get close, face them, then strike.
              </p>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm mb-4">
                <div><kbd className="kbd">A</kbd>/<kbd className="kbd">D</kbd> or <kbd className="kbd">←</kbd>/<kbd className="kbd">→</kbd> Move</div>
                <div><kbd className="kbd">W</kbd> or <kbd className="kbd">Space</kbd> Jump</div>
                <div><kbd className="kbd">J</kbd> Basic — {player.character.abilities.basic.name} ({player.character.abilities.basic.damage} dmg)</div>
                <div><kbd className="kbd">K</kbd> Special — {player.character.abilities.special.name} ({player.character.abilities.special.damage} dmg)</div>
                <div><kbd className="kbd">L</kbd> Dash toward facing (5s cooldown)</div>
                <div><kbd className="kbd">H</kbd> Toggle this help</div>
              </div>
              <ul className="list-disc list-inside text-sm space-y-1.5 text-orange-200/90">
                <li>Basic attacks recover in ~1s — pressure with them; specials take 8–13s, so don't waste them out of range.</li>
                <li>Your <span className="text-yellow-300 font-semibold">glowing aura</span> means your special is ready.</li>
                <li>Dash (<kbd className="kbd">L</kbd>) closes gaps and escapes corners — it has a 5s cooldown.</li>
                <li>Opponent&apos;s special: <b>{opponent.character.abilities.special.name}</b> ({opponent.character.abilities.special.damage} dmg, {opponent.character.abilities.special.cooldown / 1000}s cooldown) — watch for their aura before stepping in.</li>
                <li>There is no block — movement, spacing and dashing are your defence.</li>
              </ul>
              <button onClick={() => setShowHelp(false)} className="mt-5 w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold py-2.5 rounded-full transition">
                Back to the fight
              </button>
            </div>
          </div>
        )}

        {gameState.ended && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-[2px] flex items-center justify-center z-10">
            <div className="text-center px-6">
              <Trophy className="w-16 h-16 mx-auto mb-3 text-yellow-400" />
              <h2 className={`text-5xl font-black mb-2 ${gameState.winner === playerId ? 'text-yellow-300' : 'text-red-400'}`}>
                {gameState.winner === playerId ? 'Victory!' : 'Defeat!'}
              </h2>
              <p className="text-xl text-orange-200 mb-1">
                {winner ? `${winner.character.name} wins the match` : ''}
              </p>
              <p className="text-orange-200/70 mb-6">
                {gameState.winner === playerId ? 'You have proven your worth as a shinobi!' : 'Train harder and come back stronger!'}
              </p>
              <div className="flex items-center justify-center gap-3 flex-wrap">
                {onRematch && (
                  <button onClick={onRematch} className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold px-6 py-3 rounded-full transition transform hover:scale-105">
                    <RotateCcw className="w-5 h-5" /> {rematchLabel ?? 'Play again'}
                  </button>
                )}
                {onExit && (
                  <button onClick={onExit} className="flex items-center gap-2 bg-stone-800 hover:bg-stone-700 text-orange-100 font-bold px-6 py-3 rounded-full border border-orange-500/50 transition">
                    <Home className="w-5 h-5" /> Back to menu
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 bg-black/50 border border-orange-500/25 rounded-lg px-4 py-2.5 text-sm text-orange-200 flex flex-wrap justify-center gap-x-4 gap-y-1">
        <span><kbd className="kbd">A</kbd>/<kbd className="kbd">D</kbd> Move</span>
        <span><kbd className="kbd">W</kbd> Jump</span>
        <span><kbd className="kbd">J</kbd> {player.character.abilities.basic.name}</span>
        <span><kbd className="kbd">K</kbd> {player.character.abilities.special.name}</span>
        <span><kbd className="kbd">L</kbd> Dash</span>
        <span><kbd className="kbd">H</kbd> Help</span>
      </div>
    </div>
  );
};

export default GameCanvas;
