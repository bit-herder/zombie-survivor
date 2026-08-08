import { PROJECTILE_RADIUS, PROJECTILE_BASE_SPEED, PROJECTILE_BASE_DAMAGE, CANVAS_WIDTH, CANVAS_HEIGHT } from '../constants';
import type { ProjectileState, WeaponTier } from '../types';

export function createProjectile(
  x: number,
  y: number,
  targetX: number,
  targetY: number,
  weapon: WeaponTier,
): ProjectileState {
  const angle = Math.atan2(targetY - y, targetX - x) + (Math.random() - 0.5) * weapon.spread;

  const colors = ['#fff', '#ff0', '#0ff', '#f0f', '#0f0'];
  const color = colors[Math.floor(Math.random() * colors.length)]!;

  return {
    x,
    y,
    vx: Math.cos(angle) * weapon.speed,
    vy: Math.sin(angle) * weapon.speed,
    radius: PROJECTILE_RADIUS,
    damage: weapon.damage,
    life: 2000,
    color,
  };
}

export function updateProjectile(p: ProjectileState, dt: number): void {
  p.x += p.vx * (dt / 16);
  p.y += p.vy * (dt / 16);
  p.life -= dt;
}

export function isProjectileOffScreen(p: ProjectileState): boolean {
  return p.life <= 0 || p.x < -50 || p.x > CANVAS_WIDTH + 50 || p.y < -50 || p.y > CANVAS_HEIGHT + 50;
}
