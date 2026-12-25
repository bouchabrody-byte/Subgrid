"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Arrangement } from "@/components/Arrangement";
import { Checklist } from "@/components/Checklist";
import { KeyMap } from "@/components/KeyMap";
import { TimingPanel } from "@/components/TimingPanel";
import { Waitlist } from "@/components/Waitlist";
import { BPM_MAX, BPM_MIN, BPM_PRESETS, clampBpm, BPM_DEFAULT } from "@/lib/timing";

const PILLS = [
  { href: "#bpm", label: "BPM Timing" },
  { href: "#tuning", label: "Kick/Sub Hz" },
  { href: "#arrangement", label: "Arrangement" },
  { href: "#mixdown", label: "Mixdown" },
] as const;

export function ToolsWorkspace() {
  const [bpm, setBpm] = useState(BPM_DEFAULT);
  const [active, setActive] = useState("#bpm");

  function updateBpm(value: number) {
    setBpm(clampBpm(value));
  }

  useEffect(() => {
    const sections = PILLS.map((pill) => document.querySelector(pill.href)).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(`#${visible.target.id}`);
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: [0.1, 0.25, 0.5] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="tools-workspace wrap">
      <header className="page-hero">
        <p className="kicker">TOOLS · ABLETON LIVE 12</p>
        <h1>Producer toolkit</h1>
        <p>Timing, kick/sub tuning, arrangement locators and mixdown checks for Tech House.</p>
      </header>

      <div className="tools-bar">
        <div className="tools-bar__bpm">
          <button type="button" className="bpm-step" onClick={() => updateBpm(bpm - 1)} aria-label="Decrease BPM">
            −
          </button>
          <label>
            <span className="sr-only">Session BPM</span>
            <input
              type="number"
              min={BPM_MIN}
              max={BPM_MAX}
              step={0.1}
              value={bpm}
              onChange={(event) => updateBpm(Number(event.target.value))}
            />
            BPM
          </label>
          <button type="button" className="bpm-step" onClick={() => updateBpm(bpm + 1)} aria-label="Increase BPM">
            +
          </button>
          <input
            type="range"
            min={BPM_MIN}
            max={BPM_MAX}
            step={1}
            value={bpm}
            aria-label="BPM slider"
            onChange={(event) => updateBpm(Number(event.target.value))}
          />
          <div className="chip-row">
            {BPM_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                className={`chip ${bpm === preset ? "active" : ""}`}
                aria-pressed={bpm === preset}
                onClick={() => updateBpm(preset)}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
        <nav className="tools-pills" aria-label="Tool sections">
          {PILLS.map((pill) => (
            <a key={pill.href} href={pill.href} aria-current={active === pill.href ? "location" : undefined}>
              {pill.label}
            </a>
          ))}
        </nav>
      </div>

      <TimingPanel bpm={bpm} />
      <KeyMap />
      <Arrangement bpm={bpm} />
      <Checklist />

      <div className="cross-links">
        <Link className="panel" href="/gear">
          <span>Dial in your rack</span>
          <strong>Browse Plugins & Gear →</strong>
        </Link>
        <Link className="panel" href="#waitlist">
          <span>Get the free Tech House Ableton 12 rack & template pack</span>
          <strong>Join the waitlist →</strong>
        </Link>
      </div>

      <Waitlist />
    </div>
  );
}
