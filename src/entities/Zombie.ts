import {
  ZOMBIE_BASE_SIZE, ZOMBIE_BASE_SPEED, ZOMBIE_DAMAGE,
  ZOMBIE_ELITE_COLOR, ZOMBIE_BOSS_COLOR, ZOMBIE_COLOR,
  ZOMBIE_ELITE_SIZE_MULT, ZOMBIE_BOSS_SIZE_MULT,
  ZOMBIE_ELITE_SPEED_MULT, ZOMBIE_BOSS_SPEED_MULT,
  ZOMBIE_ELITE_HEALTH_MULT, ZOMBIE_BOSS_HEALTH_MULT,
  ZOMBIE_BOSS_SCORE_MULT,
  CANVAS_WIDTH, CANVAS_HEIGHT, SPAWN_EDGE_PADDING,
} from '../constants';
import type { ZombieState } from '../types';

let nextId = 0;

export type ZombieType = 'normal' | 'elite' | 'boss';

function spawnPosition(): { x: number; y: number } {
  const side = Math.floor(Math.random() * 4);
  switch (side) {
    case 0: return { x: -SPAWN_EDGE_PADDING, y: Math.random() * CANVAS_HEIGHT };
    case 1: return { x: CANVAS_WIDTH + SPAWN_EDGE_PADDING, y: Math.random() * CANVAS_HEIGHT };
    case 2: return { x: Math.random() * CANVAS_WIDTH, y: -SPAWN_EDGE_PADDING };
    default: return { x: Math.random() * CANVAS_WIDTH, y: CANVAS_HEIGHT + SPAWN_EDGE_PADDING };
  }
}

export function createZombie(
  type: ZombieType = 'normal',
  difficultyMult: number = 1,
  wave: number = 1,
): ZombieState {
  const pos = spawnPosition();
  const speedMult = 1 + (wave - 1) * 0.04;
  const healthMult = 1 + (wave - 1) * 0.06;

  switch (type) {
    case 'elite':
      return {
        id: nextId++,
        x: pos.x, y: pos.y,
        size: ZOMBIE_BASE_SIZE * ZOMBIE_ELITE_SIZE_MULT,
        speed: ZOMBIE_BASE_SPEED * ZOMBIE_ELITE_SPEED_MULT * speedMult * difficultyMult,
        health: ZOMBIE_ELITE_HEALTH_MULT * healthMult,
        maxHealth: ZOMBIE_ELITE_HEALTH_MULT * healthMult,
        damage: ZOMBIE_DAMAGE * 1.5,
        score: 30,
        type: 'elite',
        tauntTimer: 0,
        tauntText: '',
        tauntAlpha: 0,
        hitFlash: 0,
      };
    case 'boss':
      return {
        id: nextId++,
        x: pos.x, y: pos.y,
        size: ZOMBIE_BASE_SIZE * ZOMBIE_BOSS_SIZE_MULT,
        speed: ZOMBIE_BASE_SPEED * ZOMBIE_BOSS_SPEED_MULT * speedMult * difficultyMult,
        health: ZOMBIE_BOSS_HEALTH_MULT * healthMult,
        maxHealth: ZOMBIE_BOSS_HEALTH_MULT * healthMult,
        damage: ZOMBIE_DAMAGE * 3,
        score: 50 * ZOMBIE_BOSS_SCORE_MULT,
        type: 'boss',
        tauntTimer: 0,
        tauntText: '',
        tauntAlpha: 0,
        hitFlash: 0,
      };
    default: {
      const eliteRoll = Math.random();
      if (eliteRoll < 0.08 + wave * 0.005 && wave >= 3) {
        return createZombie('elite', difficultyMult, wave);
      }
      return {
        id: nextId++,
        x: pos.x, y: pos.y,
        size: ZOMBIE_BASE_SIZE,
        speed: ZOMBIE_BASE_SPEED * speedMult * difficultyMult,
        health: 1 * healthMult,
        maxHealth: 1 * healthMult,
        damage: ZOMBIE_DAMAGE,
        score: 10,
        type: 'normal',
        tauntTimer: 0,
        tauntText: '',
        tauntAlpha: 0,
        hitFlash: 0,
      };
    }
  }
}

export function updateZombie(z: ZombieState, targetX: number, targetY: number, dt: number): void {
  const angle = Math.atan2(targetY - z.y, targetX - z.x);
  const speed = z.speed * (dt / 16);
  z.x += Math.cos(angle) * speed;
  z.y += Math.sin(angle) * speed;

  if (z.hitFlash > 0) z.hitFlash -= dt;

  // Taunt fade
  if (z.tauntAlpha > 0) {
    z.tauntAlpha -= dt / 3000;
    if (z.tauntAlpha < 0) z.tauntAlpha = 0;
  }
}

export function zombieColor(z: ZombieState): string {
  switch (z.type) {
    case 'elite': return ZOMBIE_ELITE_COLOR;
    case 'boss': return ZOMBIE_BOSS_COLOR;
    default: return ZOMBIE_COLOR;
  }
}

export function zombieDamage(z: ZombieState): number {
  return z.damage;
}
