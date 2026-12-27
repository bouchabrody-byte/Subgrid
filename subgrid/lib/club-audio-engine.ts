import {
  CLUB_BPM_DEFAULT,
  CLUB_BPM_MAX,
  CLUB_BPM_MIN,
  CLUB_LOOP_SECONDS,
  CLUB_LOOP_URL,
} from "@/lib/club-track";
import { noteMs } from "@/lib/timing";

export {
  CLUB_BPM_DEFAULT,
  CLUB_BPM_MAX,
  CLUB_BPM_MIN,
  CLUB_DROP_SECONDS,
  CLUB_LOOP_SECONDS,
  CLUB_LOOP_URL,
  CLUB_TRACK_KEY,
  CLUB_TRACK_TITLE,
} from "@/lib/club-track";

export const CLUB_MASTER_LEVEL = 0.92;
export const CLUB_VOLUME_DEFAULT = 0.88;
export const CLUB_SWING = 0.56;
export const CLUB_LOOP_FADE = 0.02;

export type Vowel = "uh" | "ah" | "eh" | "ey" | "oh";
export type VocalChop = {
  step: number;
  len: 1 | 2;
  vowel: Vowel;
  note: number;
  vel: number;
  glideFrom?: number;
};

export const FORMANTS: Record<Vowel, { f: [number, number, number]; q: [number, number, number]; g: [number, number, number] }> = {
  uh: { f: [640, 1220, 2550], q: [9, 11, 13], g: [1.0, 0.58, 0.28] },
  ah: { f: [780, 1180, 2680], q: [8, 10, 13], g: [1.0, 0.66, 0.32] },
  eh: { f: [560, 1920, 2620], q: [9, 12, 13], g: [1.0, 0.55, 0.28] },
  ey: { f: [500, 2080, 2750], q: [9, 12, 14], g: [1.0, 0.62, 0.34] },
  oh: { f: [600, 900, 2580], q: [9, 10, 13], g: [1.0, 0.68, 0.26] },
};

const EB4 = 311.127;
const GB4 = 369.994;
const AB4 = 415.305;
const BB4 = 466.164;

export const VOCAL_PATTERN: VocalChop[] = [
  { step: 2, len: 1, vowel: "ey", note: EB4, vel: 0.94 },
  { step: 6, len: 1, vowel: "ah", note: GB4, vel: 0.88 },
  { step: 10, len: 1, vowel: "ey", note: BB4, vel: 0.96, glideFrom: GB4 },
  { step: 14, len: 1, vowel: "oh", note: AB4, vel: 0.84 },
  { step: 18, len: 1, vowel: "ah", note: BB4, vel: 0.92 },
  { step: 22, len: 1, vowel: "ey", note: AB4, vel: 0.86 },
  { step: 26, len: 1, vowel: "oh", note: EB4, vel: 0.9, glideFrom: AB4 },
  { step: 30, len: 1, vowel: "uh", note: GB4, vel: 0.8 },
  { step: 34, len: 1, vowel: "ey", note: EB4, vel: 0.93 },
  { step: 38, len: 1, vowel: "ah", note: AB4, vel: 0.9 },
  { step: 42, len: 1, vowel: "ey", note: BB4, vel: 0.98, glideFrom: AB4 },
  { step: 46, len: 1, vowel: "oh", note: GB4, vel: 0.84 },
  { step: 50, len: 1, vowel: "ah", note: AB4, vel: 0.9 },
  { step: 54, len: 1, vowel: "ey", note: BB4, vel: 0.88 },
  { step: 58, len: 1, vowel: "oh", note: EB4, vel: 0.82, glideFrom: BB4 },
  { step: 62, len: 1, vowel: "uh", note: GB4, vel: 0.76 },
];

export type ClubLevels = {
  kick: number;
  low: number;
  mid: number;
  high: number;
  energy: number;
};

export type BeatEvent = {
  step: number;
  beat: number;
  bar: number;
  time: number;
  isKick: boolean;
};

export type ClubEngineOptions = {
  bpm?: number;
  onBeat?: (e: BeatEvent) => void;
  onStateChange?: (s: "playing" | "stopped") => void;
};

const EB1 = 38.891;
const EB2 = 77.782;
const GB2 = 92.499;
const AB2 = 103.826;
const BB2 = 116.541;
const DB3 = 138.591;
const EB3 = 155.563;
const STAB_MIN7 = [EB4, GB4, BB4, 554.365];
const STAB_MIN9 = [EB4, GB4, BB4, 554.365, 698.456];

type BassHit = {
  step: number;
  hz: number;
  glideFrom?: number;
  glideTo?: number;
};

const KICK = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
const OPEN_HAT = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0];
const CLAP = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0];
const SHAKER_VEL = [0.16, 0.08, 0.22, 0.09, 0.13, 0.08, 0.24, 0.1, 0.16, 0.08, 0.22, 0.09, 0.13, 0.08, 0.26, 0.11];

