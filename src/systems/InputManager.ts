import type { InputState } from '../types';

export class InputManager {
  private keys = new Set<string>();
  private _mouseX = 0;
  private _mouseY = 0;
  private _shootRequested = false;

  get mouseX(): number { return this._mouseX; }
  get mouseY(): number { return this._mouseY; }
  get shootRequested(): boolean { return this._shootRequested; }

  private onKeyDown = (e: KeyboardEvent): void => {
    this.keys.add(e.key.toLowerCase());
    if (e.key === ' ') {
      e.preventDefault();
      this._shootRequested = true;
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.key.toLowerCase());
  };

  private onMouseMove = (e: MouseEvent, canvas: HTMLCanvasElement): void => {
    const rect = canvas.getBoundingClientRect();
    this._mouseX = e.clientX - rect.left;
    this._mouseY = e.clientY - rect.top;
  };

  private onMouseDown = (e: MouseEvent): void => {
    if (e.button === 0) this._shootRequested = true;
  };

  attach(canvas: HTMLCanvasElement): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    canvas.addEventListener('mousemove', (e) => this.onMouseMove(e, canvas));
    canvas.addEventListener('mousedown', this.onMouseDown);
  }

  detach(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }

  getState(): InputState {
    return {
      up: this.keys.has('w') || this.keys.has('arrowup'),
      down: this.keys.has('s') || this.keys.has('arrowdown'),
      left: this.keys.has('a') || this.keys.has('arrowleft'),
      right: this.keys.has('d') || this.keys.has('arrowright'),
      shoot: this._shootRequested,
      dash: this.keys.has(' ') && !this._shootRequested,
      mouseX: this._mouseX,
      mouseY: this._mouseY,
    };
  }

  consumeShoot(): boolean {
    const val = this._shootRequested;
    this._shootRequested = false;
    return val;
  }

  isKeyDown(key: string): boolean {
    return this.keys.has(key.toLowerCase());
  }
}
