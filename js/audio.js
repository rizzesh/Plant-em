/**
 * Web Audio API synthesizer for PLANT 'EM.
 * Generates cozy pentatonic background music, monsoon rain ambience,
 * and tactile sound effects (plant, water, UI click, storm, win/lose)
 * with zero external audio files required.
 */

class GameAudio {
  constructor() {
    this.ctx = null;
    this.musicEnabled = true;
    this.sfxEnabled = true;
    this.musicVolume = 0.35;
    this.sfxVolume = 0.65;
    this.currentTrackKey = null;

    this.tracks = {
      intro: new Audio("assets/audio/3-pass.mp3"),
      fail: new Audio("assets/audio/1-intro.mp3"),
      pass: new Audio("assets/audio/2-fail.mp3"),
      play: new Audio("assets/audio/4-play.mp3"),
    };
    Object.entries(this.tracks).forEach(([key, track]) => {
      track.loop = key === "intro" || key === "play";
      track.volume = this.musicVolume;
    });
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  playTrack(key) {
    this.currentTrackKey = key;
    if (!this.musicEnabled) return;
    Object.entries(this.tracks).forEach(([k, track]) => {
      if (k !== key) {
        track.pause();
        track.currentTime = 0;
      }
    });
    const active = this.tracks[key];
    if (active) {
      active.volume = this.musicVolume;
      if (active.paused) {
        active.currentTime = 0;
        active.play().catch(() => {});
      }
    }
  }

  startMusic() {
    this.ensureContext();
    this.playTrack(this.currentTrackKey || "intro");
  }

  stopMusic() {
    Object.values(this.tracks).forEach((track) => {
      track.pause();
    });
  }

  setMusicVolume(vol) {
    this.musicVolume = vol;
    Object.values(this.tracks).forEach((track) => {
      track.volume = vol;
    });
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    if (enabled) {
      this.playTrack(this.currentTrackKey || "intro");
    } else {
      this.stopMusic();
    }
  }

  playTone(freq, duration = 0.14, type = "sine", endFreq = null, volScale = 0.18) {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    const vol = Math.max(0.001, volScale * this.sfxVolume);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(520, 0.07, "triangle", 680, 0.12);
  }

  playPlant() {
    this.playTone(220, 0.12, "sine", 380, 0.22);
    setTimeout(() => this.playTone(440, 0.1, "triangle", 520, 0.14), 60);
  }

  playWater() {
    this.playTone(620, 0.14, "sine", 360, 0.16);
    setTimeout(() => this.playTone(760, 0.12, "sine", 480, 0.14), 70);
    setTimeout(() => this.playTone(880, 0.1, "sine", 600, 0.1), 130);
  }

  playStormStart() {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    // Soft filtered noise burst for thunder/rain swell
    const bufferSize = this.ctx.sampleRate * 1.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, this.ctx.currentTime);

    const gain = this.ctx.createGain();
    const vol = Math.max(0.001, 0.25 * this.sfxVolume);
    gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(vol, this.ctx.currentTime + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 1.18);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start();
  }

  playWin() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.22, "triangle", null, 0.2), idx * 110);
    });
  }

  playLose() {
    [320, 260, 190].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.24, "sawtooth", f * 0.8, 0.14), idx * 140);
    });
  }
}

window.GameAudio = GameAudio;
