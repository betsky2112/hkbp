/**
 * Gentle Web Audio API instrumental synthesizer playing "Silent Night / Malam Kudus"
 * as a zero-dependency fallback when no custom MP3 file is supplied.
 */

interface NoteStep {
  freq: number;
  beats: number;
  bassFreq?: number;
}

// "Silent Night" in F major (frequencies in Hz), gentle 3/4 time (~72 BPM)
const MELODY_SEQUENCE: NoteStep[] = [
  { freq: 349.23, beats: 1.5, bassFreq: 174.61 }, // F4
  { freq: 392.0, beats: 0.5 }, // G4
  { freq: 349.23, beats: 1.0 }, // F4
  { freq: 293.66, beats: 3.0, bassFreq: 174.61 }, // D4

  { freq: 349.23, beats: 1.5, bassFreq: 174.61 }, // F4
  { freq: 392.0, beats: 0.5 }, // G4
  { freq: 349.23, beats: 1.0 }, // F4
  { freq: 293.66, beats: 3.0, bassFreq: 174.61 }, // D4

  { freq: 523.25, beats: 2.0, bassFreq: 196.0 }, // C5
  { freq: 523.25, beats: 1.0 }, // C5
  { freq: 440.0, beats: 3.0, bassFreq: 174.61 }, // A4

  { freq: 466.16, beats: 2.0, bassFreq: 116.54 }, // Bb4
  { freq: 466.16, beats: 1.0 }, // Bb4
  { freq: 349.23, beats: 3.0, bassFreq: 174.61 }, // F4

  { freq: 392.0, beats: 2.0, bassFreq: 116.54 }, // G4
  { freq: 392.0, beats: 1.0 }, // G4
  { freq: 466.16, beats: 1.5, bassFreq: 116.54 }, // Bb4
  { freq: 440.0, beats: 0.5 }, // A4
  { freq: 392.0, beats: 1.0 }, // G4

  { freq: 349.23, beats: 1.5, bassFreq: 174.61 }, // F4
  { freq: 392.0, beats: 0.5 }, // G4
  { freq: 349.23, beats: 1.0 }, // F4
  { freq: 293.66, beats: 3.0, bassFreq: 174.61 }, // D4
];

const BEAT_DURATION_SEC = 0.65;

export class CarolSynthPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private stepIndex = 0;
  private playing = false;

  public isPlaying(): boolean {
    return this.playing;
  }

  public start(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (!AudioCtx) {
      return false;
    }

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.18, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (this.playing) {
      return true;
    }

    this.playing = true;
    this.scheduleNext();
    return true;
  }

  public stop(): void {
    this.playing = false;
    if (this.timerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend();
    }
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }

  private scheduleNext(): void {
    if (!this.playing || !this.ctx || !this.masterGain) {
      return;
    }

    const step = MELODY_SEQUENCE[this.stepIndex % MELODY_SEQUENCE.length];
    this.stepIndex = (this.stepIndex + 1) % MELODY_SEQUENCE.length;

    const duration = step.beats * BEAT_DURATION_SEC;
    this.playTone(step.freq, duration, 0.42, 'sine');
    this.playTone(step.freq * 2, duration * 0.7, 0.06, 'triangle');

    if (step.bassFreq) {
      this.playTone(step.bassFreq, duration * 1.6, 0.22, 'sine');
    }

    this.timerId = window.setTimeout(() => {
      this.scheduleNext();
    }, duration * 1000);
  }

  private playTone(
    freq: number,
    durationSec: number,
    peakGain: number,
    type: OscillatorType,
  ): void {
    if (!this.ctx || !this.masterGain) {
      return;
    }

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(peakGain, now + 0.06);
    env.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.2, durationSec));

    osc.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + durationSec + 0.12);
  }
}
