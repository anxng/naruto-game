/**
 * Pooled canvas particle system + signature-jutsu VFX dispatcher.
 * Hard-capped arrays; spawn-time short-lived objects only (events, not the
 * 60fps loop). Effects are keyed by character id + basic/special so every
 * fighter's techniques read distinctly while the pool stays bounded.
 */

export type ParticleKind =
  | 'spark' | 'ember' | 'dust' | 'ring' | 'slash' | 'projectile' | 'leaf' | 'glow' | 'shard'
  | 'puff' | 'lightning' | 'flame' | 'crow' | 'kunai' | 'fireball' | 'sand' | 'snake'
  | 'shadow' | 'windblade' | 'vortex' | 'meteor' | 'pillar' | 'tiger' | 'lion' | 'toad'
  | 'eyerering' | 'streak' | 'rasengan';

export interface Particle {
  kind: ParticleKind;
  x: number; y: number; vx: number; vy: number;
  life: number; maxLife: number;
  size: number; color: string;
  rot: number; vr: number;
  range: number;
  dir: 1 | -1;
  gravity: number;
  drag: number;
  seed: number;
}

export interface Floater {
  x: number; y: number; vy: number;
  life: number; maxLife: number;
  text: string; color: string; size: number;
}

export interface Ghost {
  x: number; y: number; facing: 1 | -1;
  life: number; maxLife: number;
  primary: string; accent: string;
}

const MAX_PARTICLES = 340;
const MAX_FLOATERS = 24;
const MAX_GHOSTS = 20;
export const FX_WIDTH = 1200;
export const FX_HEIGHT = 600;

export class ParticleSystem {
  particles: Particle[] = [];
  floaters: Floater[] = [];
  ghosts: Ghost[] = [];
  flash: { color: string; life: number; maxLife: number } | null = null;

  private push(p: Omit<Particle, 'seed'> & { seed?: number }) {
    if (this.particles.length >= MAX_PARTICLES) this.particles.shift();
    this.particles.push({ ...p, seed: p.seed ?? Math.random() * 100 });
  }

