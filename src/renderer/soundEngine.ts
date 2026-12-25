/**
 * Synthesized Web Audio API cartoon SFX + optional subtle haptics.
 * No external audio files required, works seamlessly offline inside Capacitor WebView.
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;
  private lastPopAt = 0;

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setValueAtTime(muted ? 0 : 1, this.ctx.currentTime);
    }
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  unlock(): void {
    if (this.muted || typeof window === 'undefined') {
      return;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) {
      return;
    }
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(
        this.muted ? 0 : 1,
        this.ctx.currentTime,
      );
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    delaySec = 0,
  ): void {
    if (
      this.muted ||
      !this.ctx ||
      !this.masterGain ||
      this.ctx.state !== 'running'
    ) {
      return;
    }
    const now = this.ctx.currentTime + delaySec;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, freqEnd),
      now + durationSec,
    );

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  private vibrate(pattern: number | number[]): void {
    if (this.muted || typeof navigator === 'undefined') {
      return;
    }
    try {
      navigator.vibrate?.(pattern);
    } catch {
      // Ignore unsupported vibration APIs
    }
  }

  playDeploy(): void {
    this.unlock();
    this.playTone(320, 620, 0.11, 'triangle', 0.14);
    this.playTone(540, 780, 0.08, 'sine', 0.08, 0.04);
    this.vibrate(14);
  }

  playLickPop(): void {
    const now = performance.now();
    // Throttle rapid simultaneous pops so multi-puppy eating stays crisp
    if (now - this.lastPopAt < 52) {
      return;
    }
    this.lastPopAt = now;
    const pitchJitter = 0.92 + Math.random() * 0.24;
    this.playTone(420 * pitchJitter, 860 * pitchJitter, 0.055, 'sine', 0.075);
  }

  playCelebrate(): void {
    this.playTone(523.25, 587.33, 0.09, 'triangle', 0.12, 0);
    this.playTone(659.25, 783.99, 0.11, 'triangle', 0.12, 0.07);
    this.playTone(783.99, 1046.5, 0.18, 'sine', 0.13, 0.14);
    this.vibrate([18, 28, 22]);
  }

  playWin(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, freq * 1.03, 0.22, 'triangle', 0.12, i * 0.085);
    });
    this.vibrate([30, 40, 30, 40, 80]);
  }

  playGameOver(): void {
    this.playTone(392, 349, 0.18, 'sawtooth', 0.08, 0);
    this.playTone(330, 261.6, 0.26, 'sawtooth', 0.08, 0.18);
    this.playTone(220, 146.8, 0.38, 'triangle', 0.11, 0.38);
    this.vibrate([60, 50, 100]);
  }
}
