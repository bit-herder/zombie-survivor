import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS, PLAYER_SIZE, WEAPON_TIERS } from '../constants';
import type { PlayerState, WaveState } from '../types';
import type { ZombieState } from '../entities/Zombie';

export class UIManager {
  private canvas: HTMLCanvasElement;
  private helpVisible = false;
  private leaderboard: { score: number; wave: number; date: string }[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.loadLeaderboard();
  }

  private loadLeaderboard(): void {
    try {
      const data = localStorage.getItem('zombie-survivor-leaderboard');
      if (data) this.leaderboard = JSON.parse(data);
    } catch { /* ignore */ }
  }

  saveScore(score: number, wave: number): void {
    this.leaderboard.push({ score, wave, date: new Date().toLocaleDateString() });
    this.leaderboard.sort((a, b) => b.score - a.score);
    this.leaderboard = this.leaderboard.slice(0, 10);
    try {
      localStorage.setItem('zombie-survivor-leaderboard', JSON.stringify(this.leaderboard));
    } catch { /* ignore */ }
  }

  toggleHelp(): void {
    this.helpVisible = !this.helpVisible;
  }

  get isHelpVisible(): boolean { return this.helpVisible; }

  renderHUD(ctx: CanvasRenderingContext2D, player: PlayerState, wave: WaveState, score: number, timestamp: number): void {
    const barWidth = 220;
    const barHeight = 18;
    const padX = 16;
    const padY = 16;

    // Health bar
    const healthPct = player.health / player.maxHealth;
    const hpColor = healthPct > 0.6 ? COLORS.healthGreen : healthPct > 0.3 ? COLORS.healthYellow : COLORS.healthRed;
    this.drawBar(ctx, padX, padY, barWidth, barHeight, healthPct, hpColor, `HP ${player.health}/${player.maxHealth}`);

    // XP bar
    const xpPct = player.xp / player.xpToNext;
    this.drawBar(ctx, padX, padY + barHeight + 6, barWidth, 10, xpPct, COLORS.xpBar, `Lv ${player.level}`);

    // Score
    ctx.fillStyle = COLORS.hud;
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`Score: ${score}`, padX, padY + barHeight * 2 + 26);

    // Wave
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = '14px monospace';
    ctx.fillText(`Wave ${wave.current}`, padX, padY + barHeight * 2 + 48);

    // Weapon
    const weapon = WEAPON_TIERS[player.weaponTier]!;
    ctx.fillStyle = COLORS.hudDim;
    ctx.fillText(`Weapon: ${weapon.name} (Lv${player.weaponTier + 1})`, padX, padY + barHeight * 2 + 68);

    // Dash cooldown indicator
    if (player.dashCooldown > 0) {
      const dashPct = 1 - player.dashCooldown / 2000;
      this.drawBar(ctx, padX, padY + barHeight * 2 + 78, 100, 8, dashPct, '#3498db', 'Dash');
    } else {
      ctx.fillStyle = '#3498db';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('Dash READY', padX, padY + barHeight * 2 + 86);
    }

    // Wave announcement
    if (wave.paused && wave.current > 0 && wave.pauseTimer > 0) {
      this.drawCentered(ctx, `Wave ${wave.current + 1}`, CANVAS_HEIGHT / 2 - 60, 40, COLORS.hud);
      this.drawCentered(ctx, 'Get Ready...', CANVAS_HEIGHT / 2 - 20, 18, COLORS.hudDim);
    }

