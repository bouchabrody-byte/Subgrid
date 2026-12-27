"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { ClubAudioEngine } from "@/lib/club-audio-engine";
import { CLUB_BPM_DEFAULT, CLUB_BPM_MAX, CLUB_BPM_MIN } from "@/lib/club-track";

export type ClubStatus = "idle" | "starting" | "playing" | "stopping" | "unsupported" | "error";

export type ClubState = {
  status: ClubStatus;
  isPlaying: boolean;
  bpm: number;
  lightsOn: boolean;
  volume: number;
  reducedMotion: boolean;
  beat: number;
  step: number;
  supported: boolean;
};

export type ClubActions = {
  toggle(): Promise<void>;
  play(): Promise<void>;
  pause(): void;
  setBpm(next: number): void;
  setLights(on: boolean): void;
  setVolume(next: number): void;
  getEngine(): ClubAudioEngine | null;
};

const ClubContext = createContext<(ClubState & ClubActions) | null>(null);
const LIGHTS_KEY = "subgrid:lights";
const VOLUME_KEY = "subgrid:volume";

type EngineModule = typeof import("@/lib/club-audio-engine");

export function ClubAudioProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [status, setStatus] = useState<ClubStatus>("idle");
  const [bpm, setBpmState] = useState(CLUB_BPM_DEFAULT);
  const [lightsOn, setLightsOn] = useState(true);
  const [volume, setVolumeState] = useState(0.88);
  const volumeRef = useRef(0.88);
  volumeRef.current = volume;
  const [reducedMotion, setReducedMotion] = useState(false);
  const [beat, setBeat] = useState(-1);
  const [step, setStep] = useState(-1);
  const [supported, setSupported] = useState(true);
  const engineRef = useRef<ClubAudioEngine | null>(null);
  const moduleRef = useRef<EngineModule | null>(null);
  const modulePromise = useRef<Promise<EngineModule> | null>(null);
  const bpmRef = useRef(CLUB_BPM_DEFAULT);
  const statusRef = useRef<ClubStatus>("idle");
  statusRef.current = status;

  const loadModule = useCallback(() => {
    if (!modulePromise.current) {
      modulePromise.current = import("@/lib/club-audio-engine").then((mod) => {
        moduleRef.current = mod;
        if (!mod.isWebAudioSupported()) {
          setSupported(false);
          setStatus("unsupported");
        }
        return mod;
      });
    }
    return modulePromise.current;
  }, []);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(LIGHTS_KEY);
      if (stored === "off") setLightsOn(false);
      if (stored === "on") setLightsOn(true);
    } catch {
      /* storage can be blocked */
    }
    try {
      const raw = window.localStorage.getItem(VOLUME_KEY);
      if (raw != null) {
        const parsed = Number(raw);
        if (Number.isFinite(parsed)) setVolumeState(Math.min(1, Math.max(0, parsed)));
      }
    } catch {
      /* storage can be blocked */
    }
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (pathname === "/") void loadModule();
  }, [pathname, loadModule]);

  useEffect(() => {
    document.documentElement.style.setProperty("--club-bpm", String(bpm));
  }, [bpm]);

  const attachEngine = useCallback((mod: EngineModule) => {
    if (!engineRef.current) {
      engineRef.current = new mod.ClubAudioEngine({
        bpm: bpmRef.current,
        onBeat: (event) => {
          setStep(event.step);
          if (event.step % 4 === 0) setBeat(event.beat);
        },
      });
      engineRef.current.setVolume(volumeRef.current);
    }
    return engineRef.current;
  }, []);

  const play = useCallback(async () => {
    if (statusRef.current === "unsupported") return;
    setStatus("starting");
    try {
      let mod = moduleRef.current;
      if (!mod) {
        mod = await loadModule();
        if (!navigator.userActivation?.isActive) {
          setStatus("idle");
          return;
        }
      }
      if (!mod.isWebAudioSupported()) {
        setSupported(false);
        setStatus("unsupported");
        return;
      }
      const engine = attachEngine(mod);
      engine.unlock();
      engine.setBpm(bpmRef.current);
      await engine.play();
      setStatus("playing");
    } catch {
      setStatus("error");
    }
  }, [attachEngine, loadModule]);

  const pause = useCallback(() => {
    const engine = engineRef.current;
    setStatus("stopping");
    void engine?.pause().finally(() => {
      setStatus("idle");
      setBeat(-1);
      setStep(-1);
    });
    if (!engine) setStatus("idle");
  }, []);

  const toggle = useCallback(async () => {
    if (statusRef.current === "playing" || statusRef.current === "starting") {
      pause();
      return;
    }
    await play();
  }, [pause, play]);

  const setBpm = useCallback((next: number) => {
    const clamped = Math.min(CLUB_BPM_MAX, Math.max(CLUB_BPM_MIN, Math.round(next)));
    bpmRef.current = clamped;
    setBpmState(clamped);
    engineRef.current?.setBpm(clamped);
  }, []);

  const setLights = useCallback((on: boolean) => {
    setLightsOn(on);
    try {
      window.localStorage.setItem(LIGHTS_KEY, on ? "on" : "off");
    } catch {
      /* storage can be blocked */
    }
  }, []);

  const setVolume = useCallback((next: number) => {
    const v = Math.min(1, Math.max(0, next));
    setVolumeState(v);
    engineRef.current?.setVolume(v);
    try {
      window.localStorage.setItem(VOLUME_KEY, String(v));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (pathname === "/") return;
    const engine = engineRef.current;
    const current = statusRef.current;
    if (!engine || (current !== "playing" && current !== "starting")) return;
    setStatus("stopping");
    void engine.fadeOutAndStop(20).finally(() => {
      setStatus("idle");
      setBeat(-1);
      setStep(-1);
    });
  }, [pathname]);

  useEffect(() => {
    return () => {
      void engineRef.current?.dispose();
    };
  }, []);

  const value = useMemo<ClubState & ClubActions>(
    () => ({
      status,
      isPlaying: status === "playing" || status === "starting",
      bpm,
      lightsOn,
      volume,
      reducedMotion,
      beat,
      step,
      supported,
      toggle,
      play,
      pause,
      setBpm,
      setLights,
      setVolume,
      getEngine: () => engineRef.current,
    }),
    [status, bpm, lightsOn, volume, reducedMotion, beat, step, supported, toggle, play, pause, setBpm, setLights, setVolume],
  );

  return <ClubContext.Provider value={value}>{children}</ClubContext.Provider>;
}

export function useClub(): ClubState & ClubActions {
  const value = useContext(ClubContext);
  if (!value) throw new Error("useClub must be used within ClubAudioProvider");
  return value;
}