const BASS_HITS: BassHit[] = [
  { step: 2, hz: EB2 },
  { step: 3, hz: EB3 },
  { step: 6, hz: GB2 },
  { step: 7, hz: EB2 },
  { step: 10, hz: BB2 },
  { step: 11, hz: EB3 },
  { step: 14, hz: AB2 },
  { step: 15, hz: EB2, glideTo: GB2 },
  { step: 18, hz: EB3 },
  { step: 19, hz: EB2 },
  { step: 22, hz: BB2 },
  { step: 23, hz: AB2 },
  { step: 26, hz: EB2 },
  { step: 27, hz: DB3 },
  { step: 29, hz: BB2 },
  { step: 30, hz: AB2, glideTo: BB2 },
  { step: 31, hz: EB3 },
  { step: 33, hz: EB2 },
  { step: 34, hz: EB3 },
  { step: 38, hz: GB2 },
  { step: 39, hz: BB2 },
  { step: 41, hz: EB2 },
  { step: 42, hz: EB3 },
  { step: 46, hz: AB2 },
  { step: 47, hz: BB2, glideTo: EB3 },
  { step: 50, hz: EB2 },
  { step: 51, hz: EB3 },
  { step: 54, hz: BB2 },
  { step: 55, hz: GB2, glideTo: AB2 },
  { step: 58, hz: EB2 },
  { step: 59, hz: EB3 },
];

const STAB_STEPS = [
  { step: 6, chord: STAB_MIN7 },
  { step: 14, chord: STAB_MIN9 },
  { step: 22, chord: STAB_MIN7 },
  { step: 30, chord: STAB_MIN9 },
  { step: 38, chord: STAB_MIN7 },
  { step: 46, chord: STAB_MIN9 },
  { step: 54, chord: STAB_MIN7 },
];

function clampBpm(value: number): number {
  if (!Number.isFinite(value)) return CLUB_BPM_DEFAULT;
  return Math.min(CLUB_BPM_MAX, Math.max(CLUB_BPM_MIN, Math.round(value)));
}

function makeTanhCurve(k: number, n = 2048): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(n);
  const denom = Math.tanh(k);
  for (let i = 0; i < n; i += 1) {
    const x = (i * 2) / (n - 1) - 1;
    curve[i] = Math.tanh(k * x) / denom;
  }
  return curve;
}

function makeRoomIR(ctx: AudioContext, seconds = 0.48, decay = 4.8): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const ir = ctx.createBuffer(2, len, ctx.sampleRate);
  const pre = Math.floor(ctx.sampleRate * 0.007);
  for (let ch = 0; ch < 2; ch += 1) {
    const d = ir.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i += 1) {
      const t = i / len;
      const n = Math.random() * 2 - 1;
      lp += 0.3 * (n - lp);
      d[i] = i < pre ? 0 : lp * Math.pow(1 - t, decay);
    }
  }
  return ir;
}

function decodeAudioData(ctx: AudioContext, data: ArrayBuffer): Promise<AudioBuffer> {
  return new Promise((resolve, reject) => {
    const result = ctx.decodeAudioData(data, resolve, reject);
    if (result && typeof result.then === "function") void result.then(resolve, reject);
  });
}

function assertVocalSpacing(): void {
  const sorted = [...VOCAL_PATTERN].sort((a, b) => a.step - b.step);
  for (let i = 0; i < sorted.length - 1; i += 1) {
    const current = sorted[i]!;
    const next = sorted[i + 1]!;
    if (next.step - current.step < current.len) {
      throw new Error("Vocal chops overlap");
    }
  }
}

export function isWebAudioSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.AudioContext || (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext);
}

