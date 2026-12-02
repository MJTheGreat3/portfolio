import { afterEach, describe, expect, test } from 'vitest';
import { createAudio } from '@/lib/audio';

// Minimal stand-in for the Web Audio graph: records which sources were started and stopped.
class FakeCtx {
  started = 0;
  stopped = 0;
  currentTime = 0;
  state = 'running';
  destination = {};
  resume() { return Promise.resolve(); }
  createGain() {
    return { gain: { value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} }, connect() { return this; } };
  }
  createOscillator() {
    const ctx = this;
    return {
      type: 'sine', frequency: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} },
      connect() { return this; }, start() { ctx.started++; }, stop() { ctx.stopped++; }, onended: null as null | (() => void),
    };
  }
  createBufferSource() {
    const ctx = this;
    return { buffer: null, loop: false, connect() { return this; }, start() { ctx.started++; }, stop() { ctx.stopped++; }, onended: null };
  }
  createBuffer(_c: number, len: number) { return { getChannelData: () => new Float32Array(len) }; }
  createBiquadFilter() { return { type: 'lowpass', frequency: { value: 0 }, connect() { return this; } }; }
  get sampleRate() { return 8000; }
}

afterEach(() => localStorage.clear());

describe('createAudio', () => {
  test('play before unlock does nothing', () => {
    const ctx = new FakeCtx();
    const a = createAudio(() => ctx as unknown as AudioContext);
    a.play('glassTap');
    expect(ctx.started).toBe(0);
  });

  test('play after unlock starts a sound', () => {
    const ctx = new FakeCtx();
    const a = createAudio(() => ctx as unknown as AudioContext);
    a.unlock();
    a.play('glassTap');
    expect(ctx.started).toBeGreaterThan(0);
  });

  test('muted blocks play', () => {
    const ctx = new FakeCtx();
    const a = createAudio(() => ctx as unknown as AudioContext);
    a.unlock();
    a.setMuted(true);
    a.play('crtOn');
    expect(ctx.started).toBe(0);
  });

  test('mute choice persists across createAudio calls', () => {
    createAudio(() => new FakeCtx() as unknown as AudioContext).setMuted(true);
    expect(createAudio(() => new FakeCtx() as unknown as AudioContext).muted()).toBe(true);
  });

  test('stopAll stops active sounds', () => {
    const ctx = new FakeCtx();
    const a = createAudio(() => ctx as unknown as AudioContext);
    a.unlock();
    a.play('rain');
    a.stopAll();
    expect(ctx.stopped).toBe(ctx.started);
  });

  test('muting stops sounds already playing', () => {
    const ctx = new FakeCtx();
    const a = createAudio(() => ctx as unknown as AudioContext);
    a.unlock();
    a.play('rain');
    a.setMuted(true);
    expect(ctx.stopped).toBe(ctx.started);
  });
});
