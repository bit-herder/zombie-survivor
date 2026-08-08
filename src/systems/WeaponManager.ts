import { WEAPON_TIERS } from '../constants';
import type { WeaponTier } from '../types';

export class WeaponManager {
  private lastFireTime = 0;
  private _tier = 0;

  get tier(): number { return this._tier; }
  get currentWeapon(): WeaponTier { return WEAPON_TIERS[this._tier]!; }

  canFire(timestamp: number): boolean {
    return timestamp - this.lastFireTime >= this.currentWeapon.fireRate;
  }

  fire(timestamp: number): void {
    this.lastFireTime = timestamp;
  }

  upgrade(): boolean {
    if (this._tier < WEAPON_TIERS.length - 1) {
      this._tier++;
      return true;
    }
    return false;
  }

  setTier(tier: number): void {
    this._tier = Math.min(tier, WEAPON_TIERS.length - 1);
  }
}
