/**
 * Pooled canvas particle system.
 * Hard-capped arrays + no per-frame allocation in the hot loop keep the
 * 60fps render cheap even during specials (Madara's meteor).
 */

export type ParticleKind = 'spark' | 'ember' | 'dust' | 'ring' | 'slash' | 'projectile' | 'leaf' | 'glow' | 'shard';

export interface Particle {
  kind: ParticleKind;
  x: number; y: number; vx: number; vy: number;
  life: number; maxLife: number;
  size: number; color: string;
  rot: number; vr: number;
  /** slash / projectile reach */
  range: number;
  dir: 1 | -1;
  gravity: number;
  drag: number;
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
const MAX_GHOSTS = 18;

export class ParticleSystem {
  particles: Particle[] = [];
  floaters: Floater[] = [];
  ghosts: Ghost[] = [];

  private push(p: Particle) {
    if (this.particles.length >= MAX_PARTICLES) this.particles.shift();
    this.particles.push(p);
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
        range: 0, dir: 1, gravity: kind === 'spark' ? 0.0012 : 0.0002, drag: 0.998,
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

  update(dtMs: number) {
    const dt = Math.min(dtMs, 50);
    const ps = this.particles;
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      p.life += dt;
      if (p.life >= p.maxLife) { ps.splice(i, 1); continue; }
      p.vy += p.gravity * dt;
      p.vx *= p.drag; p.vy *= p.drag;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.rot += p.vr * dt;
      if (p.kind === 'projectile' && Math.random() < 0.55) {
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
    // Ghost after-images (dash trails) — drawn under fighters.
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
    for (const p of this.particles) {
      const t = 1 - p.life / p.maxLife;
      switch (p.kind) {
        case 'ring': {
          ctx.save();
          ctx.globalAlpha = t * 0.8;
          ctx.strokeStyle = p.color; ctx.lineWidth = 4 * t + 1;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.size * (1 - t * 0.55) + 6, (p.size * (1 - t * 0.55) + 6) * 0.42, 0, 0, Math.PI * 2);
          ctx.stroke(); ctx.restore();
          break;
        }
        case 'slash': {
          ctx.save();
          ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.globalAlpha = t;
          ctx.strokeStyle = p.color; ctx.lineWidth = p.size * t + 1.5; ctx.lineCap = 'round';
          ctx.shadowColor = p.color; ctx.shadowBlur = 14;
          ctx.beginPath(); ctx.arc(p.dir * p.range * 0.4, 0, p.range * 0.55, -0.9, 0.9); ctx.stroke();
          ctx.globalAlpha = t * 0.5; ctx.lineWidth = (p.size * t + 1.5) * 2.2;
          ctx.beginPath(); ctx.arc(p.dir * p.range * 0.4, 0, p.range * 0.55, -0.7, 0.7); ctx.stroke();
          ctx.restore();
          break;
        }
        case 'projectile': {
          ctx.save();
          ctx.globalAlpha = Math.min(1, t * 2);
          ctx.shadowColor = p.color; ctx.shadowBlur = 18;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          break;
        }
        case 'leaf': {
          ctx.save();
          ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.globalAlpha = Math.min(0.85, t * 1.6);
          ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.ellipse(0, 0, p.size * 1.8, p.size * 0.8, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          break;
        }
        case 'dust': {
          ctx.save();
          ctx.globalAlpha = t * 0.26;
          ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.6 - t * 0.6), 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          break;
        }
        default: { // spark, ember, glow, shard
          ctx.save();
          ctx.globalAlpha = p.kind === 'ember' ? Math.min(0.9, t * 1.8) : t;
          ctx.fillStyle = p.color;
          if (p.kind === 'spark' || p.kind === 'shard') {
            ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(p.vy, p.vx));
            ctx.fillRect(-p.size * 1.6, -p.size * 0.32, p.size * 3.2, p.size * 0.64);
          } else {
            ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (p.kind === 'glow' ? t : 1), 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
      }
    }
    ctx.restore();

    // Damage numbers / ability names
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

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
