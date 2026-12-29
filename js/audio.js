// Web Audio API Synthesizer: Background Music, Nature Ambience & Tactile SFX

class SoundEngine {
  constructor() {
    this.enabled = false;
    this.musicEnabled = true;
    this.ambienceEnabled = true;
    this.ctx = null;
    this.musicTimer = null;
    this.ambienceNode = null;
    this.ambienceGain = null;
    this.noteIndex = 0;
    this.pentatonic = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33]; // D4, F4, G4, A4, C5, D5
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensureContext();
      if (this.musicEnabled) this.startMusic();
      if (this.ambienceEnabled) this.startAmbience();
    } else {
      this.stopMusic();
      this.stopAmbience();
    }
    return this.enabled;
  }

  setMusic(on) {
    this.musicEnabled = on;
    if (this.enabled && on) this.startMusic();
    else this.stopMusic();
  }

  setAmbience(on) {
    this.ambienceEnabled = on;
    if (this.enabled && on) this.startAmbience();
    else this.stopAmbience();
  }

  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    const playNextNote = () => {
      if (!this.enabled || !this.musicEnabled) return;
      const freq = this.pentatonic[this.noteIndex % this.pentatonic.length];
      this.noteIndex = (this.noteIndex + (Math.random() < 0.7 ? 1 : 2)) % this.pentatonic.length;
      this.playTone(freq, 1.4, "sine", 0.03);
    };
    playNextNote();
    this.musicTimer = setInterval(playNextNote, 1800);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  startAmbience() {
    if (!this.ctx || this.ambienceNode) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 380;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.025;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start();

    this.ambienceNode = noise;
    this.ambienceGain = gain;
  }

  stopAmbience() {
    if (this.ambienceNode) {
      try {
        this.ambienceNode.stop();
      } catch (_) {}
      this.ambienceNode.disconnect();
      this.ambienceNode = null;
    }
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

  playRelayToggle(active) {
    this.playTone(active ? 587.33 : 329.63, 0.12, "triangle", 0.07);
  }

  playSyncSuccess() {
    this.playTone(587.33, 0.15, "sine", 0.08);
    setTimeout(() => this.playTone(880.0, 0.22, "sine", 0.06), 70);
  }
}

export const sound = new SoundEngine();
