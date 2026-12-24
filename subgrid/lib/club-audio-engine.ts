import { noteMs } from "@/lib/timing";

export const CLUB_BPM_DEFAULT = 128;
export const CLUB_BPM_MIN = 120;
export const CLUB_BPM_MAX = 136;
export const CLUB_MASTER_LEVEL = 0.9;
export const CLUB_VOLUME_DEFAULT = 0.88;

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
  uh: { f: [600, 1170, 2400], q: [9, 11, 13], g: [1.0, 0.55, 0.22] },
  ah: { f: [730, 1090, 2440], q: [8, 10, 13], g: [1.0, 0.60, 0.25] },
  eh: { f: [530, 1840, 2480], q: [9, 12, 13], g: [1.0, 0.50, 0.22] },
  oh: { f: [570, 840, 2410], q: [9, 10, 13], g: [1.0, 0.65, 0.20] },
};

const FS3 = 184.997;
const A3 = 220.0;
const CS4 = 277.183;
const E4 = 329.628;

export const VOCAL_PATTERN: VocalChop[] = [
  { step: 2, len: 1, vowel: "uh", note: FS3, vel: 0.9 },
  { step: 4, len: 2, vowel: "ah", note: FS3, vel: 1.0 },
  { step: 7, len: 1, vowel: "uh", note: A3, vel: 0.7 },
  { step: 10, len: 1, vowel: "ah", note: A3, vel: 0.85 },
  { step: 12, len: 2, vowel: "uh", note: FS3, vel: 0.8, glideFrom: A3 },
  { step: 18, len: 1, vowel: "eh", note: A3, vel: 0.9 },
  { step: 20, len: 2, vowel: "oh", note: CS4, vel: 1.0 },
  { step: 23, len: 1, vowel: "eh", note: A3, vel: 0.7 },
  { step: 26, len: 1, vowel: "oh", note: FS3, vel: 0.85 },
  { step: 28, len: 2, vowel: "eh", note: FS3, vel: 0.8 },
  { step: 34, len: 1, vowel: "uh", note: FS3, vel: 0.9 },
  { step: 36, len: 2, vowel: "ah", note: A3, vel: 1.0 },
  { step: 39, len: 1, vowel: "uh", note: CS4, vel: 0.75 },
  { step: 42, len: 1, vowel: "ah", note: CS4, vel: 0.9 },
  { step: 44, len: 2, vowel: "uh", note: A3, vel: 0.8, glideFrom: CS4 },
  { step: 50, len: 1, vowel: "eh", note: CS4, vel: 0.9 },
  { step: 52, len: 2, vowel: "oh", note: E4, vel: 1.0 },
  { step: 55, len: 1, vowel: "eh", note: CS4, vel: 0.7 },
  { step: 58, len: 1, vowel: "oh", note: A3, vel: 0.85 },
  { step: 60, len: 1, vowel: "ah", note: FS3, vel: 0.9 },
  { step: 62, len: 1, vowel: "uh", note: FS3, vel: 0.7, glideFrom: A3 },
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

const F1 = 46.249;
const A1 = 55.0;
const CS2 = 69.296;
const STAB = [184.997, 220.0, 277.183, 329.628];

const KICK = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
const SUB = [0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0];
const SUB_NOTE = [0, F1, F1, 0, 0, F1, A1, 0, 0, F1, F1, 0, 0, CS2, CS2, 0];
const HAT = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0];
const GHOST = [1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1];
const CLAP = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0];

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

