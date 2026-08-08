import { Game } from './Game';

const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement | null;
if (!canvas) {
  throw new Error('Canvas element #gameCanvas not found');
}

const game = new Game(canvas);
game.start();

// Expose restart for the HTML button
(window as unknown as Record<string, unknown>).restartGame = () => {
  game.reset();
};

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  game.destroy();
});
