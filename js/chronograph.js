// Chronograph Timekeeping & Game State

const SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
const DAYS_PER_SEASON = 30;

export class ChronographState {
  constructor() {
    this.reset();
  }

  reset() {
    this.totalDays = 0;
    this.speed = 1;
    this.hydration = 80;
    this.nutrients = 70;
    this.harmony = 0;
    this.activeTool = null;
  }

  get year() {
    return Math.floor(this.totalDays / (DAYS_PER_SEASON * 4)) + 1;
  }

  get dayOfYear() {
    return Math.floor(this.totalDays % (DAYS_PER_SEASON * 4)) + 1;
  }

  get season() {
    const idx = Math.floor((this.totalDays / DAYS_PER_SEASON) % 4);
    return SEASONS[idx];
  }

  get dialAngleDeg() {
    return (this.totalDays * 12) % 360;
  }

  tick(dtSeconds) {
    if (this.speed === 0) return 0;

    // 1x = 1 game day per 3 real seconds
    const deltaDays = (dtSeconds / 3) * this.speed;
    this.totalDays += deltaDays;

    // Gentle resource decay
    this.hydration = Math.max(0, this.hydration - deltaDays * 1.4);
    this.nutrients = Math.max(0, this.nutrients - deltaDays * 0.6);

    if (this.hydration > 30 && this.nutrients > 25) {
      this.harmony = Math.min(100, this.harmony + deltaDays * 0.35);
    }

    return deltaDays;
  }
}