function makeRoomIR(ctx: AudioContext, seconds = 1.3, decay = 3.2): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const ir = ctx.createBuffer(2, len, ctx.sampleRate);
  const pre = Math.floor(ctx.sampleRate * 0.012);
  for (let ch = 0; ch < 2; ch += 1) {
    const d = ir.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i += 1) {
      const t = i / len;
      const n = Math.random() * 2 - 1;
      lp += 0.22 * (n - lp);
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
    subLP.frequency.value = 140;
    subLP.Q.value = 0.7;
    subLP.connect(duck);

    const midDrive = ctx.createWaveShaper();
    midDrive.curve = makeTanhCurve(2.4);
    midDrive.oversample = "4x";
    midDrive.connect(duck);

    this.buildVocals(ctx, voiceBus);

    const delay = ctx.createDelay(1.5);
    delay.delayTime.value = noteMs(this.bpm, 8, "dotted") / 1000;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.32;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = "lowpass";
    delayFilter.frequency.value = 3200;
    const wet = ctx.createGain();
    wet.gain.value = 0.28;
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
    for (let k = 1; k < harmonics; k += 1) imag[k] = 1 / k ** 1.6;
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
    hp.frequency.value = 180;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 5200;
    const gate = ctx.createGain();
    gate.gain.value = 0.0001;
    const duck = ctx.createGain();
    duck.gain.value = 0.9;
    vowelSum.connect(hp);
    hp.connect(lp);
    lp.connect(gate);
    gate.connect(duck);
    duck.connect(voiceBus);

    const chorusWet = ctx.createGain();
    chorusWet.gain.value = 0.35;
    const makeChorus = (base: number, pan: number, sign: number) => {
      const delay = ctx.createDelay(0.05);
      delay.delayTime.value = base;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.28;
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
    makeChorus(0.012, -0.6, 1);
    makeChorus(0.017, 0.6, -1);
    chorusWet.connect(voiceBus);

    const convolver = ctx.createConvolver();
    convolver.buffer = makeRoomIR(ctx);
    const verbLP = ctx.createBiquadFilter();
    verbLP.type = "lowpass";
    verbLP.frequency.value = 3800;
    const verbWet = ctx.createGain();
    verbWet.gain.value = 0.28;
    gate.connect(convolver);
    convolver.connect(verbLP);
    verbLP.connect(verbWet);
    verbWet.connect(voiceBus);

    const echoDelay = ctx.createDelay(1.5);
    echoDelay.delayTime.value = noteMs(this.bpm, 8, "dotted") / 1000;
    const echoHP = ctx.createBiquadFilter();
    echoHP.type = "highpass";
    echoHP.frequency.value = 300;
    const echoLP = ctx.createBiquadFilter();
    echoLP.type = "lowpass";
    echoLP.frequency.value = 3000;
    const echoFeedback = ctx.createGain();
    echoFeedback.gain.value = 0.34;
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
      this.nextStepTime += this.getStepDuration();
      this.step += 1;
      if (this.step >= 16) {
        this.step = 0;
        this.bar += 1;
      }
    }
  }

  private scheduleStep(step: number, time: number): void {
    const isKick = KICK[step] === 1;
    if (isKick) this.playKick(time);
    if (SUB[step]) this.playBass(SUB_NOTE[step] ?? F1, time);
    if (HAT[step]) this.playHat(time, false, step);
    if (GHOST[step]) this.playHat(time, true, step);
    if (CLAP[step]) this.playClap(time);
    const barInPattern = this.bar % 2;
    if ((barInPattern === 0 && step === 6) || (barInPattern === 1 && step === 14)) this.playStab(time);
    const cycleStep = (this.bar % 4) * 16 + step;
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
    osc.frequency.setValueAtTime(175, time);
    osc.frequency.exponentialRampToValueAtTime(46.249, time + 0.048);
    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(0.0001, time);
    amp.gain.exponentialRampToValueAtTime(1.0, time + 0.002);
    amp.gain.exponentialRampToValueAtTime(0.001, time + 0.24);
    osc.connect(amp);
    amp.connect(this.kickBus);
    osc.start(time);
    osc.stop(time + 0.26);
    this.track(osc);

    const click = this.ctx.createBufferSource();
    click.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2800;
    bp.Q.value = 0.9;
    const clickGain = this.ctx.createGain();
    clickGain.gain.setValueAtTime(0.42, time);
    clickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.009);
    click.connect(bp);
    bp.connect(clickGain);
    clickGain.connect(this.voiceBus);
    click.start(time);
    click.stop(time + 0.012);
    this.track(click);

    const recover = 0.6 * (60 / this.bpm);
    this.duck.gain.cancelScheduledValues(time);
    this.duck.gain.setTargetAtTime(0.2, time, 0.008);
    this.duck.gain.setTargetAtTime(1, time + 0.008, recover / 3);
    if (this.vocalDuck) {
      this.vocalDuck.gain.cancelScheduledValues(time);
      this.vocalDuck.gain.setTargetAtTime(0.55, time, 0.008);
      this.vocalDuck.gain.setTargetAtTime(0.9, time + 0.008, recover / 3);
    }
  }

  private playBass(hz: number, time: number): void {
    if (!this.ctx || !this.subLP || !this.midDrive || !this.duck) return;
    const stepDur = this.getStepDuration();
    this.playSineVoice(hz, time, stepDur * 1.5, 0.72, this.subLP);

    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = 6;
    lp.frequency.setValueAtTime(420, time);
    lp.frequency.exponentialRampToValueAtTime(260, time + 0.09);
    lp.connect(this.midDrive);

    const dur = stepDur * 1.35;
    const layers: Array<[OscillatorType, number]> = [
      ["sawtooth", 0.34],
      ["square", 0.18],
    ];
    for (const [type, g] of layers) {
      const o = this.ctx.createOscillator();
      o.type = type;
      o.frequency.value = hz * 2;
      const a = this.ctx.createGain();
      a.gain.setValueAtTime(0.0001, time);
      a.gain.exponentialRampToValueAtTime(g, time + 0.004);
      a.gain.exponentialRampToValueAtTime(g * 0.6, time + 0.07);
      a.gain.setValueAtTime(g * 0.6, time + Math.max(0.08, dur - 0.03));
      a.gain.exponentialRampToValueAtTime(0.001, time + dur);
      o.connect(a);
      a.connect(lp);
      o.start(time);
      o.stop(time + dur + 0.02);
      this.track(o);
    }
  }

  private playSineVoice(hz: number, time: number, dur: number, gainValue: number, dest: AudioNode): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = hz;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(gainValue, time + 0.006);
    gain.gain.setValueAtTime(gainValue, time + Math.max(0.02, dur - 0.03));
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
      this.vocalBp[i]!.frequency.setTargetAtTime(formant.f[i]!, time, 0.012);
      this.vocalBp[i]!.Q.value = formant.q[i]!;
      this.vocalGains[i]!.gain.setTargetAtTime(formant.g[i]!, time, 0.012);
    }

    const osc = this.ctx.createOscillator();
    if (this.voiceWave) osc.setPeriodicWave(this.voiceWave);
    else osc.type = "sawtooth";
    if (chop.glideFrom) {
      osc.frequency.setValueAtTime(chop.glideFrom, time);
      osc.frequency.exponentialRampToValueAtTime(chop.note, time + 0.04);
    } else {
      osc.frequency.setValueAtTime(chop.note, time);
    }
    const vibrato = this.ctx.createOscillator();
    vibrato.frequency.value = 5.2;
    const vibGain = this.ctx.createGain();
    vibGain.gain.setValueAtTime(0, time);
    vibGain.gain.setValueAtTime(3.5, time + 0.06);
    vibrato.connect(vibGain);
    vibGain.connect(osc.frequency);
    const srcGain = this.ctx.createGain();
    srcGain.gain.value = 0.5 * chop.vel;
    osc.connect(srcGain);
    for (const bp of this.vocalBp) srcGain.connect(bp);

    const gate = chop.len * this.getStepDuration() * 0.85;
    this.vocalGate.gain.cancelScheduledValues(time);
    this.vocalGate.gain.setValueAtTime(0.0001, time);
    this.vocalGate.gain.linearRampToValueAtTime(0.9, time + 0.006);
    this.vocalGate.gain.setValueAtTime(0.9, time + Math.max(0.01, gate - 0.025));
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
    bp.frequency.value = 2200;
    bp.Q.value = 0.8;
    const breathGain = this.ctx.createGain();
    breathGain.gain.value = 0.06 * chop.vel;
    breath.connect(bp);
    bp.connect(breathGain);
    breathGain.connect(this.vocalBp[0]!);
    breath.start(time);
    breath.stop(time + gate);
    this.track(breath);
  }

  private playHat(time: number, ghost: boolean, step: number): void {
    if (!this.ctx || !this.voiceBus || !this.noise) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 9000;
    bp.Q.value = 0.8;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 6500;
    const gain = this.ctx.createGain();
    const velocity = ghost ? 0.08 + ((step * 7) % 5) * 0.008 : 0.32;
    const decay = ghost ? 0.022 : 0.055;
    gain.gain.setValueAtTime(velocity * 0.6, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + decay);
    src.connect(bp);
    bp.connect(hp);
    hp.connect(gain);
    gain.connect(this.voiceBus);
    src.start(time);
    src.stop(time + decay + 0.01);
    this.track(src);
  }

  private playClap(time: number): void {
    if (!this.ctx || !this.voiceBus || !this.noise) return;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 700;
    hp.connect(this.voiceBus);
    const burst = (offset: number, decay: number, freq: number, gainValue: number) => {
      const src = this.ctx!.createBufferSource();
      src.buffer = this.noise;
      const bp = this.ctx!.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = freq;
      bp.Q.value = 1.2;
      const gain = this.ctx!.createGain();
      const start = time + offset;
      gain.gain.setValueAtTime(gainValue * 0.55, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + decay);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(hp);
      src.start(start);
      src.stop(start + decay + 0.01);
      this.track(src);
    };
    burst(0, 0.012, 1400, 0.5);
    burst(0.011, 0.012, 1400, 0.5);
    burst(0.022, 0.012, 1400, 0.5);
    burst(0.022, 0.14, 1800, 0.35);
  }

  private playStab(time: number): void {
    if (!this.ctx || !this.voiceBus || !this.delay) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 3;
    filter.frequency.setValueAtTime(1600, time);
    filter.frequency.exponentialRampToValueAtTime(900, time + 0.18);
    const dry = this.ctx.createGain();
    dry.gain.value = 0.28;
    filter.connect(dry);
    dry.connect(this.voiceBus);
    filter.connect(this.delay);

    for (const hz of STAB) {
      for (const cents of [-7, 7]) {
        const osc = this.ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.value = hz * 2 ** (cents / 1200);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.exponentialRampToValueAtTime(0.12, time + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
        osc.connect(gain);
        gain.connect(filter);
        osc.start(time);
        osc.stop(time + 0.24);
        this.track(osc);
      }
    }
  }
}
