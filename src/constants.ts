// Canvas
export const CANVAS_WIDTH = 1024;
export const CANVAS_HEIGHT = 768;

// Player
export const PLAYER_SIZE = 30;
export const PLAYER_SPEED = 3.5;
export const PLAYER_MAX_HEALTH = 100;
export const PLAYER_COLOR = '#4a9eff';
export const PLAYER_DASH_COOLDOWN = 2000;
export const PLAYER_DASH_DURATION = 150;
export const PLAYER_DASH_SPEED_MULT = 3;
export const PLAYER_DASH_COLOR = '#8ac4ff';

// Zombies
export const ZOMBIE_BASE_SIZE = 28;
export const ZOMBIE_BASE_SPEED = 1.0;
export const ZOMBIE_DAMAGE = 12;
export const ZOMBIE_COLOR = '#e74c3c';
export const ZOMBIE_ELITE_COLOR = '#9b59b6';
export const ZOMBIE_BOSS_COLOR = '#f39c12';
export const ZOMBIE_ELITE_SIZE_MULT = 1.4;
export const ZOMBIE_BOSS_SIZE_MULT = 2.0;
export const ZOMBIE_ELITE_SPEED_MULT = 0.7;
export const ZOMBIE_BOSS_SPEED_MULT = 0.5;
export const ZOMBIE_ELITE_HEALTH_MULT = 3;
export const ZOMBIE_BOSS_HEALTH_MULT = 8;
export const ZOMBIE_BOSS_SCORE_MULT = 5;

// Projectiles
export const PROJECTILE_RADIUS = 4;
export const PROJECTILE_BASE_SPEED = 7;
export const PROJECTILE_BASE_DAMAGE = 25;

// Spawning
export const BASE_SPAWN_INTERVAL = 1800;
export const MIN_SPAWN_INTERVAL = 400;
export const SPAWN_EDGE_PADDING = 20;
export const MAX_ZOMBIES_ON_SCREEN = 60;

// Wave system
export const ZOMBIES_PER_WAVE_BASE = 6;
export const ZOMBIES_PER_WAVE_SCALE = 2;
export const WAVE_PAUSE_MS = 4000;

// Weapons
export const WEAPON_TIERS = [
  { name: 'Pistol', fireRate: 250, damage: 25, spread: 0.05, projectiles: 1, speed: 7 },
  { name: 'Shotgun', fireRate: 500, damage: 15, spread: 0.35, projectiles: 5, speed: 8 },
  { name: 'SMG', fireRate: 100, damage: 12, spread: 0.15, projectiles: 1, speed: 9 },
  { name: 'Rifle', fireRate: 180, damage: 40, spread: 0.02, projectiles: 1, speed: 12 },
  { name: 'Chaos', fireRate: 80, damage: 18, spread: 0.4, projectiles: 3, speed: 10 },
] as const;

// Scoring
export const SCORE_PER_KILL = 10;
export const SCORE_PER_WAVE_BONUS = 50;

// Particles
export const PARTICLE_MAX_COUNT = 200;
export const PARTICLE_LIFE_MS = 500;

// Colors
export const COLORS = {
  bg: '#0a0a0f',
  bgGrid: '#151520',
  gridLine: '#1e1e2e',
  hud: '#ffffff',
  hudDim: '#888899',
  healthGreen: '#2ecc71',
  healthYellow: '#f1c40f',
  healthRed: '#e74c3c',
  overlay: 'rgba(0,0,0,0.85)',
  xpBar: '#9b59b6',
} as const;
