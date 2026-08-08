import {
  ZOMBIES_PER_WAVE_BASE, ZOMBIES_PER_WAVE_SCALE,
  BASE_SPAWN_INTERVAL, MIN_SPAWN_INTERVAL, WAVE_PAUSE_MS,
  MAX_ZOMBIES_ON_SCREEN,
} from '../constants';
import type { WaveState } from '../types';

export function createWaveManager(): WaveState {
  return {
    current: 0,
    zombiesRemaining: 0,
    zombiesSpawned: 0,
    zombiesInWave: 0,
    active: false,
    paused: true,
    pauseTimer: 1500,
    nextSpawn: 0,
  };
}

export function startNextWave(wave: WaveState): void {
  wave.current++;
  wave.zombiesInWave = ZOMBIES_PER_WAVE_BASE + wave.current * ZOMBIES_PER_WAVE_SCALE;
  wave.zombiesRemaining = wave.zombiesInWave;
  wave.zombiesSpawned = 0;
  wave.active = true;
  wave.paused = false;
  wave.pauseTimer = 0;
  wave.nextSpawn = 0;
}

export function updateWaveManager(
  wave: WaveState,
  zombieCount: number,
  dt: number,
  timestamp: number,
): { shouldSpawn: boolean; waveJustStarted: boolean; waveJustCompleted: boolean } {
  let waveJustStarted = false;
  let waveJustCompleted = false;

  // Initial delay before first wave
  if (wave.paused && wave.current === 0 && wave.pauseTimer > 0) {
    wave.pauseTimer -= dt;
    if (wave.pauseTimer <= 0) {
      startNextWave(wave);
      waveJustStarted = true;
    }
    return { shouldSpawn: false, waveJustStarted, waveJustCompleted };
  }

  // Between-wave pause
  if (wave.paused && wave.current > 0) {
    wave.pauseTimer -= dt;
    if (wave.pauseTimer <= 0) {
      startNextWave(wave);
      waveJustStarted = true;
    }
    return { shouldSpawn: false, waveJustStarted, waveJustCompleted };
  }

  // Check wave complete
  if (wave.zombiesSpawned >= wave.zombiesInWave && zombieCount === 0) {
    wave.active = false;
    wave.paused = true;
    wave.pauseTimer = WAVE_PAUSE_MS;
    waveJustCompleted = true;
    return { shouldSpawn: false, waveJustStarted, waveJustCompleted };
  }

  // Spawn logic
  let shouldSpawn = false;
  if (wave.zombiesSpawned < wave.zombiesInWave && zombieCount < MAX_ZOMBIES_ON_SCREEN) {
    const interval = Math.max(MIN_SPAWN_INTERVAL, BASE_SPAWN_INTERVAL - wave.current * 40);
    if (timestamp >= wave.nextSpawn) {
      shouldSpawn = true;
      wave.zombiesSpawned++;
      wave.nextSpawn = timestamp + interval;
    }
  }

  return { shouldSpawn, waveJustStarted, waveJustCompleted };
}

export function getWaveDifficultyMult(wave: number): number {
  return Math.min(1 + (wave - 1) * 0.06, 2.5);
}
