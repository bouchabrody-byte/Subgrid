import { noteMs } from "@/lib/timing";

export const CLUB_BPM_DEFAULT = 128;
export const CLUB_BPM_MIN = 120;
export const CLUB_BPM_MAX = 136;
export const CLUB_MASTER_LEVEL = 0.9;
export const CLUB_VOLUME_DEFAULT = 0.88;
export const CLUB_SWING = 0.57;

export type Vowel = "uh" | "ah" | "eh" | "oh";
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
  ah: { f: [760, 1140, 2580], q: [8, 10, 13], g: [1.0, 0.64, 0.3] },
  eh: { f: [560, 1920, 2620], q: [9, 12, 13], g: [1.0, 0.55, 0.28] },
  oh: { f: [600, 880, 2520], q: [9, 10, 13], g: [1.0, 0.68, 0.24] },
};

const G3 = 195.998;
const BB3 = 233.082;
const D4 = 293.665;
const G4 = 391.995;

export const VOCAL_PATTERN: VocalChop[] = [
  { step: 2, len: 1, vowel: "eh", note: G3, vel: 0.92 },
  { step: 6, len: 1, vowel: "ah", note: BB3, vel: 0.86 },
  { step: 10, len: 1, vowel: "eh", note: D4, vel: 0.94, glideFrom: BB3 },
  { step: 14, len: 1, vowel: "oh", note: G3, vel: 0.8 },
  { step: 18, len: 1, vowel: "ah", note: BB3, vel: 0.9 },
  { step: 22, len: 1, vowel: "eh", note: D4, vel: 0.84 },
  { step: 26, len: 1, vowel: "oh", note: G4, vel: 0.98, glideFrom: D4 },
  { step: 30, len: 1, vowel: "uh", note: D4, vel: 0.76 },
  { step: 34, len: 1, vowel: "eh", note: G3, vel: 0.9 },
  { step: 38, len: 1, vowel: "ah", note: BB3, vel: 0.88 },
  { step: 42, len: 1, vowel: "eh", note: G4, vel: 0.96, glideFrom: BB3 },
  { step: 46, len: 1, vowel: "oh", note: D4, vel: 0.82 },
  { step: 50, len: 1, vowel: "ah", note: BB3, vel: 0.9 },
  { step: 54, len: 1, vowel: "eh", note: D4, vel: 0.86 },
  { step: 58, len: 1, vowel: "oh", note: G4, vel: 1.0, glideFrom: D4 },
  { step: 62, len: 1, vowel: "uh", note: G3, vel: 0.78, glideFrom: BB3 },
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

const G1 = 49.0;
const BB1 = 58.27;
const D2 = 73.416;
const G2 = 98.0;
const STAB = [G3, BB3, D4];

const KICK = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
const OPEN_HAT = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0];
const CLAP = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0];
const SHAKER_VEL = [0.14, 0.07, 0.2, 0.08, 0.12, 0.07, 0.22, 0.09, 0.14, 0.07, 0.2, 0.08, 0.12, 0.07, 0.24, 0.1];

