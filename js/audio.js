// Lightweight Web Audio API synthesizer for tactile bonsai feedback

class SoundEngine {
  constructor() {
    this.enabled = false;
    this.ctx = null;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled && !this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return this.enabled;
  }

  playTone(freq, duration = 0.15, type = "sine", gainVal = 0.08) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  playWater() {
    this.playTone(520, 0.12, "sine", 0.07);
    setTimeout(() => this.playTone(680, 0.14, "sine", 0.05), 60);
  }

  playPrune() {
    this.playTone(260, 0.06, "triangle", 0.08);
  }

  playFertilize() {
    this.playTone(440, 0.18, "sine", 0.06);
    setTimeout(() => this.playTone(554.37, 0.2, "sine", 0.05), 80);
    setTimeout(() => this.playTone(659.25, 0.25, "sine", 0.04), 160);
  }
}

export const sound = new SoundEngine();
