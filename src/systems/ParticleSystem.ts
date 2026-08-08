import { PARTICLE_MAX_COUNT, PARTICLE_LIFE_MS, CANVAS_WIDTH, CANVAS_HEIGHT } from '../constants';
import type { Particle } from '../types';

export class ParticleSystem {
  particles: Particle[] = [];

  emit(x: number, y: number, count: number, color: string, speed: number = 2, sizeRange: [number, number] = [2, 6]): void {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= PARTICLE_MAX_COUNT) {
        this.particles.shift();
      }
      const angle = Math.random() * Math.PI * 2;
      const vel = speed * (0.5 + Math.random());
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * vel,
        vy: Math.sin(angle) * vel,
        life: PARTICLE_LIFE_MS * (0.5 + Math.random()),
        maxLife: PARTICLE_LIFE_MS,
        size: sizeRange[0] + Math.random() * (sizeRange[1] - sizeRange[0]),
        color,
        decay: 0.95 + Math.random() * 0.04,
      });
    }
  }

  emitExplosion(x: number, y: number, color: string): void {
    this.emit(x, y, 12, color, 3.5, [2, 5]);
  }

  emitZombieDeath(x: number, y: number): void {
    this.emit(x, y, 15, '#e74c3c', 3, [2, 7]);
    this.emit(x, y, 5, '#ff6b6b', 4, [1, 4]);
  }

  emitPlayerHit(x: number, y: number): void {
    this.emit(x, y, 8, '#ff4444', 2, [2, 5]);
  }

  update(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]!;
      p.x += p.vx * (dt / 16);
      p.y += p.vy * (dt / 16);
      p.vx *= p.decay;
      p.vy *= p.decay;
      p.life -= dt;
      if (p.life <= 0 || p.x < -50 || p.x > CANVAS_WIDTH + 50 || p.y < -50 || p.y > CANVAS_HEIGHT + 50) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
