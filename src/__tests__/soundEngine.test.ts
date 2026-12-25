import { afterEach, describe, expect, it, vi } from 'vitest';
import { SoundEngine } from '../renderer/soundEngine';

function audioParam() {
  return {
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  };
}

class FakeAudioContext {
  static instances: FakeAudioContext[] = [];
  currentTime = 10;
  state = 'running';
  destination = {};
  gains: Array<{
    gain: ReturnType<typeof audioParam>;
    connect: ReturnType<typeof vi.fn>;
  }> = [];
  oscillators: Array<{
    frequency: ReturnType<typeof audioParam>;
    type: string;
    connect: ReturnType<typeof vi.fn>;
    start: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>;
  }> = [];
  resume = vi.fn().mockResolvedValue(undefined);

  constructor() {
    FakeAudioContext.instances.push(this);
  }

  createGain() {
    const node = { gain: audioParam(), connect: vi.fn() };
    this.gains.push(node);
    return node;
  }

  createOscillator() {
    const node = {
      frequency: audioParam(),
      type: '',
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    };
    this.oscillators.push(node);
    return node;
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
  FakeAudioContext.instances = [];
});

describe('SoundEngine mute', () => {
  it('gates active and delayed tones through one gain and restores it on unmute', () => {
    const vibrate = vi.fn();
    vi.stubGlobal('window', { AudioContext: FakeAudioContext });
    vi.stubGlobal('navigator', { vibrate });
    const sound = new SoundEngine();
    sound.unlock();
    const ctx = FakeAudioContext.instances[0];
    const master = ctx.gains[0];
    sound.playWin();

    expect(master.connect).toHaveBeenCalledWith(ctx.destination);
    expect(ctx.oscillators).toHaveLength(5);
    expect(ctx.oscillators[4].start).toHaveBeenCalledWith(10 + 4 * 0.085);
    ctx.oscillators.forEach((osc, i) => {
      expect(osc.connect).toHaveBeenCalledWith(ctx.gains[i + 1]);
      expect(ctx.gains[i + 1].connect).toHaveBeenCalledWith(master);
    });

    ctx.currentTime = 10.1;
    expect(sound.toggleMute()).toBe(true);
    expect(master.gain.setValueAtTime).toHaveBeenLastCalledWith(0, 10.1);
    sound.playDeploy();
    expect(ctx.oscillators).toHaveLength(5);
    expect(vibrate).toHaveBeenCalledTimes(1);

    ctx.currentTime = 10.2;
    sound.setMuted(false);
    expect(master.gain.setValueAtTime).toHaveBeenLastCalledWith(1, 10.2);
    sound.playDeploy();
    expect(ctx.oscillators).toHaveLength(7);
    expect(ctx.gains[6].connect).toHaveBeenCalledWith(master);
    expect(vibrate).toHaveBeenCalledTimes(2);
  });

  it('keeps context creation lazy and handles muting before unlock', () => {
    vi.stubGlobal('window', { AudioContext: FakeAudioContext });
    const sound = new SoundEngine();
    sound.setMuted(true);
    sound.unlock();
    sound.playDeploy();
    expect(FakeAudioContext.instances).toHaveLength(0);
    expect(sound.isMuted()).toBe(true);

    expect(sound.toggleMute()).toBe(false);
    expect(FakeAudioContext.instances).toHaveLength(0);
    sound.unlock();
    const ctx = FakeAudioContext.instances[0];
    expect(ctx.gains[0].gain.setValueAtTime).toHaveBeenCalledWith(1, 10);
    sound.unlock();
    expect(FakeAudioContext.instances).toHaveLength(1);
  });
});