  burst(x: number, y: number, color: string, count: number, speed: number, kind: ParticleKind = 'spark', size = 3) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.35 + Math.random() * 0.85);
      this.push({
        kind, x, y,
        vx: Math.cos(a) * s, vy: Math.sin(a) * s - speed * 0.25,
        life: 0, maxLife: 320 + Math.random() * 420,
        size: size * (0.6 + Math.random() * 0.9), color,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.02,
        range: 0, dir: 1, gravity: kind === 'spark' || kind === 'shard' ? 0.0012 : 0.0002, drag: 0.998,
      });
    }
  }

  dust(x: number, y: number, dir: 1 | -1, count = 2) {
    for (let i = 0; i < count; i++) {
      this.push({
        kind: 'dust', x: x + (Math.random() - 0.5) * 14, y: y - Math.random() * 4,
        vx: -dir * (0.02 + Math.random() * 0.08), vy: -(0.01 + Math.random() * 0.05),
        life: 0, maxLife: 380 + Math.random() * 320,
        size: 4 + Math.random() * 6, color: '#d6c7a8',
        rot: 0, vr: 0, range: 0, dir, gravity: -0.00005, drag: 0.99,
      });
    }
  }

  ring(x: number, y: number, color: string, maxR = 90, life = 380) {
    this.push({
      kind: 'ring', x, y, vx: 0, vy: 0, life: 0, maxLife: life,
      size: maxR, color, rot: 0, vr: 0, range: 0, dir: 1, gravity: 0, drag: 1,
    });
  }

  slash(x: number, y: number, dir: 1 | -1, range: number, color: string, big = false) {
    this.push({
      kind: 'slash', x, y, vx: dir * 0.35, vy: 0, life: 0,
      maxLife: big ? 300 : 200, size: big ? 16 : 10, color,
      rot: dir === 1 ? -0.5 : Math.PI + 0.5, vr: dir * 0.012,
      range, dir, gravity: 0, drag: 1,
    });
  }

  projectile(x: number, y: number, dir: 1 | -1, range: number, color: string, big = false) {
    this.push({
      kind: 'projectile', x, y, vx: dir * (big ? 0.85 : 0.65), vy: 0, life: 0,
      maxLife: (range / (big ? 0.85 : 0.65)) * 1.05,
      size: big ? 13 : 8, color, rot: 0, vr: 0.03, range, dir, gravity: 0, drag: 1,
    });
  }

  ember(x: number, y: number) {
    this.push({
      kind: Math.random() < 0.25 ? 'leaf' : 'ember',
      x, y: y + Math.random() * 20,
      vx: (Math.random() - 0.3) * 0.05, vy: -(0.015 + Math.random() * 0.04),
      life: 0, maxLife: 2400 + Math.random() * 2200,
      size: 1.5 + Math.random() * 2.5, color: Math.random() < 0.25 ? '#84cc16' : '#fb923c',
      rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.01,
      range: 0, dir: 1, gravity: 0, drag: 1,
    });
  }

  floater(x: number, y: number, text: string, color: string, size = 22) {
    if (this.floaters.length >= MAX_FLOATERS) this.floaters.shift();
    this.floaters.push({ x, y, vy: -0.055, life: 0, maxLife: 950, text, color, size });
  }

  ghost(x: number, y: number, facing: 1 | -1, primary: string, accent: string) {
    if (this.ghosts.length >= MAX_GHOSTS) this.ghosts.shift();
    this.ghosts.push({ x, y, facing, life: 0, maxLife: 260, primary, accent });
  }

  flashScreen(color: string, life = 300) {
    this.flash = { color, life: 0, maxLife: life };
  }

  // ---- Signature spawn helpers (used by the dispatcher) ----

  puffBurst(x: number, y: number, color: string, count = 10, spread = 30) {
    for (let i = 0; i < count; i++) {
      this.push({
        kind: 'puff', x: x + (Math.random() - 0.5) * spread, y: y + (Math.random() - 0.5) * spread * 0.7,
        vx: (Math.random() - 0.5) * 0.04, vy: -(0.01 + Math.random() * 0.03),
        life: 0, maxLife: 420 + Math.random() * 260,
        size: 9 + Math.random() * 12, color, rot: 0, vr: 0, range: 0, dir: 1, gravity: 0, drag: 0.99,
      });
    }
  }

  lightningFan(x: number, y: number, dir: 1 | -1, range: number, color: string, count = 4, len = 46) {
    for (let i = 0; i < count; i++) {
      this.push({
        kind: 'lightning', x, y: y + (Math.random() - 0.5) * 14,
        vx: dir * 0.02, vy: 0, life: 0, maxLife: 150 + Math.random() * 120,
        size: len * (0.7 + Math.random() * 0.5), color,
        rot: (Math.random() - 0.5) * 0.5, vr: 0, range, dir, gravity: 0, drag: 1,
      });
    }
  }

  flameBurst(x: number, y: number, color: string, count = 14, spread = 54) {
    for (let i = 0; i < count; i++) {
      this.push({
        kind: 'flame', x: x + (Math.random() - 0.5) * spread, y: y - Math.random() * 18,
        vx: (Math.random() - 0.5) * 0.05, vy: -(0.05 + Math.random() * 0.09),
        life: 0, maxLife: 480 + Math.random() * 420,
        size: 10 + Math.random() * 14, color,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.01, range: 0, dir: 1, gravity: -0.0002, drag: 0.995,
      });
    }
  }

  crowFlock(dir: 1 | -1, count = 9) {
    for (let i = 0; i < count; i++) {
      this.push({
        kind: 'crow',
        x: dir === 1 ? -30 - Math.random() * 140 : FX_WIDTH + 30 + Math.random() * 140,
        y: 90 + Math.random() * 330,
        vx: dir * (0.16 + Math.random() * 0.2), vy: (Math.random() - 0.5) * 0.03,
        life: 0, maxLife: 2600 + Math.random() * 900,
        size: 7 + Math.random() * 7, color: '#0a0a0a',
        rot: Math.random() * Math.PI, vr: 0.02, range: 0, dir, gravity: 0, drag: 1,
      });
    }
  }

  streaks(x: number, y: number, dir: 1 | -1, color: string, count = 6) {
    for (let i = 0; i < count; i++) {
      this.push({
        kind: 'streak', x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 84 - 30,
        vx: -dir * (0.5 + Math.random() * 0.5), vy: 0, life: 0,
        maxLife: 160 + Math.random() * 140, size: 14 + Math.random() * 22, color,
        rot: 0, vr: 0, range: 0, dir, gravity: 0, drag: 1,
      });
    }
  }

  vortex(x: number, y: number, color: string, radius = 80, count = 16) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const r = radius * (0.6 + Math.random() * 0.5);
      this.push({
        kind: 'vortex', x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.6,
        vx: -Math.cos(a) * 0.22 - Math.sin(a) * 0.3, vy: -Math.sin(a) * 0.13 + Math.cos(a) * 0.18,
        life: 0, maxLife: 380 + Math.random() * 160, size: 10 + Math.random() * 12, color,
        rot: a, vr: 0.03, range: radius, dir: 1, gravity: 0, drag: 0.995,
      });
    }
  }

  specialParticle(kind: ParticleKind, x: number, y: number, vx: number, vy: number, maxLife: number, size: number, color: string, dir: 1 | -1, vr = 0, range = 0) {
    this.push({ kind, x, y, vx, vy, life: 0, maxLife, size, color, rot: 0, vr, range, dir, gravity: 0, drag: 1 });
  }

  update(dtMs: number) {
    const dt = Math.min(dtMs, 50);
    if (this.flash) {
      this.flash.life += dt;
      if (this.flash.life >= this.flash.maxLife) this.flash = null;
    }
    const ps = this.particles;
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      p.life += dt;
      if (p.life >= p.maxLife) { ps.splice(i, 1); continue; }
      p.vy += p.gravity * dt;
      p.vx *= p.drag; p.vy *= p.drag;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.rot += p.vr * dt;
      const trailing = p.kind === 'projectile' || p.kind === 'kunai' || p.kind === 'fireball' || p.kind === 'sand' || p.kind === 'meteor';
      if (trailing && Math.random() < 0.6) {
        this.push({
          kind: 'glow', x: p.x, y: p.y, vx: (Math.random() - 0.5) * 0.02, vy: (Math.random() - 0.5) * 0.02,
          life: 0, maxLife: 260, size: p.size * 0.45, color: p.color, rot: 0, vr: 0, range: 0, dir: p.dir, gravity: 0, drag: 1,
        });
      }
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.life += dt; f.y += f.vy * dt;
      if (f.life >= f.maxLife) this.floaters.splice(i, 1);
    }
    for (let i = this.ghosts.length - 1; i >= 0; i--) {
      const g = this.ghosts[i];
      g.life += dt;
      if (g.life >= g.maxLife) this.ghosts.splice(i, 1);
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    if (this.flash) {
      const t = 1 - this.flash.life / this.flash.maxLife;
      ctx.globalAlpha = 0.30 * Math.min(1, t * 2.5);
      ctx.fillStyle = this.flash.color;
      ctx.fillRect(0, 0, FX_WIDTH, FX_HEIGHT);
    }
    ctx.restore();

    for (const g of this.ghosts) {
      const t = 1 - g.life / g.maxLife;
      ctx.save();
      ctx.globalAlpha = t * 0.45;
      ctx.translate(g.x, g.y);
      ctx.scale(g.facing, 1);
      ctx.fillStyle = g.primary;
      roundRect(ctx, -13, -78, 26, 44, 8); ctx.fill();
      ctx.fillStyle = g.accent;
      ctx.beginPath(); ctx.arc(0, -88, 13, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    ctx.save();
    for (const p of this.particles) drawParticle(ctx, p);
    ctx.restore();

    ctx.save();
    ctx.textAlign = 'center';
    for (const f of this.floaters) {
      const t = 1 - f.life / f.maxLife;
      const scale = f.life < 140 ? 0.7 + (f.life / 140) * 0.45 : 1.15 - ((f.life - 140) / f.maxLife) * 0.15;
      ctx.globalAlpha = Math.min(1, t * 2.2);
      ctx.font = `800 ${Math.round(f.size * scale)}px 'Segoe UI', system-ui, sans-serif`;
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,0.65)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.restore();
  }
}

/** Deterministic 0..1 hash for jitter that doesn't allocate or reseed per frame. */
function hash(n: number): number {
  const v = Math.sin(n * 12.9898) * 43758.5453;
  return v - Math.floor(v);
}

function drawParticle(ctx: CanvasRenderingContext2D, p: Particle) {
  const t = 1 - p.life / p.maxLife;
  ctx.save();
  switch (p.kind) {
    case 'ring': {
      // Ground-level shockwaves clip at the horizon instead of spilling into the tiles
      if (p.y >= 488) { ctx.beginPath(); ctx.rect(0, 0, FX_WIDTH, p.y + 5); ctx.clip(); }
      ctx.globalAlpha = t * 0.8;
      ctx.strokeStyle = p.color; ctx.lineWidth = 4 * t + 1;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size * (1 - t * 0.55) + 6, (p.size * (1 - t * 0.55) + 6) * 0.30, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'slash': {
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.globalAlpha = t;
      ctx.strokeStyle = p.color; ctx.lineWidth = p.size * t + 1.5; ctx.lineCap = 'round';
      ctx.shadowColor = p.color; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(p.dir * p.range * 0.4, 0, p.range * 0.55, -0.9, 0.9); ctx.stroke();
      ctx.globalAlpha = t * 0.5; ctx.lineWidth = (p.size * t + 1.5) * 2.2;
      ctx.beginPath(); ctx.arc(p.dir * p.range * 0.4, 0, p.range * 0.55, -0.7, 0.7); ctx.stroke();
      break;
    }
    case 'puff': {
      ctx.globalAlpha = 0.75 * t;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.55 + (1 - t) * 1.15), 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'lightning': {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(1, t * 1.8);
      ctx.strokeStyle = p.color; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.shadowColor = p.color; ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      const steps = 5;
      for (let i = 1; i <= steps; i++) {
        const along = (i / steps) * p.size;
        const jitter = (hash(p.seed + i * 7 + Math.floor(p.life / 45)) - 0.5) * 26;
        ctx.lineTo(p.x + p.dir * along, p.y + jitter * (i / steps) + Math.sin(p.rot) * along * 0.4);
      }
      ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.1;
      ctx.stroke();
      break;
    }
    case 'flame': {
      const flicker = 0.85 + Math.sin(p.life * 0.06 + p.seed) * 0.2;
      ctx.globalAlpha = 0.55 * t;
      ctx.fillStyle = p.color; // outer glow (Amaterasu: dark purple)
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 1.25 * flicker, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.95 * t;
      ctx.fillStyle = '#050505'; // black flames
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * flicker, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e1033';
      ctx.beginPath(); ctx.arc(p.x - p.size * 0.22, p.y - p.size * 0.3, p.size * 0.42 * flicker, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'crow': {
      ctx.translate(p.x, p.y); ctx.rotate(p.dir === 1 ? 0.12 : Math.PI - 0.12);
      ctx.globalAlpha = Math.min(0.95, t * 3);
      ctx.fillStyle = p.color;
      const flap = Math.sin(p.life * 0.03 + p.seed) * p.size * 0.7;
      ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.quadraticCurveTo(p.size * 0.9, -p.size * 0.9 - flap, p.size * 2, -flap);
      ctx.quadraticCurveTo(p.size * 0.9, p.size * 0.25, 0, p.size * 0.3); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.quadraticCurveTo(-p.size * 0.9, -p.size * 0.9 - flap, -p.size * 2, -flap);
      ctx.quadraticCurveTo(-p.size * 0.9, p.size * 0.25, 0, p.size * 0.3); ctx.closePath(); ctx.fill();
      break;
    }
    case 'kunai': {
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.globalAlpha = Math.min(1, t * 2);
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.moveTo(p.size, 0); ctx.lineTo(-p.size * 0.4, -p.size * 0.42); ctx.lineTo(-p.size * 0.4, p.size * 0.42); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-p.size * 0.95, 0, p.size * 0.45, 0, Math.PI * 2); ctx.stroke();
      break;
    }
    case 'fireball': {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(1, t * 1.6);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 1.15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.42, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'sand': {
      ctx.globalAlpha = Math.min(1, t * 1.8);
      ctx.fillStyle = p.color;
      for (let i = 0; i < 4; i++) {
        const ox = (hash(p.seed + i * 3) - 0.5) * p.size * 1.3;
        const oy = (hash(p.seed + i * 5 + 9) - 0.5) * p.size * 1.1;
        ctx.beginPath(); ctx.arc(p.x + ox, p.y + oy, p.size * (0.55 - i * 0.07), 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'snake': {
      const segs = 6;
      for (let s = segs; s >= 0; s--) {
        const bx = p.x - p.dir * s * p.size * 0.95;
        const by = p.y + Math.sin(p.life * 0.02 + p.seed + s * 0.9) * 4;
        ctx.globalAlpha = (1 - s / (segs + 2)) * Math.min(1, t * 1.6);
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(bx, by, p.size * (1 - s * 0.11), 0, Math.PI * 2); ctx.fill();
      }
      // forked tongue
      ctx.globalAlpha = Math.min(1, t * 1.6);
      ctx.strokeStyle = '#f87171'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p.x + p.dir * p.size, p.y);
      ctx.lineTo(p.x + p.dir * p.size * 1.9, p.y - 3);
      ctx.moveTo(p.x + p.dir * p.size, p.y);
      ctx.lineTo(p.x + p.dir * p.size * 1.9, p.y + 3);
      ctx.stroke();
      break;
    }
    case 'shadow': {
      const len = p.range * Math.min(1, p.life / 320);
      ctx.globalAlpha = 0.85 * Math.min(1, t * 1.8);
      ctx.strokeStyle = p.color; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x - p.dir * len, p.y);
      const spikes = 7;
      for (let i = 1; i <= spikes; i++) {
        const sx = p.x - p.dir * len + (i / spikes) * len * p.dir;
        const sy = p.y - (i % 2 === 0 ? 7 : 1) * (0.5 + hash(p.seed + i) * 0.5);
        ctx.lineTo(sx, sy);
      }
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      break;
    }
    case 'windblade': {
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.globalAlpha = t;
      ctx.strokeStyle = p.color; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.arc(0, 0, p.size * (0.6 + i * 0.32), i * 2.1, i * 2.1 + 1.5); ctx.stroke();
      }
      break;
    }
    case 'vortex': {
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.globalAlpha = 0.9 * t;
      ctx.strokeStyle = p.color; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, p.size * 0.6, 0, 2.1); ctx.stroke();
      break;
    }
    case 'meteor': {
      ctx.globalAlpha = Math.min(1, t * 2);
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7c2d12';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fdba74';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'pillar': {
      const grow = Math.sin(Math.PI * Math.min(1, (p.life / p.maxLife) * 1.12));
      const hgt = p.size * 2.6 * Math.max(0.12, grow);
      ctx.globalAlpha = 0.9 * Math.min(1, t * 2);
      ctx.fillStyle = p.color;
      for (let s = 0; s < 5; s++) {
        const segH = hgt / 5;
        const off = Math.sin(p.seed + s * 2.1) * 4 * (s / 5);
        ctx.beginPath(); ctx.arc(p.x + off, p.y - segH * (s + 0.5), 11 - s * 1.1, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'tiger': {
      const s = p.size * (0.65 + (1 - t) * 0.75);
      ctx.translate(p.x, p.y); ctx.scale(p.dir, 1);
      ctx.globalAlpha = Math.min(1, t * 1.8);
      ctx.fillStyle = '#ea580c';
      ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#431407';
      for (const [tx, ty] of [[-8, -s * 0.55], [2, -s * 0.72], [12, -s * 0.5]] as Array<[number, number]>) {
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + 4, ty + s * 0.34); ctx.lineTo(tx - 4, ty + s * 0.34); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#ffedd5';
      ctx.beginPath(); ctx.ellipse(s * 0.32, s * 0.42, s * 0.5, s * 0.34, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(s * 0.18, s * 0.55); ctx.lineTo(s * 0.3, s * 0.85); ctx.lineTo(s * 0.42, s * 0.55); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(s * 0.5, s * 0.55); ctx.lineTo(s * 0.62, s * 0.85); ctx.lineTo(s * 0.74, s * 0.55); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.arc(s * 0.45, -s * 0.12, s * 0.13, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'lion': {
      ctx.translate(p.x, p.y); ctx.scale(p.dir, 1);
      ctx.globalAlpha = Math.min(1, t * 1.8);
      ctx.fillStyle = p.color;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * p.size * 1.15, Math.sin(a) * p.size * 1.15);
        ctx.lineTo(Math.cos(a + 0.35) * p.size * 1.5, Math.sin(a + 0.35) * p.size * 1.5);
        ctx.lineTo(Math.cos(a + 0.7) * p.size * 1.15, Math.sin(a + 0.7) * p.size * 1.15);
        ctx.closePath(); ctx.fill();
      }
      ctx.beginPath(); ctx.arc(0, 0, p.size * 1.05, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#dbeafe';
      ctx.beginPath(); ctx.ellipse(p.size * 0.3, p.size * 0.25, p.size * 0.55, p.size * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath(); ctx.arc(p.size * 0.45, -p.size * 0.15, p.size * 0.13, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'toad': {
      const squash = p.life / p.maxLife > 0.72 ? 0.74 : 1;
      ctx.translate(p.x, p.y); ctx.scale(p.dir, 1); ctx.scale(1, squash);
      ctx.globalAlpha = Math.min(1, t * 1.8);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.ellipse(0, -p.size * 0.8, p.size * 1.35, p.size * 0.95, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath(); ctx.ellipse(p.size * 0.3, -p.size * 0.55, p.size * 0.75, p.size * 0.5, 0, 0, Math.PI * 2); ctx.fill();
      for (const ex of [-p.size * 0.55, p.size * 0.55]) {
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(ex, -p.size * 1.65, p.size * 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(ex, -p.size * 1.68, p.size * 0.17, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#111827';
        ctx.beginPath(); ctx.arc(ex, -p.size * 1.68, p.size * 0.08, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'eyerering': {
      const r = p.size * (0.35 + (1 - t) * 0.9);
      ctx.globalAlpha = Math.min(1, t * 2);
      ctx.strokeStyle = p.color; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.38, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.18, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'rasengan': {
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = Math.min(1, t * 2);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath(); ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const a0 = p.rot + (i * Math.PI * 2) / 3;
        ctx.beginPath(); ctx.arc(0, 0, p.size * 1.25, a0, a0 + 1.7); ctx.stroke();
      }
      break;
    }
    case 'streak': {
      ctx.globalAlpha = t * 0.8;
      ctx.strokeStyle = p.color; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.dir * p.size * 2.2, p.y);
      ctx.stroke();
      break;
    }
    case 'projectile': {
      ctx.globalAlpha = Math.min(1, t * 2);
      ctx.shadowColor = p.color; ctx.shadowBlur = 18;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'leaf': {
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.globalAlpha = Math.min(0.85, t * 1.6);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.ellipse(0, 0, p.size * 1.8, p.size * 0.8, 0, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'dust': {
      ctx.globalAlpha = t * 0.26;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.6 - t * 0.6), 0, Math.PI * 2); ctx.fill();
      break;
    }
    default: { // spark, ember, glow, shard
      ctx.globalAlpha = p.kind === 'ember' ? Math.min(0.9, t * 1.8) : t;
      ctx.fillStyle = p.color;
      if (p.kind === 'spark' || p.kind === 'shard') {
        ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillRect(-p.size * 1.6, -p.size * 0.32, p.size * 3.2, p.size * 0.64);
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (p.kind === 'glow' ? t : 1), 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Signature jutsu dispatcher — one readable entry per character + ability.
// ---------------------------------------------------------------------------

export interface AbilityFXOptions {
  characterId: string;
  special: boolean;
  /** Attacker hand/front position */
  x: number; y: number;
  dir: 1 | -1;
  range: number;
  accent: string;
  primary: string;
  /** Defender position (for targeted effects) */
  targetX?: number; targetY?: number;
  groundY: number;
}

export function spawnAbilityFX(sys: ParticleSystem, o: AbilityFXOptions) {
  const { characterId: id, special, x, y, dir, range, accent, primary, groundY } = o;
  const tx = o.targetX ?? x + dir * range * 0.7;
  const ty = o.targetY ?? y;

  switch (id) {
    case 'naruto': {
      if (!special) {
        sys.specialParticle('rasengan', x + dir * 18, y, dir * 0.1, 0, 320, 13, '#22d3ee', dir, 0.045);
        sys.burst(x + dir * 18, y, '#a5f3fc', 6, 0.1, 'spark', 2.2);
      } else {
        sys.puffBurst(x - dir * 10, y - 10, '#f8fafc', 12, 46);
        sys.puffBurst(x + dir * 34, y - 16, '#f8fafc', 8, 36);
        for (let i = 1; i <= 3; i++) sys.ghost(x + dir * i * 26, groundY, dir, primary, accent);
        sys.slash(x, y, dir, range * 0.7, accent, true);
        sys.burst(x + dir * 30, y, accent, 12, 0.16, 'spark', 2.8);
      }
      break;
    }
    case 'sasuke': {
      if (!special) {
        sys.lightningFan(x + dir * 16, y, dir, range, '#7dd3fc', 5, 68);
        sys.burst(x + dir * 20, y, '#e0f2fe', 6, 0.12, 'spark', 2.4);
      } else {
        sys.flameBurst(tx, ty + 6, '#7c3aed', 16, 64);
        sys.ring(tx, groundY - 4, '#7c3aed', 70, 420);
      }
      break;
    }
    case 'itachi': {
      if (!special) {
        sys.specialParticle('kunai', x + dir * 16, y, dir * 0.85, 0, (range / 0.85) * 1.05, 10, '#fca5a5', dir, 0.028);
      } else {
        sys.flashScreen('#991b1b', 340);
        sys.crowFlock(dir, 10);
        sys.ring(x, groundY - 6, '#ef4444', 90, 420);
      }
      break;
    }
    case 'shisui': {
      if (!special) {
        for (let i = 1; i <= 3; i++) sys.ghost(x + dir * i * 30, groundY, dir, '#134e4a', accent);
        sys.slash(x, y, dir, range * 0.65, accent);
        sys.burst(x + dir * 24, y, '#5eead4', 9, 0.14, 'leaf', 2.6);
        sys.streaks(x, y - 20, dir, accent, 4);
      } else {
        sys.flashScreen('#7f1d1d', 340);
        sys.crowFlock(dir, 10);
        sys.lightningFan(x + dir * 16, y, dir, range, '#2dd4bf', 3, 44);
      }
      break;
    }
    case 'kakashi': {
      if (!special) {
        sys.lightningFan(x + dir * 18, y, dir, range, '#38bdf8', 5, 58);
        sys.burst(x + dir * 26, groundY - 4, '#bae6fd', 8, 0.14, 'spark', 2.4);
      } else {
        sys.vortex(tx, ty, '#7dd3fc', Math.min(110, range), 18);
        sys.ring(tx, groundY - 6, '#7dd3fc', 70, 400);
      }
      break;
    }
    case 'obito': {
      if (!special) {
        sys.specialParticle('fireball', x + dir * 20, y, dir * 0.62, 0, (range / 0.62) * 1.05, 15, '#f97316', dir, 0.01);
      } else {
        sys.vortex(tx, ty, '#fb923c', Math.min(110, range), 18);
        sys.puffBurst(tx, ty, '#431407', 6, 40);
      }
      break;
    }
    case 'sakura': {
      if (!special) {
        sys.ring(x + dir * 22, y, '#f9a8d4', 42, 300);
        sys.burst(x + dir * 22, y, '#fbcfe8', 8, 0.14, 'spark', 2.8);
      } else {
        sys.ring(x + dir * 30, groundY - 6, '#f472b6', 120, 520);
        sys.ring(x + dir * 30, groundY - 6, '#fbcfe8', 70, 420);
        sys.burst(x + dir * 30, groundY - 10, '#a8a29e', 16, 0.24, 'shard', 3.6);
        sys.dust(x + dir * 30, groundY, dir, 8);
      }
      break;
    }
    case 'guy': {
      if (!special) {
        sys.slash(x, y - 6, dir, range * 0.6, '#4ade80');
        sys.slash(x, y + 14, dir, range * 0.5, '#22c55e');
        sys.burst(x + dir * 20, y, '#86efac', 7, 0.14, 'spark', 2.6);
      } else {
        sys.ring(x, groundY - 6, '#ef4444', 100, 560);
        sys.flameBurst(x, y - 10, '#dc2626', 10, 44);
        sys.specialParticle('tiger', x + dir * 34, y, dir * 0.5, 0, 720, 34, '#ea580c', dir, 0, range);
      }
      break;
    }
    case 'hinata': {
      if (!special) {
        sys.ring(x + dir * 20, y, '#93c5fd', 30, 280);
        sys.ring(x + dir * 34, y, '#bfdbfe', 20, 240);
        sys.burst(x + dir * 22, y, '#bfdbfe', 6, 0.1, 'spark', 2.2);
      } else {
        sys.specialParticle('lion', x + dir * 26, y - 12, dir * 0.42, 0, 560, 17, '#60a5fa', dir, 0, range);
        sys.specialParticle('lion', x + dir * 26, y + 16, dir * 0.42, 0, 560, 17, '#3b82f6', dir, 0, range);
      }
      break;
    }
    case 'gaara': {
      if (!special) {
        sys.specialParticle('sand', x + dir * 18, y, dir * 0.7, 0, (range / 0.7) * 1.05, 12, '#d97706', dir, 0.02);
      } else {
        for (let i = -1; i <= 1; i++) {
          sys.specialParticle('pillar', tx + i * 34, groundY, 0, 0, 760, 34, i === 0 ? '#b45309' : '#d97706', dir, 0, range);
        }
        sys.dust(tx, groundY, dir, 8);
        sys.burst(tx, groundY - 30, '#f59e0b', 12, 0.16, 'sand', 3);
      }
      break;
    }
    case 'madara': {
      if (!special) {
        sys.slash(x, y, dir, range * 0.85, '#60a5fa', true);
        sys.slash(x, y, dir, range * 0.6, '#93c5fd');
        sys.burst(x + dir * 24, y, '#bfdbfe', 8, 0.14, 'spark', 2.6);
      } else {
        sys.ring(tx, groundY - 4, '#f97316', Math.min(120, range), 650);
        sys.specialParticle('meteor', tx - dir * 60, -70, dir * (60 / 620), (groundY + 70) / 620, 640, 26, '#f97316', dir, 0.01, range);
        sys.burst(tx, groundY - 8, '#fdba74', 10, 0.12, 'spark', 2.6);
      }
      break;
    }
    case 'jiraiya': {
      if (!special) {
        sys.specialParticle('fireball', x + dir * 20, y, dir * 0.55, 0, (range / 0.55) * 1.05, 14, '#fb923c', dir, 0.01);
        sys.burst(x + dir * 18, y, '#fdba74', 8, 0.12, 'ember', 3);
      } else {
        sys.ring(tx, groundY - 4, '#b91c1c', 110, 520);
        sys.specialParticle('toad', tx, groundY - 250, 0, 250 / 380, 560, 52, '#991b1b', dir, 0, range);
        sys.dust(tx, groundY, dir, 9);
      }
      break;
    }
    case 'shikamaru': {
      if (!special) {
        sys.specialParticle('shadow', x, groundY - 2, dir * 0.7, 0, (range / 0.7) * 1.02, 9, '#09090b', dir, 0, range);
      } else {
        for (let i = 0; i < 3; i++) {
          sys.specialParticle('shadow', x, groundY - 2 - i * 5, dir * 0.66, 0, (range / 0.66) * 1.02, 9, '#09090b', dir, 0, range);
        }
        for (let i = 0; i < 6; i++) {
          const sx = tx + (i - 2.5) * 16;
          sys.specialParticle('pillar', sx, groundY, 0, 0, 520, 16, '#18181b', dir, 0, range);
        }
      }
      break;
    }
    case 'orochimaru': {
      if (!special) {
        sys.specialParticle('snake', x + dir * 20, y, dir * 0.55, 0, (range / 0.55) * 1.02, 9, '#a78bfa', dir, 0, range);
      } else {
        for (let i = -2; i <= 2; i++) {
          sys.specialParticle('snake', x + dir * 20, y + i * 16, dir * 0.52, i * 0.012, (range / 0.52) * 1.02, 10, i % 2 === 0 ? '#a78bfa' : '#c4b5fd', dir, 0, range);
        }
        sys.burst(tx, ty, '#ddd6fe', 10, 0.14, 'spark', 2.6);
      }
      break;
    }
    case 'danzo': {
      if (!special) {
        for (let i = 0; i < 3; i++) {
          sys.specialParticle('windblade', x + dir * (20 + i * 16), y + (i - 1) * 10, dir * 0.7, 0, (range / 0.7) * 0.9, 16, '#e0f2fe', dir, 0.05, range);
        }
      } else {
        sys.specialParticle('eyerering', x + dir * 30, y, dir * 0.08, 0, 520, 30, '#f59e0b', dir, 0, range);
        sys.flashScreen('#f59e0b', 180);
        sys.ring(x + dir * 30, y, '#fde68a', 80, 420);
      }
      break;
    }
    case 'hashirama': {
      if (!special) {
        // Wood branch erupting forward
        sys.specialParticle('pillar', x + dir * 26, groundY - 14, dir * 0.2, 0, 340, 22, '#854d0e', dir, 0, range);
        sys.burst(x + dir * 26, y, '#65a30d', 8, 0.14, 'leaf', 2.8);
      } else {
        // Deep Forest Emergence: roots/trunks bursting across the front field
        for (let i = 0; i < 5; i++) {
          sys.specialParticle('pillar', x + dir * (24 + i * 22), groundY, 0, 0, 720, 30 + (i % 2) * 10, i % 2 ? '#65a30d' : '#854d0e', dir, 0, range);
        }
        sys.ring(x + dir * 40, groundY - 6, '#4ade80', 110, 520);
        sys.dust(x + dir * 40, groundY, dir, 8);
      }
      break;
    }
    case 'tsunade': {
      if (!special) {
        sys.ring(x + dir * 22, y, '#c084fc', 44, 300);
        sys.burst(x + dir * 22, y, '#e9d5ff', 8, 0.14, 'spark', 2.8);
      } else {
        // Heavenly Foot of Pain: ground-shattering crater shockwave
        sys.ring(x + dir * 28, groundY - 6, '#c084fc', 130, 560);
        sys.ring(x + dir * 28, groundY - 6, '#fbbf24', 80, 440);
        sys.burst(x + dir * 28, groundY - 10, '#a8a29e', 16, 0.26, 'shard', 3.6);
        sys.dust(x + dir * 28, groundY, dir, 9);
      }
      break;
    }
    case 'hiruzen': {
      if (!special) {
        sys.specialParticle('fireball', x + dir * 20, y, dir * 0.62, 0, (range / 0.62) * 1.05, 14, '#f97316', dir, 0.01);
      } else {
        // Enma: golden summon smoke + adamantine staff slam shockwave
        sys.puffBurst(tx, ty - 10, '#fef3c7', 10, 44);
        sys.ring(tx, groundY - 6, '#fbbf24', 100, 500);
        sys.streaks(tx, groundY - 60, dir, '#fbbf24', 5);
        sys.burst(tx, groundY - 12, '#fbbf24', 12, 0.2, 'spark', 3);
      }
      break;
    }
    default: {
      sys.slash(x, y, dir, range * 0.62, accent, special);
      if (range > 90 || special) sys.projectile(x, y, dir, range, accent, special);
      sys.burst(x, y, accent, special ? 16 : 7, 0.16, 'spark', 2.8);
    }
  }
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
