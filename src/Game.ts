import {
  CANVAS_WIDTH, CANVAS_HEIGHT, COLORS,
  PLAYER_COLOR, PLAYER_DASH_COLOR, PLAYER_DASH_COOLDOWN,
  PROJECTILE_BASE_DAMAGE, SCORE_PER_KILL, SCORE_PER_WAVE_BONUS,
  WEAPON_TIERS, ZOMBIE_COLOR, ZOMBIE_ELITE_COLOR, ZOMBIE_BOSS_COLOR,
} from './constants';
import type { GameState, GameEvent, GameEventCallback, ZombieState } from './types';
import { createPlayer, updatePlayer, getWeaponTier, addXp } from './entities/Player';
import { createZombie, updateZombie, zombieColor, zombieDamage } from './entities/Zombie';
import { createProjectile, updateProjectile, isProjectileOffScreen } from './entities/Projectile';
import { InputManager } from './systems/InputManager';
import { ParticleSystem } from './systems/ParticleSystem';
import { createWaveManager, updateWaveManager, getWaveDifficultyMult } from './systems/WaveManager';
import { WeaponManager } from './systems/WeaponManager';
import { UIManager } from './systems/UIManager';
import { AudioManager } from './systems/AudioManager';
import { TauntManager } from './ai/TauntManager';

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private state!: GameState;
  private input = new InputManager();
  private particles = new ParticleSystem();
  private weapon = new WeaponManager();
  private ui: UIManager;
  private audio = new AudioManager();
  private taunts = new TauntManager();
  private animFrameId = 0;
  private lastTimestamp = 0;
  private eventCallbacks: GameEventCallback[] = [];
  private tauntTimers = new Map<number, number>();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.ui = new UIManager(canvas);

    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    this.input.attach(canvas);
    this.setupKeyboardShortcuts();
  }

  private setupKeyboardShortcuts(): void {
    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      if (key === 'h') {
        e.preventDefault();
        this.ui.toggleHelp();
      }
      if (key === 'm') {
        this.audio.toggleMute();
      }
      if (key === 'enter' && this.state?.gameOver) {
        this.reset();
      }
    });
  }

  onEvent(cb: GameEventCallback): void {
    this.eventCallbacks.push(cb);
  }

  private emit(event: GameEvent): void {
    for (const cb of this.eventCallbacks) cb(event);
  }

  start(): void {
    this.state = this.createInitialState();
    this.lastTimestamp = performance.now();
    this.ui.renderHelp(this.ctx);
    this.loop(this.lastTimestamp);
  }

  private createInitialState(): GameState {
    return {
      player: createPlayer(),
      zombies: [],
      projectiles: [],
      particles: [],
      wave: createWaveManager(),
      score: 0,
      running: true,
      gameOver: false,
      elapsed: 0,
    };
  }

  reset(): void {
    this.state = this.createInitialState();
    this.weapon.setTier(0);
    this.tauntTimers.clear();
    this.lastTimestamp = performance.now();
    this.emit({ type: 'game_over', score: 0, wave: 0 }); // ignored
  }

  private loop = (timestamp: number): void => {
    const dt = Math.min(timestamp - this.lastTimestamp, 50); // cap delta to prevent spiral
    this.lastTimestamp = timestamp;
    this.state.elapsed += dt;

    if (!this.state.gameOver) {
      this.update(dt, timestamp);
    }

    this.render(timestamp);
    this.animFrameId = requestAnimationFrame(this.loop);
  };

  private update(dt: number, timestamp: number): void {
    const { player, wave } = this.state;

    // Input
    const inputState = this.input.getState();

    // Player movement
    updatePlayer(player, inputState, dt);

    // Shooting
    if (inputState.shoot || inputState.dash) {
      // dash consumes the space key, not shoot
    }
    if (this.input.consumeShoot() && this.weapon.canFire(timestamp)) {
      this.fireWeapon(timestamp);
    }

    // Update particles
    this.particles.update(dt);

    // Update projectiles
    for (let i = this.state.projectiles.length - 1; i >= 0; i--) {
      const p = this.state.projectiles[i]!;
      updateProjectile(p, dt);
      if (isProjectileOffScreen(p)) {
        this.state.projectiles.splice(i, 1);
      }
    }

    // Wave management
    const diffMult = getWaveDifficultyMult(wave.current || 1);
    const waveResult = updateWaveManager(wave, this.state.zombies.length, dt, timestamp);

    if (waveResult.waveJustStarted) {
      this.audio.playWaveStart();
      this.emit({ type: 'wave_start', wave: wave.current });
    }

    if (waveResult.waveJustCompleted) {
      const bonus = SCORE_PER_WAVE_BONUS * wave.current;
      this.state.score += bonus;
      this.emit({ type: 'wave_complete', wave: wave.current });
    }

    if (waveResult.shouldSpawn) {
      const type = (wave.current % 5 === 0) ? 'boss' : 'normal';
      this.state.zombies.push(createZombie(type, diffMult, wave.current));
    }

    // Update zombies
    for (let i = this.state.zombies.length - 1; i >= 0; i--) {
      const z = this.state.zombies[i]!;
      updateZombie(z, player.x + player.size / 2, player.y + player.size / 2, dt);

      // Zombie-player collision
      if (this.rectCircleCollide(player.x, player.y, player.size, player.size, z.x, z.y, z.size / 2)) {
        if (player.invincibleTimer <= 0) {
          const dmg = zombieDamage(z);
          player.health -= dmg;
          player.invincibleTimer = 300;
          this.particles.emitPlayerHit(player.x + player.size / 2, player.y + player.size / 2);
          this.audio.playPlayerHit();
          this.emit({ type: 'player_hit', damage: dmg, health: Math.max(0, player.health) });

          if (player.health <= 0) {
            player.alive = false;
            this.state.gameOver = true;
            this.ui.saveScore(this.state.score, this.state.wave.current);
            this.audio.playGameOver();
            this.emit({ type: 'game_over', score: this.state.score, wave: this.state.wave.current });
          }
        }
        this.state.zombies.splice(i, 1);
        continue;
      }

      // Zombie-projectile collision
      for (let j = this.state.projectiles.length - 1; j >= 0; j--) {
        const p = this.state.projectiles[j]!;
        if (this.rectCircleCollide(z.x, z.y, z.size, z.size, p.x, p.y, p.radius)) {
          z.health -= p.damage;
          z.hitFlash = 80;
          this.state.projectiles.splice(j, 1);

          if (z.health <= 0) {
            // Zombie killed
            this.state.zombies.splice(i, 1);
            this.state.score += z.score;
            this.particles.emitZombieDeath(z.x, z.y);
            this.audio.playZombieDeath();
            this.emit({ type: 'zombie_killed', zombie: z });

            // XP
            if (addXp(player, z.score)) {
              this.audio.playLevelUp();
              this.emit({ type: 'level_up', level: player.level });

              // Auto weapon upgrade every 3 levels
              if (player.level % 3 === 0 && player.weaponTier < WEAPON_TIERS.length - 1) {
                player.weaponTier++;
                this.weapon.setTier(player.weaponTier);
                this.emit({ type: 'weapon_upgrade', tier: player.weaponTier, name: WEAPON_TIERS[player.weaponTier]!.name });
              }
            }
          }
          break;
        }
      }

      // Periodic taunt
      if (z.type !== 'normal' && z.tauntAlpha <= 0) {
        const lastTaunt = this.tauntTimers.get(z.id) ?? 0;
        if (timestamp - lastTaunt > 5000) {
          this.tauntTimers.set(z.id, timestamp);
          this.triggerTaunt(z);
        }
      }
    }
  }

  private async triggerTaunt(z: ZombieState): Promise<void> {
    const text = await this.taunts.fetchTaunt(z, this.state.wave.current);
    z.tauntText = text;
    z.tauntAlpha = 1;
    z.tauntTimer = 3000;
  }

  private fireWeapon(timestamp: number): void {
    this.weapon.fire(timestamp);
    const weapon = this.weapon.currentWeapon;
    const cx = this.state.player.x + this.state.player.size / 2;
    const cy = this.state.player.y + this.state.player.size / 2;
    const tx = this.input.mouseX || cx + 1;
    const ty = this.input.mouseY || cy;

    for (let i = 0; i < weapon.projectiles; i++) {
      this.state.projectiles.push(createProjectile(cx, cy, tx, ty, weapon));
    }
    this.particles.emit(cx, cy, 2, '#ffaa00', 1, [1, 2]);
    this.audio.playShoot();
    this.emit({ type: 'projectile_fired' });
  }

  private render(timestamp: number): void {
    const { ctx } = this;
    const { player, wave } = this.state;

    // Background
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Grid
    ctx.strokeStyle = COLORS.gridLine;
    ctx.lineWidth = 1;
    for (let x = 0; x < CANVAS_WIDTH; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y < CANVAS_HEIGHT; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }

    // Particles (behind entities)
    this.particles.render(ctx);

    // Projectiles
    for (const p of this.state.projectiles) {
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Zombies
    for (const z of this.state.zombies) {
      const color = z.hitFlash > 0 ? '#fff' : zombieColor(z);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = z.type === 'boss' ? 20 : z.type === 'elite' ? 10 : 4;
      ctx.beginPath();
      ctx.arc(z.x, z.y, z.size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Health bar for elites/bosses
      if (z.type !== 'normal' && z.health < z.maxHealth) {
        const barW = z.size;
        const barH = 4;
        const barX = z.x - barW / 2;
        const barY = z.y - z.size / 2 - 8;
        ctx.fillStyle = '#333';
        ctx.fillRect(barX, barY, barW, barH);
        ctx.fillStyle = z.type === 'boss' ? '#f39c12' : '#9b59b6';
        ctx.fillRect(barX, barY, barW * (z.health / z.maxHealth), barH);
      }

      // Taunt bubble
      if (z.tauntAlpha > 0) {
        this.ui.renderZombieTaunt(ctx, z);
      }
    }

    // Player
    if (player.alive) {
      const playerColor = player.dashTimer > 0 ? PLAYER_DASH_COLOR : PLAYER_COLOR;
      ctx.fillStyle = playerColor;
      ctx.shadowColor = playerColor;
      ctx.shadowBlur = player.dashTimer > 0 ? 20 : 8;
      ctx.fillRect(player.x, player.y, player.size, player.size);
      ctx.shadowBlur = 0;

      // Invincibility flash
      if (player.invincibleTimer > 0 && Math.floor(player.invincibleTimer / 50) % 2 === 0) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.strokeRect(player.x - 2, player.y - 2, player.size + 4, player.size + 4);
      }
    }

    // Crosshair
    const mx = this.input.mouseX;
    const my = this.input.mouseY;
    if (mx >= 0 && my >= 0) {
      this.ui.renderCrosshair(ctx, mx, my);
    }

    // HUD
    if (!this.state.gameOver) {
      this.ui.renderHUD(ctx, player, wave, this.state.score, timestamp);
    }

    // Game over overlay
    if (this.state.gameOver) {
      this.ui.renderGameOver(ctx, this.state.score, this.state.wave.current);
    }

    // Help overlay
    if (this.ui.isHelpVisible) {
      this.ui.renderHelp(ctx);
    }
  }

  private rectCircleCollide(rx: number, ry: number, rw: number, rh: number, cx: number, cy: number, cr: number): boolean {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < cr * cr;
  }

  destroy(): void {
    cancelAnimationFrame(this.animFrameId);
    this.input.detach();
  }
}
