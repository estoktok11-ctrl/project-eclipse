/**
 * PROJECT ECLIPSE - Procedural Audio Engine (Web Audio API)
 * Menyediakan BGM polifonik bertema fantasi dan efek suara (SFX) tanpa aset eksternal.
 */
import { StorageSystem } from './StorageSystem.js';

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.masterGain = null;
    this.currentBgm = null;
    this.bgmTimer = null;
    this.isMuted = false;
    this.bgmVolume = 0.5;
    this.sfxVolume = 0.7;
    this.stepIndex = 0;

    // Baca pengaturan dari storage
    const settings = StorageSystem.getAudioSettings();
    this.bgmVolume = settings.bgmVolume;
    this.sfxVolume = settings.sfxVolume;
    this.isMuted = settings.muted;
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.bgmGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.masterGain.gain.value = this.isMuted ? 0 : 1;
      this.bgmGain.gain.value = this.bgmVolume;
      this.sfxGain.gain.value = this.sfxVolume;

      this.bgmGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    } catch (e) {
      console.warn('[AudioEngine] Web Audio tidak dapat diinisialisasi:', e);
    }
  }

  ensureContext() {
    if (!this.ctx) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setBgmVolume(val) {
    this.bgmVolume = Math.max(0, Math.min(1, val));
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setValueAtTime(this.bgmVolume, this.ctx.currentTime);
    }
    StorageSystem.saveAudioSettings(this.bgmVolume, this.sfxVolume, this.isMuted);
  }

  setSfxVolume(val) {
    this.sfxVolume = Math.max(0, Math.min(1, val));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
    }
    StorageSystem.saveAudioSettings(this.bgmVolume, this.sfxVolume, this.isMuted);
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 1, this.ctx.currentTime);
    }
    StorageSystem.saveAudioSettings(this.bgmVolume, this.sfxVolume, this.isMuted);
    return this.isMuted;
  }

  /* ================= SFX GENERATOR ================= */

  playJump() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.16);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.18);
  }

  playDoubleJump() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    [320, 560].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const delay = idx * 0.05;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + delay);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + delay + 0.14);

      gain.gain.setValueAtTime(0.3, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.15);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now + delay);
      osc.stop(now + delay + 0.15);
    });
  }

  playAttack() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;

    // White noise blade whoosh
    const bufferSize = this.ctx.sampleRate * 0.14;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(3200, now + 0.08);
    filter.frequency.exponentialRampToValueAtTime(800, now + 0.14);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(now);
    noise.stop(now + 0.14);

    // Tonal sword slice tone
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.12);

    oscGain.gain.setValueAtTime(0.25, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(oscGain);
    oscGain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.13);
  }

  playEnemyDeath() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.25);

    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.26);
  }

  playHitEnemy() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.12);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.13);
  }

  playEnemyDeath() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.25);

    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.26);
  }

  playHitPlayer() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + 0.22);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.24);
  }

  playCoin() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(987.77, now); // B5
    osc.frequency.setValueAtTime(1318.51, now + 0.08); // E6

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  playPotion() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const freqs = [440, 554.37, 659.25, 880];
    freqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const delay = idx * 0.06;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);

      gain.gain.setValueAtTime(0.25, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.25);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now + delay);
      osc.stop(now + delay + 0.25);
    });
  }

  playCheckpoint() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const delay = idx * 0.08;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + delay);

      gain.gain.setValueAtTime(0.35, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.4);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now + delay);
      osc.stop(now + delay + 0.4);
    });
  }

  playClick() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(700, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.04);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.04);
  }

  playVictory() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    this.stopBgm();
    const now = this.ctx.currentTime;
    // Heroic fanfare: C5, E5, G5, C6 sustain
    const melody = [
      { note: 523.25, duration: 0.15, time: 0 },
      { note: 523.25, duration: 0.15, time: 0.15 },
      { note: 523.25, duration: 0.15, time: 0.3 },
      { note: 659.25, duration: 0.4, time: 0.45 },
      { note: 587.33, duration: 0.18, time: 0.88 },
      { note: 783.99, duration: 0.7, time: 1.08 }
    ];

    melody.forEach(item => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(item.note, now + item.time);

      gain.gain.setValueAtTime(0.35, now + item.time);
      gain.gain.exponentialRampToValueAtTime(0.001, now + item.time + item.duration);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now + item.time);
      osc.stop(now + item.time + item.duration);
    });
  }

  playGameOver() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    this.stopBgm();
    const now = this.ctx.currentTime;
    const chords = [
      { f: 220, t: 0, d: 0.5 },
      { f: 207.65, t: 0.5, d: 0.5 },
      { f: 196.00, t: 1.0, d: 0.5 },
      { f: 185.00, t: 1.5, d: 0.9 }
    ];

    chords.forEach(c => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(c.f, now + c.t);

      gain.gain.setValueAtTime(0.25, now + c.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + c.t + c.d);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now + c.t);
      osc.stop(now + c.t + c.d);
    });
  }

  /* ================= MAGIC SKILLS SFX ================= */

  playSkillFireball() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;

    // 1. Kobaran api bersuara gemuruh rendah
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.28);

    gain.gain.setValueAtTime(0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.3);

    // 2. White noise whoosh desiran api
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.22);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(300, now + 0.22);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.4, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.sfxGain);

    noise.start(now);
  }

  playSkillIceSpear() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;

    // Dentang kristal es tinggi berkilau
    [880, 1318.5, 1760].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const delay = idx * 0.035;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.35, now + delay + 0.16);

      gain.gain.setValueAtTime(0.28, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.22);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now + delay);
      osc.stop(now + delay + 0.22);
    });
  }

  playSkillThunder() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;

    // Sambaran percikan listrik tinggi
    const zapOsc = this.ctx.createOscillator();
    const zapGain = this.ctx.createGain();

    zapOsc.type = 'sawtooth';
    zapOsc.frequency.setValueAtTime(1400, now);
    zapOsc.frequency.exponentialRampToValueAtTime(180, now + 0.14);

    zapGain.gain.setValueAtTime(0.48, now);
    zapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    zapOsc.connect(zapGain);
    zapGain.connect(this.sfxGain);

    zapOsc.start(now);
    zapOsc.stop(now + 0.16);

    // Gemuruh petir bass berat
    const boomOsc = this.ctx.createOscillator();
    const boomGain = this.ctx.createGain();

    boomOsc.type = 'triangle';
    boomOsc.frequency.setValueAtTime(120, now + 0.04);
    boomOsc.frequency.exponentialRampToValueAtTime(35, now + 0.42);

    boomGain.gain.setValueAtTime(0.55, now + 0.04);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    boomOsc.connect(boomGain);
    boomGain.connect(this.sfxGain);

    boomOsc.start(now + 0.04);
    boomOsc.stop(now + 0.45);
  }

  playSkillEclipse() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;

    // Ledakan kosmik dalam & resonansi gelap
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.55);

    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.58);

    // Resonansi chord kosmik mistis
    [329.63, 440, 523.25].forEach((freq, idx) => {
      const cosmicOsc = this.ctx.createOscillator();
      const cosmicGain = this.ctx.createGain();

      cosmicOsc.type = 'sine';
      cosmicOsc.frequency.setValueAtTime(freq, now + 0.08);
      cosmicOsc.frequency.exponentialRampToValueAtTime(freq * 0.8, now + 0.52);

      cosmicGain.gain.setValueAtTime(0.25, now + 0.08);
      cosmicGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

      cosmicOsc.connect(cosmicGain);
      cosmicGain.connect(this.sfxGain);

      cosmicOsc.start(now + 0.08);
      cosmicOsc.stop(now + 0.55);
    });
  }

  playArcaneBolt() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.07);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.16);

    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.17);
  }

  /* ================= BGM SYNTHESIZER ================= */

  playBgm(theme = 'forest') {
    this.ensureContext();
    if (this.currentBgm === theme && this.bgmTimer) return;

    this.stopBgm();
    this.currentBgm = theme;
    this.stepIndex = 0;

    let tempo = 120;
    let sequence = [];
    let bassSequence = [];

    if (theme === 'menu') {
      tempo = 100;
      // Melancholic celestial anime opening
      sequence = [392, 440, 523, 659, 587, 523, 440, 392, 329, 392, 440, 523, 440, 392, 329, 293];
      bassSequence = [196, 196, 220, 220, 174, 174, 196, 196];
    } else if (theme === 'forest') {
      tempo = 124;
      // Forest ruins: gentle pentatonic mystic exploration
      sequence = [330, 392, 494, 587, 494, 392, 440, 330, 294, 330, 392, 440, 494, 392, 330, 247];
      bassSequence = [164.81, 164.81, 196.00, 196.00, 220.00, 220.00, 146.83, 146.83];
    } else if (theme === 'dungeon') {
      tempo = 132;
      // Forgotten dungeon: tense, rhythmic, chromatic bass
      sequence = [220, 246.9, 261.6, 329.6, 311.1, 261.6, 246.9, 220, 207.6, 246.9, 293.6, 329.6, 261.6, 220, 196, 207.6];
      bassSequence = [110, 110, 103.8, 103.8, 98, 98, 103.8, 103.8];
    } else if (theme === 'sanctuary') {
      tempo = 145;
      // Eclipse Sanctuary: high tempo cosmic climax
      sequence = [440, 523.2, 659.2, 880, 783.9, 659.2, 587.3, 523.2, 440, 392, 440, 523.2, 659.2, 587.3, 523.2, 392];
      bassSequence = [220, 220, 174.6, 174.6, 196, 196, 261.6, 246.9];
    } else if (theme === 'volcano') {
      tempo = 138;
      // Volcanic Abyss: heavy, driving Phrygian magma beats
      sequence = [293.7, 311.1, 370.0, 440.0, 415.3, 370.0, 311.1, 293.7, 261.6, 293.7, 311.1, 370.0, 440.0, 493.9, 440.0, 370.0];
      bassSequence = [146.8, 146.8, 155.6, 155.6, 130.8, 130.8, 146.8, 155.6];
    } else if (theme === 'celestial') {
      tempo = 152;
      // Celestial Zenith: grand cosmic overture with fast stellar arpeggios
      sequence = [523.2, 659.2, 783.9, 1046.5, 987.8, 783.9, 659.2, 587.3, 523.2, 659.2, 783.9, 880.0, 1046.5, 1174.7, 1046.5, 783.9];
      bassSequence = [261.6, 261.6, 220.0, 220.0, 196.0, 196.0, 329.6, 293.7];
    }

    const stepDurationMs = (60 / tempo) * 1000 / 2; // 8th notes

    const playStep = () => {
      if (!this.ctx || this.isMuted) return;
      const now = this.ctx.currentTime;

      // Lead note
      const note = sequence[this.stepIndex % sequence.length];
      if (note) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = (theme === 'sanctuary' || theme === 'volcano') ? 'sawtooth' : (theme === 'celestial' ? 'triangle' : 'sine');
        osc.frequency.setValueAtTime(note, now);

        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + (stepDurationMs / 1000) * 0.9);

        osc.connect(gain);
        gain.connect(this.bgmGain);

        osc.start(now);
        osc.stop(now + (stepDurationMs / 1000) * 0.95);
      }

      // Bass note every 2 steps
      if (this.stepIndex % 2 === 0) {
        const bassNote = bassSequence[(Math.floor(this.stepIndex / 2)) % bassSequence.length];
        if (bassNote) {
          const bassOsc = this.ctx.createOscillator();
          const bassGain = this.ctx.createGain();

          bassOsc.type = 'triangle';
          bassOsc.frequency.setValueAtTime(bassNote, now);

          bassGain.gain.setValueAtTime(0.14, now);
          bassGain.gain.exponentialRampToValueAtTime(0.001, now + (stepDurationMs / 1000) * 1.8);

          bassOsc.connect(bassGain);
          bassGain.connect(this.bgmGain);

          bassOsc.start(now);
          bassOsc.stop(now + (stepDurationMs / 1000) * 1.85);
        }
      }

      this.stepIndex++;
    };

    this.bgmTimer = setInterval(playStep, stepDurationMs);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.currentBgm = null;
  }
}

export const AudioSystem = new AudioEngine();
