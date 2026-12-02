import { safeGet, safeSet } from './storage';

export type SoundName = 'crtOn' | 'keyTick' | 'glassTap' | 'whoosh' | 'rain';
export type Audio = {
  unlock(): void;
  play(n: SoundName): void;
  stopAll(): void;
  setMuted(m: boolean): void;
  muted(): boolean;
};

type Source = Pick<AudioScheduledSourceNode, 'stop' | 'onended'>;

const KEY = 'matt.muted';
const VOLUME = 0.12;

// All sounds are synthesised, so there are no audio files to license.
export function createAudio(ctxFactory: () => AudioContext = () => new AudioContext()): Audio {
  let ctx: AudioContext | null = null;
  let isMuted = safeGet(KEY) === '1';
  const live = new Set<Source>();

  const track = (s: Source) => {
    live.add(s);
    s.onended = () => live.delete(s);
  };

  function tone(freq: number, endFreq: number, dur: number, type: OscillatorType, vol = VOLUME) {
    const c = ctx!;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(endFreq, c.currentTime + dur);
    g.gain.setValueAtTime(vol, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur);
    track(o);
  }

  function noise(dur: number, cutoff: number, loop: boolean, vol: number) {
    const c = ctx!;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = loop;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = cutoff;
    const g = c.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(c.destination);
    src.start();
    track(src);
  }

  const sounds: Record<SoundName, () => void> = {
    crtOn: () => { tone(60, 50, 1.2, 'sawtooth', VOLUME * 0.6); tone(15000, 14000, 0.6, 'sine', VOLUME * 0.2); },
    keyTick: () => tone(1800, 900, 0.03, 'square', VOLUME * 0.25),
    glassTap: () => tone(2400, 1600, 0.12, 'sine', VOLUME * 0.5),
    whoosh: () => noise(0.35, 900, false, VOLUME * 0.5),
    rain: () => noise(2, 1400, true, VOLUME * 0.35),
  };

  const stopAll = () => {
    for (const s of live) s.stop();
    live.clear();
  };

  return {
    unlock() {
      if (!ctx) ctx = ctxFactory();
      void ctx.resume();
    },
    play(n) {
      if (!ctx || isMuted) return;
      sounds[n]();
    },
    stopAll,
    setMuted(m) {
      isMuted = m;
      safeSet(KEY, m ? '1' : '0');
      if (m) stopAll();
    },
    muted: () => isMuted,
  };
}
