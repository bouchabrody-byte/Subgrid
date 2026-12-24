import { noteMs } from "@/lib/timing";

export const CLUB_BPM_DEFAULT = 128;
export const CLUB_BPM_MIN = 120;
export const CLUB_BPM_MAX = 136;
export const CLUB_MASTER_LEVEL = 0.55;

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
  private noise: AudioBuffer | null = null;
  private shaper: WaveShaperNode | null = null;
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
    }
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
    if (this.ctx) await this.ctx.close().catch(() => undefined);
    this.ctx = null;
  }

  private build(): void {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctor();
    this.ctx = ctx;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 8;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.12;

    const master = ctx.createGain();
    master.gain.value = 0.0001;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.75;

    const voiceBus = ctx.createGain();
    voiceBus.gain.value = 1;
    voiceBus.connect(compressor);
    compressor.connect(master);
    master.connect(analyser);
    analyser.connect(ctx.destination);

    const duck = ctx.createGain();
    duck.gain.value = 1;
    duck.connect(voiceBus);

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

    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(2048);
    const k = 2.2;
    const denom = Math.tanh(k);
    for (let i = 0; i < curve.length; i += 1) {
      const x = (i * 2) / (curve.length - 1) - 1;
      curve[i] = Math.tanh(k * x) / denom;
    }
    shaper.curve = curve;
    shaper.oversample = "4x";
    shaper.connect(voiceBus);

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
    this.shaper = shaper;
    this.freq = new Uint8Array(analyser.frequencyBinCount);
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
    if (SUB[step]) this.playSub(SUB_NOTE[step] ?? F1, time);
    if (HAT[step]) this.playHat(time, false, step);
    if (GHOST[step]) this.playHat(time, true, step);
    if (CLAP[step]) this.playClap(time);
    const barInPattern = this.bar % 2;
    if ((barInPattern === 0 && step === 6) || (barInPattern === 1 && step === 14)) this.playStab(time);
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
    if (!this.ctx || !this.shaper || !this.voiceBus || !this.duck || !this.noise) return;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(F1, time + 0.055);
    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(0.0001, time);
    amp.gain.exponentialRampToValueAtTime(1, time + 0.002);
    amp.gain.exponentialRampToValueAtTime(0.001, time + 0.32);
    osc.connect(amp);
    amp.connect(this.shaper);
    osc.start(time);
    osc.stop(time + 0.34);
    this.track(osc);

    const click = this.ctx.createBufferSource();
    click.buffer = this.noise;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 2500;
    const clickGain = this.ctx.createGain();
    clickGain.gain.setValueAtTime(0.25, time);
    clickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.006);
    click.connect(hp);
    hp.connect(clickGain);
    clickGain.connect(this.voiceBus);
    click.start(time);
    click.stop(time + 0.01);
    this.track(click);

    const recover = 0.6 * (60 / this.bpm);
    this.duck.gain.cancelScheduledValues(time);
    this.duck.gain.setTargetAtTime(0.25, time, 0.008);
    this.duck.gain.setTargetAtTime(1, time + 0.008, recover / 3);
  }

  private playSub(hz: number, time: number): void {
    if (!this.ctx || !this.duck) return;
    const dur = this.getStepDuration() * 1.5;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 0.9;
    const cutoff = 160 + 60 * (0.5 + 0.5 * Math.sin((this.bar / 2) * Math.PI));
    filter.frequency.setTargetAtTime(Math.min(220, Math.max(160, cutoff)), time, 0.05);

    const make = (freq: number, gainValue: number) => {
      const osc = this.ctx!.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const gain = this.ctx!.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(gainValue, time + 0.006);
      gain.gain.setValueAtTime(gainValue, time + Math.max(0.02, dur - 0.03));
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(time);
      osc.stop(time + dur + 0.02);
      this.track(osc);
    };
    make(hz, 0.7);
    make(hz * 2, 0.084);
    filter.connect(this.duck);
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
