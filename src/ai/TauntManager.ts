import type { ZombieState } from '../types';

interface CachedTaunt {
  text: string;
  expiresAt: number;
}

const taunts = [
  'Braaains...', 'Can\'t run forever!', 'Fresh meat!', 'So hungry...',
  'Join us...', 'You can\'t escape!', 'The horde grows!', 'Delicious...',
  'Death is just the beginning!', 'Why do you resist?', 'Your gun won\'t save you!',
  'We are many, you are one!', 'Flesh... so warm...', 'Run, little human!',
  'The dead walk!', 'No escape!', 'More... we need more...',
  'Your bullets only make us angry!', 'Come closer...', 'We hunger!',
];

export class TauntManager {
  private tauntCache = new Map<string, CachedTaunt>();
  private apiUrl: string;
  private enabled: boolean;

  constructor(apiUrl: string = '/api/taunt') {
    this.apiUrl = apiUrl;
    this.enabled = true;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  async fetchTaunt(zombie: ZombieState, wave: number): Promise<string> {
    if (!this.enabled) {
      return this.getFallbackTaunt(zombie);
    }

    const cacheKey = `${zombie.type}_${Math.floor(zombie.health)}_${wave}`;
    const cached = this.tauntCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.text;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);

      const resp = await fetch(this.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          zombieType: zombie.type,
          wave,
          score: zombie.score,
          health: zombie.health,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!resp.ok) throw new Error(`API error: ${resp.status}`);

      const data = await resp.json() as { taunt: string };
      if (data?.taunt && typeof data.taunt === 'string' && data.taunt.length < 120) {
        const text = data.taunt.trim();
        this.tauntCache.set(cacheKey, { text, expiresAt: Date.now() + 30000 });
        return text;
      }
    } catch {
      // API failed — use fallback
    }

    return this.getFallbackTaunt(zombie);
  }

  private getFallbackTaunt(zombie: ZombieState): string {
    if (zombie.type === 'boss') {
      return taunts[Math.floor(Math.random() * taunts.length)]!.toUpperCase() + '!';
    }
    return taunts[Math.floor(Math.random() * taunts.length)]!;
  }
}