    // Top-center wave info during wave
    if (wave.active) {
      const remaining = wave.zombiesInWave - wave.zombiesSpawned;
      ctx.fillStyle = COLORS.hudDim;
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`Wave ${wave.current}  |  ${remaining} remaining`, CANVAS_WIDTH / 2, 20);
    }
  }

  renderGameOver(ctx: CanvasRenderingContext2D, score: number, wave: number): void {
    // Dark overlay
    ctx.fillStyle = COLORS.overlay;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.healthRed;
    ctx.font = 'bold 48px monospace';
    ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 80);

    ctx.fillStyle = COLORS.hud;
    ctx.font = '24px monospace';
    ctx.fillText(`Score: ${score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
    ctx.fillText(`Reached Wave ${wave}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);

    ctx.fillStyle = COLORS.hudDim;
    ctx.font = '16px monospace';
    ctx.fillText('Press ENTER or click to restart', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 70);

    // Leaderboard
    if (this.leaderboard.length > 0) {
      ctx.fillStyle = COLORS.hud;
      ctx.font = 'bold 18px monospace';
      ctx.fillText('Leaderboard', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 130);
      ctx.font = '12px monospace';
      const startY = CANVAS_HEIGHT / 2 + 152;
      for (let i = 0; i < Math.min(this.leaderboard.length, 5); i++) {
        const entry = this.leaderboard[i]!;
        ctx.fillStyle = i === 0 ? '#ffd700' : i === 1 ? '#c0c0c0' : i === 2 ? '#cd7f32' : COLORS.hudDim;
        ctx.fillText(
          `${i + 1}. ${entry.score} pts - Wave ${entry.wave} (${entry.date})`,
          CANVAS_WIDTH / 2,
          startY + i * 18,
        );
      }
    }
  }

  renderHelp(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = COLORS.overlay;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.hud;
    ctx.font = 'bold 28px monospace';
    ctx.fillText('Controls', CANVAS_WIDTH / 2 - 140, 140);

    const lines = [
      'WASD / Arrow Keys  -  Move',
      'Mouse              -  Aim',
      'Left Click / Space -  Shoot (hold for auto-fire)',
      'Space (while moving) - Dash (i-frame invincibility)',
      'H                  -  Toggle Help',
      '',
      'Tip: Kill zombies to earn XP and level up!',
      'Tip: Each level heals you and increases max HP.',
      'Tip: Survive waves to unlock stronger weapons.',
    ];

    ctx.font = '16px monospace';
    ctx.fillStyle = COLORS.hudDim;
    lines.forEach((line, i) => {
      ctx.fillText(line, CANVAS_WIDTH / 2 - 140, 200 + i * 28);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = '14px monospace';
    ctx.fillText('Press H to close', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 40);
  }

  renderZombieTaunt(ctx: CanvasRenderingContext2D, z: ZombieState): void {
    if (z.tauntAlpha <= 0 || !z.tauntText) return;

    ctx.save();
    ctx.globalAlpha = z.tauntAlpha;
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';

    const textY = z.y - z.size / 2 - 16;
    // Background
    const metrics = ctx.measureText(z.tauntText);
    const tw = metrics.width + 16;
    const tx = z.x - tw / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.roundRect?.(tx, textY - 10, tw, 20, 4) ?? ctx.fillRect(tx, textY - 10, tw, 20);
    ctx.fill();

    ctx.fillStyle = '#ff6b6b';
    ctx.fillText(z.tauntText, z.x, textY + 5);
    ctx.restore();
  }

  private drawBar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, pct: number, color: string, label: string): void {
    ctx.fillStyle = '#333';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w * Math.max(0, Math.min(1, pct)), h);
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = COLORS.hud;
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 4, y + h - 4);
  }

  private drawCentered(ctx: CanvasRenderingContext2D, text: string, y: number, size: number, color: string): void {
    ctx.textAlign = 'center';
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px monospace`;
    ctx.fillText(text, CANVAS_WIDTH / 2, y);
  }

  renderCrosshair(ctx: CanvasRenderingContext2D, mx: number, my: number): void {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(mx, my, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(mx - 12, my);
    ctx.lineTo(mx + 12, my);
    ctx.moveTo(mx, my - 12);
    ctx.lineTo(mx, my + 12);
    ctx.stroke();
  }
}