export class ClubAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private voiceBus: GainNode | null = null;
  private duck: GainNode | null = null;
  private delay: DelayNode | null = null;
  private echoDelay: DelayNode | null = null;
  private noise: AudioBuffer | null = null;
  private kickBus: GainNode | null = null;
  private kickClip: WaveShaperNode | null = null;
  private subLP: BiquadFilterNode | null = null;
  private midDrive: WaveShaperNode | null = null;
  private volumeGain: GainNode | null = null;
  private sampleFade: GainNode | null = null;
  private sampleGain: GainNode | null = null;
  private loopBuffer: AudioBuffer | null = null;
  private loopLoad: Promise<AudioBuffer | null> | null = null;
  private loopSource: AudioBufferSourceNode | null = null;
  private loopStartedAt = 0;
  private loopOffset = 0;
  private usingSample = false;
  private vocalBp: BiquadFilterNode[] = [];
  private vocalGains: GainNode[] = [];
  private vocalGate: GainNode | null = null;
  private vocalDuck: GainNode | null = null;
  private voiceWave: PeriodicWave | null = null;
  private lfos: OscillatorNode[] = [];
  private volume = CLUB_VOLUME_DEFAULT;
  private bpm: number;
  private playing = false;
  private step = 0;
  private bar = 0;
  private nextStepTime = 0;
  private timer: number | null = null;
  private beatQueue: BeatEvent[] = [];
  private beatTimer: number | null = null;
  private sources: AudioScheduledSourceNode[] = [];
  private freq = new Uint8Array(64);
  private peaks = { kick: 0.2, low: 0.2, mid: 0.2, high: 0.2, energy: 0.2 };
  private readonly onBeat?: (e: BeatEvent) => void;
  private readonly onStateChange?: (s: "playing" | "stopped") => void;

  constructor(options: ClubEngineOptions = {}) {
    this.bpm = clampBpm(options.bpm ?? CLUB_BPM_DEFAULT);
    this.onBeat = options.onBeat;
    this.onStateChange = options.onStateChange;
  }

  get frequencyBinCount(): number {
    return this.analyser?.frequencyBinCount ?? 64;
  }

  unlock(): void {
    if (!isWebAudioSupported()) return;
    if (!this.ctx) this.build();
    if (this.ctx && this.ctx.state === "suspended") void this.ctx.resume();
    void this.loadLoop();
  }

  async play(): Promise<void> {
    this.unlock();
    if (!this.ctx || !this.master) throw new Error("Audio unavailable");
    if (this.ctx.state === "suspended") await this.ctx.resume();
    const buffer = await this.loadLoop();
    const now = this.ctx.currentTime;
    this.stopLoopSource(now);
    this.playing = true;
    this.step = 0;
    this.bar = 0;
    this.nextStepTime = now + 0.02;
    if (buffer && this.sampleFade && this.sampleGain) {
      this.usingSample = true;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(0.0001, now);
      this.sampleGain.gain.setValueAtTime(this.volume, now);
      this.sampleFade.gain.cancelScheduledValues(now);
      this.sampleFade.gain.setValueAtTime(0.0001, now);
      this.sampleFade.gain.linearRampToValueAtTime(1, now + CLUB_LOOP_FADE);
      this.startLoop(buffer, now);
    } else {
      this.usingSample = false;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(0.0001, now);
      this.master.gain.linearRampToValueAtTime(CLUB_MASTER_LEVEL, now + CLUB_LOOP_FADE);
    }
    this.startScheduler();
    this.onStateChange?.("playing");
  }

  async pause(): Promise<void> {
    await this.fadeOutAndStop(20);
  }

  async fadeOutAndStop(ms = 20): Promise<void> {
    if (!this.ctx || !this.master) {
      this.playing = false;
      this.onStateChange?.("stopped");
      return;
    }
    const now = this.ctx.currentTime;
    const fade = Math.max(CLUB_LOOP_FADE, ms / 1000);
    if (this.usingSample && this.sampleFade) {
      this.sampleFade.gain.cancelScheduledValues(now);
      this.sampleFade.gain.setValueAtTime(this.sampleFade.gain.value, now);
      this.sampleFade.gain.linearRampToValueAtTime(0.0001, now + fade);
    } else {
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(this.master.gain.value, now);
      this.master.gain.linearRampToValueAtTime(0.0001, now + fade);
    }
    this.playing = false;
    this.stopScheduler();
    window.setTimeout(() => {
      this.stopLoopSource(this.ctx?.currentTime ?? 0);
      this.stopVoices(this.ctx?.currentTime ?? 0);
    }, fade * 1000 + 20);
    this.step = 0;
    this.onStateChange?.("stopped");
  }

  setBpm(bpm: number): void {
    this.bpm = clampBpm(bpm);
    if (this.ctx && this.loopSource) {
      this.loopOffset = this.getLoopTime();
      this.loopStartedAt = this.ctx.currentTime;
      this.loopSource.playbackRate.setTargetAtTime(this.bpm / CLUB_BPM_DEFAULT, this.ctx.currentTime, 0.04);
    }
    if (this.ctx && this.delay) {
      const seconds = noteMs(this.bpm, 8, "dotted") / 1000;
      this.delay.delayTime.setTargetAtTime(seconds, this.ctx.currentTime, 0.05);
      this.echoDelay?.delayTime.setTargetAtTime(seconds, this.ctx.currentTime, 0.05);
    }
  }

  setVolume(v: number): void {
    this.volume = Math.min(1, Math.max(0, Number.isFinite(v) ? v : CLUB_VOLUME_DEFAULT));
    if (!this.ctx) return;
    if (this.volumeGain) this.volumeGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
    if (this.sampleGain) this.sampleGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
  }

  getVolume(): number {
    return this.volume;
  }

  getBpm(): number {
    return this.bpm;
  }

  getLoopTime(): number {
    if (!this.playing || !this.usingSample || !this.ctx) return -1;
    const rate = this.loopSource?.playbackRate.value ?? this.bpm / CLUB_BPM_DEFAULT;
    const elapsed = this.loopOffset + (this.ctx.currentTime - this.loopStartedAt) * rate;
    const wrapped = elapsed % CLUB_LOOP_SECONDS;
    return wrapped < 0 ? wrapped + CLUB_LOOP_SECONDS : wrapped;
  }

  getStepDuration(): number {
    return 15 / this.bpm;
  }

  getSwungStepDuration(step: number): number {
    const pair = this.getStepDuration() * 2;
    return step % 2 === 0 ? pair * CLUB_SWING : pair * (1 - CLUB_SWING);
  }

  getFrequencyData(target: Uint8Array): void {
    if (!this.analyser) {
      target.fill(0);
      return;
    }
    this.analyser.getByteFrequencyData(target as Uint8Array<ArrayBuffer>);
  }

  getLevels(): ClubLevels {
    if (!this.playing || !this.analyser || !this.ctx) {
      return { kick: 0, low: 0, mid: 0, high: 0, energy: 0 };
    }
    this.analyser.getByteFrequencyData(this.freq);
    const nyquist = this.ctx.sampleRate / 2;
    const binHz = nyquist / this.freq.length;
    const band = (from: number, to: number) => {
      const start = Math.max(0, Math.floor(from / binHz));
      const end = Math.min(this.freq.length - 1, Math.ceil(to / binHz));
      let sum = 0;
      let count = 0;
      for (let i = start; i <= end; i += 1) {
        sum += this.freq[i] ?? 0;
        count += 1;
      }
      return count ? sum / count / 255 : 0;
    };
    const raw = {
      kick: band(30, 120),
      low: band(30, 120),
      mid: band(120, 2000),
      high: band(2000, 12000),
      energy: band(30, 12000),
    };
    const norm = (key: keyof typeof raw) => {
      this.peaks[key] = Math.max(raw[key], this.peaks[key] * 0.96);
      return Math.min(1, raw[key] / Math.max(0.08, this.peaks[key]));
    };
    return {
      kick: norm("kick"),
      low: norm("low"),
      mid: norm("mid"),
      high: norm("high"),
      energy: norm("energy"),
    };
  }

  async dispose(): Promise<void> {
    this.playing = false;
    this.stopScheduler();
    this.stopLoopSource(this.ctx?.currentTime ?? 0);
    this.stopVoices(this.ctx?.currentTime ?? 0);
    for (const lfo of this.lfos) {
      try {
        lfo.stop();
        lfo.disconnect();
      } catch {
        /* already stopped */
      }
    }
    this.lfos = [];
    if (this.ctx) await this.ctx.close().catch(() => undefined);
    this.ctx = null;
  }

  private build(): void {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctor();
    this.ctx = ctx;

    assertVocalSpacing();

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -11;
    compressor.knee.value = 6;
    compressor.ratio.value = 7;
    compressor.attack.value = 0.002;
    compressor.release.value = 0.1;

    const master = ctx.createGain();
    master.gain.value = 0.0001;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.75;

    const masterShaper = ctx.createWaveShaper();
    masterShaper.curve = makeTanhCurve(1.45);
    masterShaper.oversample = "4x";
    const volumeGain = ctx.createGain();
    volumeGain.gain.value = this.volume;

    const voiceBus = ctx.createGain();
    voiceBus.gain.value = 1;
    voiceBus.connect(masterShaper);
    masterShaper.connect(compressor);
    compressor.connect(volumeGain);
    volumeGain.connect(master);
    master.connect(analyser);
    analyser.connect(ctx.destination);

    const duck = ctx.createGain();
    duck.gain.value = 1;
    duck.connect(voiceBus);

    const kickBus = ctx.createGain();
    kickBus.gain.value = 1.08;
    const kickClip = ctx.createWaveShaper();
    kickClip.curve = makeTanhCurve(3.2);
    kickClip.oversample = "4x";
    kickBus.connect(kickClip);
    kickClip.connect(voiceBus);

    const subLP = ctx.createBiquadFilter();
    subLP.type = "lowpass";
    subLP.frequency.value = 110;
    subLP.Q.value = 0.7;
    subLP.connect(duck);

    const midDrive = ctx.createWaveShaper();
    midDrive.curve = makeTanhCurve(2.8);
    midDrive.oversample = "4x";
    midDrive.connect(duck);

    this.buildVocals(ctx, voiceBus);

    const delay = ctx.createDelay(1.5);
    delay.delayTime.value = noteMs(this.bpm, 8, "dotted") / 1000;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.28;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = "lowpass";
    delayFilter.frequency.value = 4800;
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    delay.connect(delayFilter);
    delayFilter.connect(feedback);
    feedback.connect(delay);
    delayFilter.connect(wet);
    wet.connect(voiceBus);

    const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    let seed = 128;
    for (let i = 0; i < data.length; i += 1) {
      seed = (seed * 16807) % 2147483647;
      data[i] = (seed / 2147483647) * 2 - 1;
    }

    this.master = master;
    this.analyser = analyser;
    this.voiceBus = voiceBus;
    this.duck = duck;
    this.delay = delay;
    this.noise = noise;
    this.kickBus = kickBus;
    this.kickClip = kickClip;
    this.subLP = subLP;
    this.midDrive = midDrive;
    this.volumeGain = volumeGain;
    this.freq = new Uint8Array(analyser.frequencyBinCount);

    const sampleFade = ctx.createGain();
    sampleFade.gain.value = 0.0001;
    const sampleGain = ctx.createGain();
    sampleGain.gain.value = this.volume;
    sampleFade.connect(sampleGain);
    sampleGain.connect(analyser);
    this.sampleFade = sampleFade;
    this.sampleGain = sampleGain;
  }

  private async loadLoop(): Promise<AudioBuffer | null> {
    if (this.loopBuffer) return this.loopBuffer;
    if (!this.ctx) return null;
    if (!this.loopLoad) {
      const ctx = this.ctx;
      this.loopLoad = fetch(CLUB_LOOP_URL)
        .then((response) => {
          if (!response.ok) throw new Error("Club loop unavailable");
          return response.arrayBuffer();
        })
        .then((data) => decodeAudioData(ctx, data.slice(0)))
        .then((buffer) => {
          this.loopBuffer = buffer;
          return buffer;
        })
        .catch(() => null);
    }
    return this.loopLoad;
  }

  private startLoop(buffer: AudioBuffer, time: number): void {
    if (!this.ctx || !this.sampleFade) return;
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = 0;
    source.loopEnd = Math.min(buffer.duration, CLUB_LOOP_SECONDS);
    source.playbackRate.value = this.bpm / CLUB_BPM_DEFAULT;
    source.connect(this.sampleFade);
    source.start(time);
    this.loopSource = source;
    this.loopStartedAt = time;
    this.loopOffset = 0;
  }

  private stopLoopSource(when: number): void {
    if (!this.loopSource) return;
    try {
      this.loopSource.stop(when);
    } catch {
      /* already stopped */
    }
    try {
      this.loopSource.disconnect();
    } catch {
      /* already disconnected */
    }
    this.loopSource = null;
  }

  private buildVocals(ctx: AudioContext, voiceBus: GainNode): void {
    const harmonics = 24;
    const real = new Float32Array(harmonics);
    const imag = new Float32Array(harmonics);
    for (let k = 1; k < harmonics; k += 1) imag[k] = 1 / k ** 1.35;
    this.voiceWave = ctx.createPeriodicWave(real, imag);

    const vowelSum = ctx.createGain();
    this.vocalBp = [];
    this.vocalGains = [];
    for (let i = 0; i < 3; i += 1) {
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      const g = ctx.createGain();
      bp.connect(g);
      g.connect(vowelSum);
      this.vocalBp.push(bp);
      this.vocalGains.push(g);
    }
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 260;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 6800;
    const gate = ctx.createGain();
    gate.gain.value = 0.0001;
    const duck = ctx.createGain();
    duck.gain.value = 0.94;
    vowelSum.connect(hp);
    hp.connect(lp);
    lp.connect(gate);
    gate.connect(duck);
    duck.connect(voiceBus);

    const chorusWet = ctx.createGain();
    chorusWet.gain.value = 0.36;
    const makeChorus = (base: number, pan: number, sign: number) => {
      const delay = ctx.createDelay(0.05);
      delay.delayTime.value = base;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.36;
      const depth = ctx.createGain();
      depth.gain.value = sign * 0.0034;
      lfo.connect(depth);
      depth.connect(delay.delayTime);
      const panner = ctx.createStereoPanner();
      panner.pan.value = pan;
      gate.connect(delay);
      delay.connect(panner);
      panner.connect(chorusWet);
      lfo.start();
      this.lfos.push(lfo);
    };
    makeChorus(0.01, -0.62, 1);
    makeChorus(0.016, 0.62, -1);
    chorusWet.connect(voiceBus);

    const convolver = ctx.createConvolver();
    convolver.buffer = makeRoomIR(ctx);
    const verbLP = ctx.createBiquadFilter();
    verbLP.type = "lowpass";
    verbLP.frequency.value = 5200;
    const verbWet = ctx.createGain();
    verbWet.gain.value = 0.2;
    gate.connect(convolver);
    convolver.connect(verbLP);
    verbLP.connect(verbWet);
    verbWet.connect(voiceBus);

    const echoDelay = ctx.createDelay(1.5);
    echoDelay.delayTime.value = noteMs(this.bpm, 8, "dotted") / 1000;
    const echoHP = ctx.createBiquadFilter();
    echoHP.type = "highpass";
    echoHP.frequency.value = 380;
    const echoLP = ctx.createBiquadFilter();
    echoLP.type = "lowpass";
    echoLP.frequency.value = 4200;
    const echoFeedback = ctx.createGain();
    echoFeedback.gain.value = 0.3;
    const echoWet = ctx.createGain();
    echoWet.gain.value = 0.3;
    const merger = ctx.createChannelMerger(2);
    const rightTap = ctx.createDelay(0.05);
    rightTap.delayTime.value = 0.012;
    gate.connect(echoDelay);
    echoDelay.connect(echoHP);
    echoHP.connect(echoLP);
    echoLP.connect(echoFeedback);
    echoFeedback.connect(echoDelay);
    echoLP.connect(merger, 0, 0);
    echoLP.connect(rightTap);
    rightTap.connect(merger, 0, 1);
    merger.connect(echoWet);
    echoWet.connect(voiceBus);

    this.vocalGate = gate;
    this.vocalDuck = duck;
    this.echoDelay = echoDelay;
  }

  private startScheduler(): void {
    this.stopScheduler();
    this.timer = window.setInterval(() => this.schedule(), 25);
    this.beatTimer = window.setInterval(() => this.flushBeats(), 16);
    this.schedule();
  }

  private stopScheduler(): void {
    if (this.timer != null) window.clearInterval(this.timer);
    if (this.beatTimer != null) window.clearInterval(this.beatTimer);
    this.timer = null;
    this.beatTimer = null;
    this.beatQueue = [];
  }

  private schedule(): void {
    if (!this.playing || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.nextStepTime < now - 0.2) this.nextStepTime = now + 0.05;
    while (this.nextStepTime < now + 0.1) {
      this.scheduleStep(this.step, this.nextStepTime);
      this.nextStepTime += this.usingSample ? this.getStepDuration() : this.getSwungStepDuration(this.step);
      this.step += 1;
      if (this.step >= 16) {
        this.step = 0;
        this.bar += 1;
      }
    }
  }

  private scheduleStep(step: number, time: number): void {
    const isKick = KICK[step] === 1;
    const barInCycle = this.bar % 4;
    const cycleStep = barInCycle * 16 + step;
    if (!this.usingSample) {
      if (isKick) this.playKick(time);
      for (const hit of BASS_HITS) if (hit.step === cycleStep) this.playBass(hit, time, step);
      this.playShaker(time, SHAKER_VEL[step] ?? 0.08);
      if (OPEN_HAT[step]) this.playOpenHat(time);
      if (CLAP[step]) {
        this.playClap(time);
        this.playSnare(time, 0.28);
      }
      for (const stab of STAB_STEPS) if (stab.step === cycleStep) this.playStab(time, stab.chord);
      if (cycleStep >= 56) {
        const rollVel = 0.16 + ((cycleStep - 56) / 7) * 0.28;
        this.playSnare(time, rollVel);
        if (cycleStep === 56) this.playRiser(time);
      }
      for (const chop of VOCAL_PATTERN) if (chop.step === cycleStep) this.playVocalChop(chop, time);
    }
    this.beatQueue.push({
      step,
      beat: Math.floor(step / 4),
      bar: this.bar,
      time,
      isKick,
    });
  }

  private flushBeats(): void {
    if (!this.ctx || !this.onBeat) return;
    const now = this.ctx.currentTime;
    while (this.beatQueue.length && this.beatQueue[0]!.time <= now) {
      this.onBeat(this.beatQueue.shift()!);
    }
  }

  private track(node: AudioScheduledSourceNode): void {
    this.sources.push(node);
    node.onended = () => {
      this.sources = this.sources.filter((item) => item !== node);
      try {
        node.disconnect();
      } catch {
        /* already disconnected */
      }
    };
  }

  private stopVoices(when: number): void {
    for (const node of this.sources) {
      try {
        node.stop(when);
      } catch {
        /* already stopped */
      }
    }
    this.sources = [];
  }

  private playKick(time: number): void {
    if (!this.ctx || !this.kickBus || !this.voiceBus || !this.duck || !this.noise) return;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(180, time);
    osc.frequency.exponentialRampToValueAtTime(48, time + 0.032);
    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(0.0001, time);
    amp.gain.exponentialRampToValueAtTime(1.12, time + 0.0015);
    amp.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
    osc.connect(amp);
    amp.connect(this.kickBus);
    osc.start(time);
    osc.stop(time + 0.18);
    this.track(osc);

    const click = this.ctx.createBufferSource();
    click.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 3600;
    bp.Q.value = 1.2;
    const clickGain = this.ctx.createGain();
    clickGain.gain.setValueAtTime(0.56, time);
    clickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.007);
    click.connect(bp);
    bp.connect(clickGain);
    clickGain.connect(this.voiceBus);
    click.start(time);
    click.stop(time + 0.01);
    this.track(click);

    const recover = 0.52 * (60 / this.bpm);
    this.duck.gain.cancelScheduledValues(time);
    this.duck.gain.setTargetAtTime(0.12, time, 0.006);
    this.duck.gain.setTargetAtTime(1, time + 0.006, recover / 3);
    if (this.vocalDuck) {
      this.vocalDuck.gain.cancelScheduledValues(time);
      this.vocalDuck.gain.setTargetAtTime(0.52, time, 0.006);
      this.vocalDuck.gain.setTargetAtTime(0.94, time + 0.006, recover / 3);
    }
  }

  private playBass(hit: BassHit, time: number, step: number): void {
    if (!this.ctx || !this.subLP || !this.midDrive || !this.duck) return;
    const dur = Math.min(0.1, this.getSwungStepDuration(step) * 0.88);
    const startHz = hit.glideFrom ?? hit.hz;
    const endHz = hit.glideTo ?? hit.hz;
    const subHz = hit.hz >= EB2 ? Math.max(EB1, hit.hz / 2) : hit.hz;

    this.playSineVoice(subHz, time, dur * 1.2, 0.82, this.subLP, hit.glideTo ? hit.glideTo / 2 : undefined);

    const carrier = this.ctx.createOscillator();
    carrier.type = "triangle";
    carrier.frequency.setValueAtTime(startHz, time);
    if (endHz !== startHz) carrier.frequency.exponentialRampToValueAtTime(endHz, time + dur);

    const ratio = hit.hz >= EB3 ? 3 : 2;
    const modulator = this.ctx.createOscillator();
    modulator.type = "sine";
    modulator.frequency.setValueAtTime(startHz * ratio, time);
    if (endHz !== startHz) modulator.frequency.exponentialRampToValueAtTime(endHz * ratio, time + dur);
    const modGain = this.ctx.createGain();
    modGain.gain.setValueAtTime(startHz * 7.2, time);
    modGain.gain.exponentialRampToValueAtTime(startHz * 0.45, time + 0.048);
    modulator.connect(modGain);
    modGain.connect(carrier.frequency);

    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = 9.2;
    lp.frequency.setValueAtTime(Math.min(2200, Math.max(520, hit.hz * 9)), time);
    lp.frequency.exponentialRampToValueAtTime(Math.max(200, hit.hz * 3.1), time + 0.062);
    lp.connect(this.midDrive);

    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(0.0001, time);
    amp.gain.exponentialRampToValueAtTime(0.46, time + 0.0025);
    amp.gain.exponentialRampToValueAtTime(0.001, time + dur);
    carrier.connect(amp);
    amp.connect(lp);

    carrier.start(time);
    modulator.start(time);
    carrier.stop(time + dur + 0.02);
    modulator.stop(time + dur + 0.02);
    this.track(carrier);
    this.track(modulator);
  }

  private playSineVoice(hz: number, time: number, dur: number, gainValue: number, dest: AudioNode, glideTo?: number): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(hz, time);
    if (glideTo && glideTo !== hz) osc.frequency.exponentialRampToValueAtTime(glideTo, time + dur);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(gainValue, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + dur + 0.02);
    this.track(osc);
  }

  private playVocalChop(chop: VocalChop, time: number): void {
    if (!this.ctx || !this.vocalGate || !this.noise || this.vocalBp.length < 3) return;
    const formant = FORMANTS[chop.vowel];
    for (let i = 0; i < 3; i += 1) {
      this.vocalBp[i]!.frequency.setTargetAtTime(formant.f[i]!, time, 0.008);
      this.vocalBp[i]!.Q.value = formant.q[i]!;
      this.vocalGains[i]!.gain.setTargetAtTime(formant.g[i]!, time, 0.008);
    }

    const osc = this.ctx.createOscillator();
    if (this.voiceWave) osc.setPeriodicWave(this.voiceWave);
    else osc.type = "sawtooth";
    if (chop.glideFrom) {
      osc.frequency.setValueAtTime(chop.glideFrom, time);
      osc.frequency.exponentialRampToValueAtTime(chop.note, time + 0.03);
    } else {
      osc.frequency.setValueAtTime(chop.note, time);
    }
    const vibrato = this.ctx.createOscillator();
    vibrato.frequency.value = 5.8;
    const vibGain = this.ctx.createGain();
    vibGain.gain.setValueAtTime(0, time);
    vibGain.gain.setValueAtTime(3.1, time + 0.04);
    vibrato.connect(vibGain);
    vibGain.connect(osc.frequency);
    const srcGain = this.ctx.createGain();
    srcGain.gain.value = 0.56 * chop.vel;
    osc.connect(srcGain);
    for (const bp of this.vocalBp) srcGain.connect(bp);

    const gate = chop.len * this.getStepDuration() * 0.68;
    this.vocalGate.gain.cancelScheduledValues(time);
    this.vocalGate.gain.setValueAtTime(0.0001, time);
    this.vocalGate.gain.linearRampToValueAtTime(0.96, time + 0.003);
    this.vocalGate.gain.setValueAtTime(0.96, time + Math.max(0.01, gate - 0.016));
    this.vocalGate.gain.linearRampToValueAtTime(0.0001, time + gate);

    osc.start(time);
    osc.stop(time + gate + 0.02);
    vibrato.start(time);
    vibrato.stop(time + gate + 0.02);
    this.track(osc);
    this.track(vibrato);

    const breath = this.ctx.createBufferSource();
    breath.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2800;
    bp.Q.value = 0.8;
    const breathGain = this.ctx.createGain();
    breathGain.gain.value = 0.05 * chop.vel;
    breath.connect(bp);
    bp.connect(breathGain);
    breathGain.connect(this.vocalBp[0]!);
    breath.start(time);
    breath.stop(time + gate);
    this.track(breath);
  }

  private playShaker(time: number, velocity: number): void {
    if (!this.ctx || !this.voiceBus || !this.noise) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 8200;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 10400;
    bp.Q.value = 0.75;
    const gain = this.ctx.createGain();
    const decay = 0.024;
    gain.gain.setValueAtTime(velocity, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + decay);
    src.connect(hp);
    hp.connect(bp);
    bp.connect(gain);
    gain.connect(this.voiceBus);
    src.start(time);
    src.stop(time + decay + 0.01);
    this.track(src);
  }

  private playOpenHat(time: number): void {
    if (!this.ctx || !this.voiceBus || !this.noise) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 8000;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 10200;
    bp.Q.value = 0.7;
    const ring = this.ctx.createBiquadFilter();
    ring.type = "highpass";
    ring.frequency.value = 9000;
    ring.Q.value = 1.4;
    const gain = this.ctx.createGain();
    const decay = 0.13;
    gain.gain.setValueAtTime(0.3, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + decay);
    src.connect(hp);
    hp.connect(bp);
    bp.connect(ring);
    ring.connect(gain);
    gain.connect(this.voiceBus);
    src.start(time);
    src.stop(time + decay + 0.01);
    this.track(src);
  }

  private playClap(time: number): void {
    if (!this.ctx || !this.voiceBus || !this.noise) return;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1000;
    const left = this.ctx.createStereoPanner();
    const right = this.ctx.createStereoPanner();
    left.pan.value = -0.28;
    right.pan.value = 0.28;
    hp.connect(left);
    hp.connect(right);
    left.connect(this.voiceBus);
    right.connect(this.voiceBus);
    const burst = (offset: number, decay: number, freq: number, gainValue: number) => {
      const src = this.ctx!.createBufferSource();
      src.buffer = this.noise;
      const bp = this.ctx!.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = freq;
      bp.Q.value = 1.25;
      const gain = this.ctx!.createGain();
      const start = time + offset;
      gain.gain.setValueAtTime(gainValue, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + decay);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(hp);
      src.start(start);
      src.stop(start + decay + 0.01);
      this.track(src);
    };
    burst(0, 0.009, 1700, 0.44);
    burst(0.009, 0.009, 1850, 0.42);
    burst(0.018, 0.009, 2000, 0.42);
    burst(0.018, 0.12, 2300, 0.34);

    const air = this.ctx.createBufferSource();
    air.buffer = this.noise;
    const airBp = this.ctx.createBiquadFilter();
    airBp.type = "bandpass";
    airBp.frequency.value = 4200;
    airBp.Q.value = 0.7;
    const airGain = this.ctx.createGain();
    airGain.gain.setValueAtTime(0.08, time);
    airGain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
    air.connect(airBp);
    airBp.connect(airGain);
    airGain.connect(this.voiceBus);
    air.start(time);
    air.stop(time + 0.18);
    this.track(air);
  }

  private playSnare(time: number, velocity: number): void {
    if (!this.ctx || !this.voiceBus || !this.noise) return;
    const tone = this.ctx.createOscillator();
    tone.type = "triangle";
    tone.frequency.setValueAtTime(210, time);
    tone.frequency.exponentialRampToValueAtTime(160, time + 0.05);
    const toneGain = this.ctx.createGain();
    toneGain.gain.setValueAtTime(0.0001, time);
    toneGain.gain.exponentialRampToValueAtTime(0.18 * velocity, time + 0.002);
    toneGain.gain.exponentialRampToValueAtTime(0.001, time + 0.07);
    tone.connect(toneGain);
    toneGain.connect(this.voiceBus);
    tone.start(time);
    tone.stop(time + 0.08);
    this.track(tone);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1900;
    bp.Q.value = 0.9;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 900;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.34 * velocity, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
    src.connect(bp);
    bp.connect(hp);
    hp.connect(gain);
    gain.connect(this.voiceBus);
    src.start(time);
    src.stop(time + 0.1);
    this.track(src);
  }

  private playRiser(time: number): void {
    if (!this.ctx || !this.voiceBus || !this.noise) return;
    const dur = (60 / this.bpm) * 2;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 1.1;
    bp.frequency.setValueAtTime(700, time);
    bp.frequency.exponentialRampToValueAtTime(7200, time + dur);
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(400, time);
    hp.frequency.exponentialRampToValueAtTime(2800, time + dur);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.22, time + dur * 0.82);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    src.connect(bp);
    bp.connect(hp);
    hp.connect(gain);
    gain.connect(this.voiceBus);
    src.start(time);
    src.stop(time + dur + 0.02);
    this.track(src);
  }

  private playStab(time: number, chord: number[]): void {
    if (!this.ctx || !this.duck || !this.delay) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 5;
    filter.frequency.setValueAtTime(3200, time);
    filter.frequency.exponentialRampToValueAtTime(1400, time + 0.12);
    const dry = this.ctx.createGain();
    dry.gain.value = 0.2;
    filter.connect(dry);
    dry.connect(this.duck);
    filter.connect(this.delay);

    for (const hz of chord) {
      for (const cents of [-8, 8]) {
        const osc = this.ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.value = hz * 2 ** (cents / 1200);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.exponentialRampToValueAtTime(0.07, time + 0.003);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
        osc.connect(gain);
        gain.connect(filter);
        osc.start(time);
        osc.stop(time + 0.17);
        this.track(osc);
      }
    }
  }
}
