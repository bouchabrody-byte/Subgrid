"use client";

import { useEffect, useRef } from "react";
import { useClub } from "@/components/club/ClubAudioProvider";
import { CLUB_DROP_SECONDS, CLUB_LOOP_SECONDS } from "@/lib/club-track";

const BUILD_START = 0;
const DROP_IMPACT = CLUB_DROP_SECONDS;
const PRE_DROP_CUT = DROP_IMPACT - 0.671;
const DROP_FLASH_END = DROP_IMPACT + 0.586;
const LIFT_START = 22.154;
const LOOP_SECONDS = CLUB_LOOP_SECONDS;

type ClubPhase = "idle" | "build" | "cut" | "impact" | "groove" | "lift";

function phaseAt(time: number): ClubPhase {
  if (time < 0) return "idle";
  if (time < PRE_DROP_CUT) return "build";
  if (time < DROP_IMPACT) return "cut";
  if (time < DROP_FLASH_END) return "impact";
  if (time < LIFT_START) return "groove";
  if (time < LOOP_SECONDS) return "lift";
  return "build";
}

function buildIntensity(time: number): number {
  const t = Math.min(1, Math.max(0, (time - BUILD_START) / (PRE_DROP_CUT - BUILD_START)));
  return 0.35 + t * 0.5;
}

function pulseRate(time: number): number {
  if (time < PRE_DROP_CUT * 0.34) return 2;
  if (time < PRE_DROP_CUT * 0.68) return 4;
  return 8;
}

export function ClubLightingRig() {
  const { lightsOn, reducedMotion, isPlaying, getEngine, beat } = useClub();
  const kickRef = useRef(0);
  const energyRef = useRef(0.25);
  const lastBeat = useRef(-1);
  const rigRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    let last = performance.now();

    const write = (name: string, value: number) => {
      const next = value.toFixed(3);
      if (root.style.getPropertyValue(name) !== next) root.style.setProperty(name, next);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const engine = getEngine();
      const loopTime = isPlaying ? (engine?.getLoopTime() ?? -1) : -1;
      const phase = isPlaying ? phaseAt(loopTime) : "idle";
      if (rigRef.current) rigRef.current.dataset.clubPhase = phase;

      if (!document.hidden && lightsOn) {
        const levels = engine?.getLevels() ?? { kick: 0, low: 0.25, mid: 0, high: 0, energy: 0 };
        if (beat !== lastBeat.current && beat >= 0) {
          kickRef.current = Math.max(kickRef.current, reducedMotion ? 0.45 : 0.9);
          lastBeat.current = beat;
        }
        kickRef.current = Math.max(levels.kick, kickRef.current * Math.exp(-dt / 0.18));
        const target = isPlaying ? levels.low : 0.25;
        const tau = target > energyRef.current ? 0.04 : 0.3;
        energyRef.current += (target - energyRef.current) * (1 - Math.exp(-dt / tau));

        let intensity = 0.55;
        let strobe = 0;
        let converge = 0;
        if (phase === "build") {
          intensity = buildIntensity(loopTime);
          converge = Math.min(1, loopTime / PRE_DROP_CUT);
          if (!reducedMotion) {
            const rate = pulseRate(loopTime);
            strobe = Math.pow(Math.max(0, Math.sin(loopTime * Math.PI * rate)), 8) * 0.35;
          }
        } else if (phase === "cut") {
          intensity = 0.08;
          converge = 1;
        } else if (phase === "impact") {
          intensity = 1;
          strobe = reducedMotion ? 0.2 : 1;
        } else if (phase === "groove") {
          intensity = 0.82 + levels.kick * 0.18;
          strobe = reducedMotion ? 0 : levels.kick * 0.25;
        } else if (phase === "lift") {
          intensity = 1;
          if (!reducedMotion) {
            strobe = Math.max(levels.high * 0.7, Math.pow(Math.max(0, Math.sin(loopTime * Math.PI * 8)), 10));
          }
        }

        write("--kick-pulse", phase === "cut" ? kickRef.current * 0.15 : kickRef.current);
        write("--beat-energy", phase === "cut" ? 0.08 : energyRef.current);
        write("--club-intensity", intensity);
        write("--club-strobe", strobe);
        write("--club-converge", converge);
        write("--club-phase-hue", phase === "lift" ? (loopTime * 40) % 360 : 0);
      } else {
        write("--kick-pulse", 0);
        write("--beat-energy", 0.25);
        write("--club-intensity", 0.4);
        write("--club-strobe", 0);
        write("--club-converge", 0);
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      root.style.removeProperty("--kick-pulse");
      root.style.removeProperty("--beat-energy");
      root.style.removeProperty("--club-phase");
      root.style.removeProperty("--club-intensity");
      root.style.removeProperty("--club-strobe");
      root.style.removeProperty("--club-converge");
      root.style.removeProperty("--club-phase-hue");
    };
  }, [lightsOn, reducedMotion, isPlaying, getEngine, beat]);

  return (
    <div
      ref={rigRef}
      className="club-rig"
      data-lights={lightsOn ? "on" : "off"}
      data-playing={isPlaying ? "true" : "false"}
      data-club-phase="idle"
      aria-hidden="true"
    >
      <div className="club-rig__wash" />
      <div className="club-rig__ceiling" />
      <div className="club-rig__truss">
        <span className="beam beam--cyan beam--l1" />
        <span className="beam beam--magenta beam--l2" />
        <span className="beam beam--violet beam--c1" />
        <span className="beam beam--lime beam--r1" />
        <span className="beam beam--amber beam--r2" />
      </div>
      <div className="club-rig__lasers">
        <span className="laser laser--cyan laser--1" />
        <span className="laser laser--magenta laser--2" />
        <span className="laser laser--lime laser--3" />
        <span className="laser laser--violet laser--4" />
      </div>
      <div className="club-rig__floor" />
      <div className="club-rig__haze" />
      <div className="club-rig__strobe" />
      <div className="club-rig__scrim" />
    </div>
  );
}
