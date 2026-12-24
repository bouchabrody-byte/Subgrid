"use client";

import { useEffect, useRef } from "react";
import { useClub } from "@/components/club/ClubAudioProvider";

export function ClubLightingRig() {
  const { lightsOn, reducedMotion, isPlaying, getEngine, beat } = useClub();
  const kickRef = useRef(0);
  const energyRef = useRef(0.25);
  const lastBeat = useRef(-1);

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
      if (!document.hidden && lightsOn && !reducedMotion) {
        const levels = getEngine()?.getLevels() ?? { kick: 0, low: 0.25, mid: 0, high: 0, energy: 0 };
        if (beat !== lastBeat.current && beat >= 0) {
          kickRef.current = Math.max(kickRef.current, 0.9);
          lastBeat.current = beat;
        }
        kickRef.current = Math.max(levels.kick, kickRef.current * Math.exp(-dt / 0.18));
        const target = isPlaying ? levels.low : 0.25;
        const tau = target > energyRef.current ? 0.04 : 0.3;
        energyRef.current += (target - energyRef.current) * (1 - Math.exp(-dt / tau));
        write("--kick-pulse", kickRef.current);
        write("--beat-energy", energyRef.current);
      } else {
        write("--kick-pulse", 0);
        write("--beat-energy", 0.25);
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      root.style.removeProperty("--kick-pulse");
      root.style.removeProperty("--beat-energy");
      root.style.removeProperty("--club-phase");
    };
  }, [lightsOn, reducedMotion, isPlaying, getEngine, beat]);

  return (
    <div
      className="club-rig"
      data-lights={lightsOn ? "on" : "off"}
      data-playing={isPlaying ? "true" : "false"}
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
      <div className="club-rig__scrim" />
    </div>
  );
}
