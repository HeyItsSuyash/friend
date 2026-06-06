"use client";

class AudioManager {
  private ctx: AudioContext | null = null;
  private ambientHum: OscillatorNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private humGain: GainNode | null = null;
  private tapeHissGain: GainNode | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private bgmSource: MediaElementAudioSourceNode | null = null;
  private bgmGainNode: GainNode | null = null;
  private initialized = false;

  constructor() {}

  public async init() {
    if (this.initialized) return;

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.initialized = true;

      // Setup Synthesized Ambient Hum (Low frequency oscillator + lowpass filter)
      this.ambientHum = this.ctx.createOscillator();
      this.ambientFilter = this.ctx.createBiquadFilter();
      this.humGain = this.ctx.createGain();

      this.ambientHum.type = "triangle";
      this.ambientHum.frequency.setValueAtTime(55, this.ctx.currentTime); // A1 note, low hum

      // Modulate frequency slightly for instability
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.2; // Slow drift
      lfoGain.gain.value = 1.5; // Slight drift range
      lfo.connect(lfoGain);
      lfoGain.connect(this.ambientHum.frequency);
      lfo.start();

      this.ambientFilter.type = "lowpass";
      this.ambientFilter.frequency.setValueAtTime(120, this.ctx.currentTime);

      this.humGain.gain.setValueAtTime(0.001, this.ctx.currentTime); // start silent

      this.ambientHum.connect(this.ambientFilter);
      this.ambientFilter.connect(this.humGain);
      this.humGain.connect(this.ctx.destination);

      this.ambientHum.start();

      // Setup Synthesized Tape Hiss / White Noise
      const bufferSize = 2 * this.ctx.sampleRate;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = "bandpass";
      noiseFilter.frequency.setValueAtTime(1000, this.ctx.currentTime);
      noiseFilter.Q.setValueAtTime(0.5, this.ctx.currentTime);

      this.tapeHissGain = this.ctx.createGain();
      this.tapeHissGain.gain.setValueAtTime(0.001, this.ctx.currentTime); // start silent

      whiteNoise.connect(noiseFilter);
      noiseFilter.connect(this.tapeHissGain);
      this.tapeHissGain.connect(this.ctx.destination);

      whiteNoise.start();

      // Fade in ambient noise
      const now = this.ctx.currentTime;
      this.humGain.gain.exponentialRampToValueAtTime(0.03, now + 4);
      this.tapeHissGain.gain.exponentialRampToValueAtTime(0.008, now + 5);

      // Attempt to load background music track
      this.loadBGM();
      this.startBGM();
      
      if (this.ctx && this.ctx.state === "suspended") {
        await this.ctx.resume();
      }
    } catch (e) {
      console.warn("Web Audio API is not supported or failed to initialize", e);
    }
  }

  private loadBGM() {
    try {
      this.bgmAudio = new Audio();
      this.bgmAudio.src = "/Relaxing Music with Birds Singing Beautiful Piano Music Guitar Music by Soothing Relaxation.mp3";
      this.bgmAudio.loop = true;
      this.bgmAudio.volume = 0.001; // start near silent
    } catch (err) {
      console.warn("BGM track load failed", err);
    }
  }

  public startBGM() {
    if (!this.bgmAudio) return;
    this.bgmAudio.play().then(() => {
      // Fade BGM volume slowly to 0.24 (approx 20-25% absolute volume)
      let vol = 0.001;
      const interval = setInterval(() => {
        if (!this.bgmAudio) {
          clearInterval(interval);
          return;
        }
        vol += 0.008;
        if (vol >= 0.24) {
          this.bgmAudio.volume = 0.24;
          clearInterval(interval);
        } else {
          this.bgmAudio.volume = vol;
        }
      }, 100);
    }).catch((err) => {
      console.warn("BGM autoplay blocked or failed", err);
    });
  }

  public playTypewriter() {
    if (!this.ctx || this.ctx.state === "suspended") return;

    try {
      const now = this.ctx.currentTime;

      // Key click high-freq peak
      const clickOsc = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      const clickFilter = this.ctx.createBiquadFilter();

      clickOsc.type = "sine";
      // Slightly randomize frequency to simulate different mechanical keys
      clickOsc.frequency.setValueAtTime(1000 + Math.random() * 800, now);

      clickFilter.type = "bandpass";
      clickFilter.frequency.setValueAtTime(1500, now);
      clickFilter.Q.setValueAtTime(2.0, now);

      clickGain.gain.setValueAtTime(0.005 + Math.random() * 0.005, now);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

      clickOsc.connect(clickFilter);
      clickFilter.connect(clickGain);
      clickGain.connect(this.ctx.destination);

      clickOsc.start(now);
      clickOsc.stop(now + 0.04);

      // Low frequency mechanical thud
      const thudOsc = this.ctx.createOscillator();
      const thudGain = this.ctx.createGain();

      thudOsc.type = "triangle";
      thudOsc.frequency.setValueAtTime(80 + Math.random() * 40, now);

      thudGain.gain.setValueAtTime(0.02 + Math.random() * 0.01, now);
      thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

      thudOsc.connect(thudGain);
      thudGain.connect(this.ctx.destination);

      thudOsc.start(now);
      thudOsc.stop(now + 0.08);
    } catch (e) {
      // Audio trigger failed
    }
  }

  public resume() {
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  private isMuted: boolean = false;

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.bgmAudio) {
      this.bgmAudio.muted = this.isMuted;
    }
    // Also mute synth hum and tape hiss
    if (this.humGain && this.tapeHissGain) {
      if (this.isMuted) {
        this.humGain.gain.setValueAtTime(0, this.ctx?.currentTime || 0);
        this.tapeHissGain.gain.setValueAtTime(0, this.ctx?.currentTime || 0);
      } else {
        this.humGain.gain.setValueAtTime(0.03, this.ctx?.currentTime || 0);
        this.tapeHissGain.gain.setValueAtTime(0.008, this.ctx?.currentTime || 0);
      }
    }
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }
}

export const audioManager = new AudioManager();
