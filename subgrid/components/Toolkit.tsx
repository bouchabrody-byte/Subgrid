"use client";

import { useState } from "react";
import { Arrangement } from "@/components/Arrangement";
import { Checklist } from "@/components/Checklist";
import { GearWall } from "@/components/GearWall";
import { KeyMap } from "@/components/KeyMap";
import { SignupForm } from "@/components/SignupForm";
import { TimingPanel } from "@/components/TimingPanel";
import { VisitTracker } from "@/components/VisitTracker";
import { Waitlist } from "@/components/Waitlist";
import { BPM_DEFAULT, BPM_MAX, BPM_MIN, BPM_PRESETS, clampBpm } from "@/lib/timing";

const NAV = [
  { href: "#timing", label: "Timing" },
  { href: "#keys", label: "Keys" },
  { href: "#arrangement", label: "Arrange" },
  { href: "#checklist", label: "Mixdown" },
  { href: "#gear", label: "Gear" },
  { href: "#waitlist", label: "Pro" },
];

export function Toolkit() {
  const [bpm, setBpm] = useState(BPM_DEFAULT);

  function updateBpm(value: number) {
    setBpm(clampBpm(value));
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="wrap topbar-inner">
          <a className="brand" href="#top">
            <strong>SUBGRID</strong>
            <span>Tech house toolkit</span>
          </a>
          <nav className="nav" aria-label="Toolkit sections">
            {NAV.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="wrap" id="top">
        <section className="hero">
          <p className="kicker">Ableton Live 12 · dark club tech house</p>
          <h1>Lock the groove before the drop.</h1>
          <p>
            BPM-to-millisecond timing, kick and sub tuning, arrangement locators, and a
            club-readiness checklist for hypnotic festival tech house. Free, fast, no login.
          </p>

          <div className="bpm-dock">
            <div className="bpm-readout">
              <b>{bpm.toFixed(bpm % 1 === 0 ? 0 : 1)}</b>
              <span>Session BPM</span>
            </div>
            <div className="bpm-controls">
              <input
                type="range"
                min={BPM_MIN}
                max={BPM_MAX}
                step={1}
                value={bpm}
                aria-label="BPM slider"
                onChange={(event) => updateBpm(Number(event.target.value))}
              />
              <div className="bpm-row">
                <input
                  type="number"
                  min={BPM_MIN}
                  max={BPM_MAX}
                  step={0.1}
                  value={bpm}
                  aria-label="BPM input"
                  onChange={(event) => updateBpm(Number(event.target.value))}
                />
                <div className="presets">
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
            </div>
            <div className="bpm-readout">
              <b style={{ fontSize: 22 }}>{(60000 / bpm).toFixed(2)}</b>
              <span>Quarter ms</span>
            </div>
          </div>
          <div className="hero-capture" id="hero-signup">
            <p className="hero-capture-label">
              <span className="kicker">Free pack + Pro waitlist</span>
              Get the free Dark Tech House Ableton 12 rack &amp; template pack.
            </p>
            <SignupForm variant="hero" idPrefix="hero" />
          </div>
        </section>

        <TimingPanel bpm={bpm} />
        <KeyMap />
        <Arrangement bpm={bpm} />
        <Checklist />
        <GearWall />
        <Waitlist />
        <VisitTracker />

        <footer className="footer">
          SUBGRID is a free producer workspace for dark, rolling tech house. Timing math assumes
          4/4 and A4 = 440 Hz. Checklist progress stays in this browser. Email signups are stored
          for the rack-pack and Pro waitlist and are never listed publicly.
        </footer>
      </main>
    </div>
  );
}
