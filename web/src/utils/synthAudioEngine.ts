import { EQ_PRESETS, type DemoTrack, type EqPresetId } from '@/data/demoCatalog';

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Browser-native Web Audio API music synthesizer for the interactive CasCade Try-App preview.
 * Generates warm polyphonic chords, melodic arpeggios, bass pulse, and live 3-band EQ filtering
 * without relying on unauthorized external streams.
 */
export class SynthAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private lowFilter: BiquadFilterNode | null = null;
  private midFilter: BiquadFilterNode | null = null;
  private highFilter: BiquadFilterNode | null = null;

  private track: DemoTrack | null = null;
  private isPlaying = false;
  private volume = 0.78;
  private eqPreset: EqPresetId = 'balanced';
  private positionSec = 0;
  private lastTickMs = 0;
  private stepIndex = 0;
  private stepTimer: number | null = null;
  private progressTimer: number | null = null;

  private onTimeUpdate: ((sec: number) => void) | null = null;
  private onEnded: (() => void) | null = null;

  constructor(callbacks?: {
    onTimeUpdate?: (sec: number) => void;
    onEnded?: () => void;
  }) {
    this.onTimeUpdate = callbacks?.onTimeUpdate ?? null;
    this.onEnded = callbacks?.onEnded ?? null;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.lowFilter = this.ctx.createBiquadFilter();
      this.lowFilter.type = 'lowshelf';
      this.lowFilter.frequency.value = 180;

      this.midFilter = this.ctx.createBiquadFilter();
      this.midFilter.type = 'peaking';
      this.midFilter.frequency.value = 1200;
      this.midFilter.Q.value = 0.9;

      this.highFilter = this.ctx.createBiquadFilter();
      this.highFilter.type = 'highshelf';
      this.highFilter.frequency.value = 3800;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.42;

      this.lowFilter.connect(this.midFilter);
      this.midFilter.connect(this.highFilter);
      this.highFilter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.applyEqPreset(this.eqPreset);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  loadTrack(track: DemoTrack, autoPlay = true) {
    this.stopTimers();
    this.track = track;
    this.positionSec = 0;
    this.stepIndex = 0;
    this.onTimeUpdate?.(0);
    if (autoPlay) {
      this.play();
    } else {
      this.isPlaying = false;
    }
  }

  play() {
    if (!this.track) return;
    this.ensureContext();
    this.isPlaying = true;
    this.lastTickMs = performance.now();
    this.stopTimers();

    // Trigger immediate warm chord + note on user gesture
    this.triggerStep();

    const stepIntervalMs = Math.max(220, Math.round((60 / this.track.bpm) * 500));
    this.stepTimer = window.setInterval(() => {
      if (this.isPlaying) {
        this.triggerStep();
      }
    }, stepIntervalMs);

    this.progressTimer = window.setInterval(() => {
      if (!this.isPlaying || !this.track) return;
      const now = performance.now();
      const delta = (now - this.lastTickMs) / 1000;
      this.lastTickMs = now;
      this.positionSec += delta;
      if (this.positionSec >= this.track.durationSec) {
        this.positionSec = this.track.durationSec;
        this.onTimeUpdate?.(this.positionSec);
        this.pause();
        this.onEnded?.();
        return;
      }
      this.onTimeUpdate?.(this.positionSec);
    }, 120);
  }

  pause() {
    this.isPlaying = false;
    this.stopTimers();
  }

  seek(seconds: number) {
    if (!this.track) return;
    this.positionSec = Math.max(0, Math.min(this.track.durationSec, seconds));
    this.lastTickMs = performance.now();
    this.onTimeUpdate?.(this.positionSec);
  }

  setVolume(value: number) {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.42, this.ctx.currentTime, 0.04);
    }
  }

  setEqPreset(preset: EqPresetId) {
    this.eqPreset = preset;
    this.applyEqPreset(preset);
  }

  private applyEqPreset(preset: EqPresetId) {
    const config = EQ_PRESETS.find((p) => p.id === preset) ?? EQ_PRESETS[0];
    if (!this.ctx || !this.lowFilter || !this.midFilter || !this.highFilter) return;
    const t = this.ctx.currentTime;
    this.lowFilter.gain.setTargetAtTime(config.lowDb, t, 0.05);
    this.midFilter.gain.setTargetAtTime(config.midDb, t, 0.05);
    this.highFilter.gain.setTargetAtTime(config.highDb, t, 0.05);
  }

  private triggerStep() {
    if (!this.ctx || !this.lowFilter || !this.track) return;
    const t = this.ctx.currentTime;
    const { rootMidi, scaleIntervals } = this.track;

    // Chord progression shifts every 8 steps
    const chordBar = Math.floor(this.stepIndex / 8) % 4;
    const chordRootShift = [0, 5, 7, 3][chordBar] ?? 0;

    // Warm pad chord on downbeats
    if (this.stepIndex % 4 === 0) {
      const chordNotes = [
        rootMidi + chordRootShift - 12,
        rootMidi + chordRootShift + (scaleIntervals[2] ?? 4) - 12,
        rootMidi + chordRootShift + (scaleIntervals[4] ?? 7) - 12,
      ];
      chordNotes.forEach((midi, idx) => {
        this.playTone(midiToHz(midi), t, 0.95, 'triangle', 0.14 / (idx * 0.25 + 1));
      });
    }

    // Melodic pluck note
    const scaleNote = scaleIntervals[this.stepIndex % scaleIntervals.length] ?? 0;
    const melodyMidi = rootMidi + chordRootShift + scaleNote;
    this.playTone(midiToHz(melodyMidi), t, 0.42, 'sine', 0.18);

    // Subtle soft bass pulse on beats 0 and 2
    if (this.stepIndex % 2 === 0) {
      const bassMidi = rootMidi + chordRootShift - 24;
      this.playTone(midiToHz(bassMidi), t, 0.28, 'sine', 0.22);
    }

    this.stepIndex += 1;
  }

  private playTone(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
  ) {
    if (!this.ctx || !this.lowFilter) return;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(env);
    env.connect(this.lowFilter);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private stopTimers() {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    if (this.progressTimer !== null) {
      window.clearInterval(this.progressTimer);
      this.progressTimer = null;
    }
  }

  dispose() {
    this.pause();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