const BASS_BARS: Array<Array<number | 0>> = [
  [0, 0, G1, G2, 0, 0, BB1, G1, 0, 0, D2, G2, 0, 0, G1, BB1],
  [0, 0, G2, G1, 0, 0, D2, BB1, 0, 0, G1, D2, 0, 0, G2, G1],
  [0, G1, G2, 0, 0, 0, BB1, D2, 0, G1, G2, 0, 0, 0, BB1, D2],
  [0, 0, G1, BB1, 0, 0, D2, G2, 0, 0, G1, G2, 0, BB1, D2, G2],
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

function makeRoomIR(ctx: AudioContext, seconds = 0.55, decay = 4.4): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const ir = ctx.createBuffer(2, len, ctx.sampleRate);
  const pre = Math.floor(ctx.sampleRate * 0.008);
  for (let ch = 0; ch < 2; ch += 1) {
    const d = ir.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i += 1) {
      const t = i / len;
      const n = Math.random() * 2 - 1;
      lp += 0.28 * (n - lp);
      d[i] = i < pre ? 0 : lp * Math.pow(1 - t, decay);
    }
  }
  return ir;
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
  }

  async play(): Promise<void> {
    this.unlock();
    if (!this.ctx || !this.master) throw new Error("Audio unavailable");
    if (this.ctx.state === "suspended") await this.ctx.resume();
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(0.0001, now);
    this.master.gain.linearRampToValueAtTime(CLUB_MASTER_LEVEL, now + 0.06);
    this.playing = true;
    this.step = 0;
    this.bar = 0;
    this.nextStepTime = now + 0.08;
    this.startScheduler();
    this.onStateChange?.("playing");
  }

  async pause(): Promise<void> {
    await this.fadeOutAndStop(60);
  }

  async fadeOutAndStop(ms = 180): Promise<void> {
    if (!this.ctx || !this.master) {
      this.playing = false;
      this.onStateChange?.("stopped");
      return;
    }
    const now = this.ctx.currentTime;
    const fade = Math.max(0.03, ms / 1000);
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0.0001, now + fade);
    this.playing = false;
    this.stopScheduler();
    window.setTimeout(() => this.stopVoices(this.ctx?.currentTime ?? 0), ms + 20);
    this.step = 0;
    this.onStateChange?.("stopped");
  }

  setBpm(bpm: number): void {
    this.bpm = clampBpm(bpm);
    if (this.ctx && this.delay) {
      const seconds = noteMs(this.bpm, 8, "dotted") / 1000;
      this.delay.delayTime.setTargetAtTime(seconds, this.ctx.currentTime, 0.05);
      this.echoDelay?.delayTime.setTargetAtTime(seconds, this.ctx.currentTime, 0.05);
    }
  }

  setVolume(v: number): void {
    this.volume = Math.min(1, Math.max(0, Number.isFinite(v) ? v : CLUB_VOLUME_DEFAULT));
    if (this.ctx && this.volumeGain) this.volumeGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
  }

  getVolume(): number {
    return this.volume;
  }

  getBpm(): number {
    return this.bpm;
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
      kick: band(35, 120),
      low: band(35, 120),
      mid: band(120, 2000),
      high: band(2000, 12000),
      energy: band(35, 12000),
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
    compressor.threshold.value = -12;
    compressor.knee.value = 8;
    compressor.ratio.value = 6;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.12;

    const master = ctx.createGain();
    master.gain.value = 0.0001;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.75;

    const masterShaper = ctx.createWaveShaper();
    masterShaper.curve = makeTanhCurve(1.6);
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
    kickBus.gain.value = 1;
    const kickClip = ctx.createWaveShaper();
    kickClip.curve = makeTanhCurve(3.0);
    kickClip.oversample = "4x";
    kickBus.connect(kickClip);
    kickClip.connect(voiceBus);

    const subLP = ctx.createBiquadFilter();
    subLP.type = "lowpass";
    subLP.frequency.value = 120;
    subLP.Q.value = 0.7;
    subLP.connect(duck);

    const midDrive = ctx.createWaveShaper();
    midDrive.curve = makeTanhCurve(2.6);
    midDrive.oversample = "4x";
    midDrive.connect(duck);

    this.buildVocals(ctx, voiceBus);

    const delay = ctx.createDelay(1.5);
    delay.delayTime.value = noteMs(this.bpm, 8, "dotted") / 1000;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.3;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = "lowpass";
    delayFilter.frequency.value = 4200;
    const wet = ctx.createGain();
    wet.gain.value = 0.24;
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
  }

  private buildVocals(ctx: AudioContext, voiceBus: GainNode): void {
    const harmonics = 24;
    const real = new Float32Array(harmonics);
    const imag = new Float32Array(harmonics);
    for (let k = 1; k < harmonics; k += 1) imag[k] = 1 / k ** 1.45;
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
    hp.frequency.value = 220;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 6200;
    const gate = ctx.createGain();
    gate.gain.value = 0.0001;
    const duck = ctx.createGain();
    duck.gain.value = 0.92;
    vowelSum.connect(hp);
    hp.connect(lp);
    lp.connect(gate);
    gate.connect(duck);
    duck.connect(voiceBus);

    const chorusWet = ctx.createGain();
    chorusWet.gain.value = 0.32;
    const makeChorus = (base: number, pan: number, sign: number) => {
      const delay = ctx.createDelay(0.05);
      delay.delayTime.value = base;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.32;
      const depth = ctx.createGain();
      depth.gain.value = sign * 0.003;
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
    makeChorus(0.011, -0.55, 1);
    makeChorus(0.016, 0.55, -1);
    chorusWet.connect(voiceBus);

    const convolver = ctx.createConvolver();
    convolver.buffer = makeRoomIR(ctx);
    const verbLP = ctx.createBiquadFilter();
    verbLP.type = "lowpass";
    verbLP.frequency.value = 4600;
    const verbWet = ctx.createGain();
    verbWet.gain.value = 0.22;
    gate.connect(convolver);
    convolver.connect(verbLP);
    verbLP.connect(verbWet);
    verbWet.connect(voiceBus);

    const echoDelay = ctx.createDelay(1.5);
    echoDelay.delayTime.value = noteMs(this.bpm, 8, "dotted") / 1000;
    const echoHP = ctx.createBiquadFilter();
    echoHP.type = "highpass";
    echoHP.frequency.value = 340;
    const echoLP = ctx.createBiquadFilter();
    echoLP.type = "lowpass";
    echoLP.frequency.value = 3800;
    const echoFeedback = ctx.createGain();
    echoFeedback.gain.value = 0.32;
    const echoWet = ctx.createGain();
    echoWet.gain.value = 0.28;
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
      this.nextStepTime += this.getSwungStepDuration(this.step);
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
    if (isKick) this.playKick(time);
    const bassHz = BASS_BARS[barInCycle]?.[step] ?? 0;
    if (bassHz) this.playBass(bassHz, time);
    this.playShaker(time, SHAKER_VEL[step] ?? 0.08);
    if (OPEN_HAT[step]) this.playOpenHat(time);
    if (CLAP[step]) {
      this.playClap(time);
      this.playRim(time);
    }
    if ((barInCycle === 0 && step === 6) || (barInCycle === 2 && step === 14)) this.playStab(time);
    if (barInCycle === 3 && step >= 12) this.playTom(time, step);
    const cycleStep = barInCycle * 16 + step;
    for (const chop of VOCAL_PATTERN) if (chop.step === cycleStep) this.playVocalChop(chop, time);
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
    osc.frequency.setValueAtTime(160, time);
    osc.frequency.exponentialRampToValueAtTime(50, time + 0.038);
    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(0.0001, time);
    amp.gain.exponentialRampToValueAtTime(1.05, time + 0.002);
    amp.gain.exponentialRampToValueAtTime(0.001, time + 0.17);
    osc.connect(amp);
    amp.connect(this.kickBus);
    osc.start(time);
    osc.stop(time + 0.19);
    this.track(osc);

    const click = this.ctx.createBufferSource();
    click.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 3200;
    bp.Q.value = 1.1;
    const clickGain = this.ctx.createGain();
    clickGain.gain.setValueAtTime(0.5, time);
    clickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.008);
    click.connect(bp);
    bp.connect(clickGain);
    clickGain.connect(this.voiceBus);
    click.start(time);
    click.stop(time + 0.01);
    this.track(click);

    const recover = 0.55 * (60 / this.bpm);
    this.duck.gain.cancelScheduledValues(time);
    this.duck.gain.setTargetAtTime(0.18, time, 0.007);
    this.duck.gain.setTargetAtTime(1, time + 0.007, recover / 3);
    if (this.vocalDuck) {
      this.vocalDuck.gain.cancelScheduledValues(time);
      this.vocalDuck.gain.setTargetAtTime(0.58, time, 0.007);
      this.vocalDuck.gain.setTargetAtTime(0.92, time + 0.007, recover / 3);
    }
  }

  private playBass(hz: number, time: number): void {
    if (!this.ctx || !this.subLP || !this.midDrive || !this.duck) return;
    const stepDur = this.getStepDuration();
    const dur = Math.min(0.11, stepDur * 0.92);

    this.playSineVoice(hz, time, dur * 1.15, 0.78, this.subLP);

    const carrier = this.ctx.createOscillator();
    carrier.type = "sine";
    carrier.frequency.setValueAtTime(hz * 2, time);
    const modulator = this.ctx.createOscillator();
    modulator.type = "sine";
    modulator.frequency.setValueAtTime(hz * 2, time);
    const modGain = this.ctx.createGain();
    modGain.gain.setValueAtTime(hz * 6.4, time);
    modGain.gain.exponentialRampToValueAtTime(hz * 0.55, time + 0.055);
    modulator.connect(modGain);
    modGain.connect(carrier.frequency);

    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = 8.5;
    lp.frequency.setValueAtTime(Math.min(1800, Math.max(420, hz * 8)), time);
    lp.frequency.exponentialRampToValueAtTime(Math.max(180, hz * 3.2), time + 0.07);
    lp.connect(this.midDrive);

    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(0.0001, time);
    amp.gain.exponentialRampToValueAtTime(0.42, time + 0.003);
    amp.gain.exponentialRampToValueAtTime(0.001, time + dur);
    carrier.connect(amp);
    amp.connect(lp);

    const mid = this.ctx.createOscillator();
    mid.type = "triangle";
    mid.frequency.value = hz * 4;
    const midAmp = this.ctx.createGain();
    midAmp.gain.setValueAtTime(0.0001, time);
    midAmp.gain.exponentialRampToValueAtTime(0.16, time + 0.003);
    midAmp.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.85);
    mid.connect(midAmp);
    midAmp.connect(lp);

    carrier.start(time);
    modulator.start(time);
    mid.start(time);
    carrier.stop(time + dur + 0.02);
    modulator.stop(time + dur + 0.02);
    mid.stop(time + dur + 0.02);
    this.track(carrier);
    this.track(modulator);
    this.track(mid);
  }

  private playSineVoice(hz: number, time: number, dur: number, gainValue: number, dest: AudioNode): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = hz;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(gainValue, time + 0.005);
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
      this.vocalBp[i]!.frequency.setTargetAtTime(formant.f[i]!, time, 0.01);
      this.vocalBp[i]!.Q.value = formant.q[i]!;
      this.vocalGains[i]!.gain.setTargetAtTime(formant.g[i]!, time, 0.01);
    }

    const osc = this.ctx.createOscillator();
    if (this.voiceWave) osc.setPeriodicWave(this.voiceWave);
    else osc.type = "sawtooth";
    if (chop.glideFrom) {
      osc.frequency.setValueAtTime(chop.glideFrom, time);
      osc.frequency.exponentialRampToValueAtTime(chop.note, time + 0.035);
    } else {
      osc.frequency.setValueAtTime(chop.note, time);
    }
    const vibrato = this.ctx.createOscillator();
    vibrato.frequency.value = 5.6;
    const vibGain = this.ctx.createGain();
    vibGain.gain.setValueAtTime(0, time);
    vibGain.gain.setValueAtTime(2.8, time + 0.05);
    vibrato.connect(vibGain);
    vibGain.connect(osc.frequency);
    const srcGain = this.ctx.createGain();
    srcGain.gain.value = 0.54 * chop.vel;
    osc.connect(srcGain);
    for (const bp of this.vocalBp) srcGain.connect(bp);

    const gate = chop.len * this.getStepDuration() * 0.72;
    this.vocalGate.gain.cancelScheduledValues(time);
    this.vocalGate.gain.setValueAtTime(0.0001, time);
    this.vocalGate.gain.linearRampToValueAtTime(0.94, time + 0.004);
    this.vocalGate.gain.setValueAtTime(0.94, time + Math.max(0.01, gate - 0.018));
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
    bp.frequency.value = 2600;
    bp.Q.value = 0.8;
    const breathGain = this.ctx.createGain();
    breathGain.gain.value = 0.055 * chop.vel;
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
    hp.frequency.value = 7800;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 9800;
    bp.Q.value = 0.7;
    const gain = this.ctx.createGain();
    const decay = 0.026;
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
    hp.frequency.value = 7000;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 9200;
    bp.Q.value = 0.65;
    const gain = this.ctx.createGain();
    const decay = 0.12;
    gain.gain.setValueAtTime(0.28, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + decay);
    src.connect(hp);
    hp.connect(bp);
    bp.connect(gain);
    gain.connect(this.voiceBus);
    src.start(time);
    src.stop(time + decay + 0.01);
    this.track(src);
  }

  private playClap(time: number): void {
    if (!this.ctx || !this.voiceBus || !this.noise) return;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 900;
    hp.connect(this.voiceBus);
    const burst = (offset: number, decay: number, freq: number, gainValue: number) => {
      const src = this.ctx!.createBufferSource();
      src.buffer = this.noise;
      const bp = this.ctx!.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = freq;
      bp.Q.value = 1.3;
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
    burst(0, 0.01, 1600, 0.42);
    burst(0.01, 0.01, 1700, 0.4);
    burst(0.02, 0.01, 1800, 0.4);
    burst(0.02, 0.11, 2100, 0.32);
  }

  private playRim(time: number): void {
    if (!this.ctx || !this.voiceBus || !this.noise) return;
    const osc = this.ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1680, time);
    osc.frequency.exponentialRampToValueAtTime(920, time + 0.03);
    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(0.0001, time);
    amp.gain.exponentialRampToValueAtTime(0.22, time + 0.001);
    amp.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
    osc.connect(amp);
    amp.connect(this.voiceBus);
    osc.start(time);
    osc.stop(time + 0.05);
    this.track(osc);

    const click = this.ctx.createBufferSource();
    click.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2400;
    bp.Q.value = 1.4;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.018);
    click.connect(bp);
    bp.connect(gain);
    gain.connect(this.voiceBus);
    click.start(time);
    click.stop(time + 0.02);
    this.track(click);
  }

  private playTom(time: number, step: number): void {
    if (!this.ctx || !this.voiceBus || !this.noise) return;
    const startHz = step % 2 === 0 ? 210 : 168;
    const endHz = step % 2 === 0 ? 118 : 92;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(startHz, time);
    osc.frequency.exponentialRampToValueAtTime(endHz, time + 0.08);
    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(0.0001, time);
    amp.gain.exponentialRampToValueAtTime(0.34, time + 0.003);
    amp.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
    osc.connect(amp);
    amp.connect(this.voiceBus);
    osc.start(time);
    osc.stop(time + 0.16);
    this.track(osc);

    const slap = this.ctx.createBufferSource();
    slap.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1400;
    bp.Q.value = 1.1;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.12, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.03);
    slap.connect(bp);
    bp.connect(gain);
    gain.connect(this.voiceBus);
    slap.start(time);
    slap.stop(time + 0.04);
    this.track(slap);
  }

  private playStab(time: number): void {
    if (!this.ctx || !this.voiceBus || !this.delay) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 4;
    filter.frequency.setValueAtTime(2400, time);
    filter.frequency.exponentialRampToValueAtTime(1100, time + 0.14);
    const dry = this.ctx.createGain();
    dry.gain.value = 0.22;
    filter.connect(dry);
    dry.connect(this.voiceBus);
    filter.connect(this.delay);

    for (const hz of STAB) {
      for (const cents of [-6, 6]) {
        const osc = this.ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.value = hz * 2 ** (cents / 1200);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.exponentialRampToValueAtTime(0.1, time + 0.003);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
        osc.connect(gain);
        gain.connect(filter);
        osc.start(time);
        osc.stop(time + 0.18);
        this.track(osc);
      }
    }
  }
}
