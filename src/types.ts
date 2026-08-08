export interface Vec2 {
  x: number;
  y: number;
}

export interface PlayerState {
  x: number;
  y: number;
  size: number;
  health: number;
  maxHealth: number;
  xp: number;
  xpToNext: number;
  level: number;
  weaponTier: number;
  dashCooldown: number;
  dashTimer: number;
  invincibleTimer: number;
  alive: boolean;
}

export interface ZombieState {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
  health: number;
  maxHealth: number;
  damage: number;
  score: number;
  type: 'normal' | 'elite' | 'boss';
  tauntTimer: number;
  tauntText: string;
  tauntAlpha: number;
  hitFlash: number;
}

export interface ProjectileState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  life: number;
  color: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  decay: number;
}

export interface WeaponTier {
  name: string;
  fireRate: number;
  damage: number;
  spread: number;
  projectiles: number;
  speed: number;
}

export interface WaveState {
  current: number;
  zombiesRemaining: number;
  zombiesSpawned: number;
  zombiesInWave: number;
  active: boolean;
  paused: boolean;
  pauseTimer: number;
  nextSpawn: number;
}

export interface GameState {
  player: PlayerState;
  zombies: ZombieState[];
  projectiles: ProjectileState[];
  particles: Particle[];
  wave: WaveState;
  score: number;
  running: boolean;
  gameOver: boolean;
  elapsed: number;
}

export interface InputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  shoot: boolean;
  dash: boolean;
  mouseX: number;
  mouseY: number;
}

export type GameEvent =
  | { type: 'zombie_killed'; zombie: ZombieState }
  | { type: 'player_hit'; damage: number; health: number }
  | { type: 'wave_start'; wave: number }
  | { type: 'wave_complete'; wave: number }
  | { type: 'weapon_upgrade'; tier: number; name: string }
  | { type: 'level_up'; level: number }
  | { type: 'game_over'; score: number; wave: number }
  | { type: 'projectile_fired' };

export type GameEventCallback = (event: GameEvent) => void;
