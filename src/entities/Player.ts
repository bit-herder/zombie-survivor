import {
  PLAYER_SIZE, PLAYER_SPEED, PLAYER_MAX_HEALTH, CANVAS_WIDTH, CANVAS_HEIGHT,
  PLAYER_DASH_COOLDOWN, PLAYER_DASH_DURATION, PLAYER_DASH_SPEED_MULT,
  WEAPON_TIERS,
} from '../constants';
import type { PlayerState, InputState, WeaponTier } from '../types';

export function createPlayer(): PlayerState {
  return {
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT / 2,
    size: PLAYER_SIZE,
    health: PLAYER_MAX_HEALTH,
    maxHealth: PLAYER_MAX_HEALTH,
    xp: 0,
    xpToNext: 50,
    level: 1,
    weaponTier: 0,
    dashCooldown: 0,
    dashTimer: 0,
    invincibleTimer: 0,
    alive: true,
  };
}

export function updatePlayer(player: PlayerState, input: InputState, dt: number): void {
  if (!player.alive) return;

  // Dash
  if (player.dashCooldown > 0) player.dashCooldown -= dt;
  if (player.dashTimer > 0) player.dashTimer -= dt;
  if (player.invincibleTimer > 0) player.invincibleTimer -= dt;

  if (input.dash && player.dashCooldown <= 0 && player.dashTimer <= 0) {
    player.dashTimer = PLAYER_DASH_DURATION;
    player.dashCooldown = PLAYER_DASH_COOLDOWN;
    player.invincibleTimer = PLAYER_DASH_DURATION;
  }

  const speed = player.dashTimer > 0 ? PLAYER_SPEED * PLAYER_DASH_SPEED_MULT : PLAYER_SPEED;
  const norm = speed * (dt / 16);

  let dx = 0, dy = 0;
  if (input.left) dx -= 1;
  if (input.right) dx += 1;
  if (input.up) dy -= 1;
  if (input.down) dy += 1;

  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    player.x += (dx / len) * norm;
    player.y += (dy / len) * norm;
  }

  player.x = Math.max(0, Math.min(CANVAS_WIDTH - player.size, player.x));
  player.y = Math.max(0, Math.min(CANVAS_HEIGHT - player.size, player.y));
}

export function getWeaponTier(player: PlayerState): WeaponTier {
  return WEAPON_TIERS[Math.min(player.weaponTier, WEAPON_TIERS.length - 1)]!;
}

export function addXp(player: PlayerState, amount: number): boolean {
  player.xp += amount;
  if (player.xp >= player.xpToNext) {
    player.xp -= player.xpToNext;
    player.xpToNext = Math.floor(player.xpToNext * 1.4);
    player.level++;
    player.maxHealth += 10;
    player.health = Math.min(player.health + 20, player.maxHealth);
    return true;
  }
  return false;
}

export function healPlayer(player: PlayerState, amount: number): void {
  player.health = Math.min(player.health + amount, player.maxHealth);
}
