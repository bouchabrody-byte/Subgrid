"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Arrangement } from "@/components/Arrangement";
import { Checklist } from "@/components/Checklist";
import { KeyMap } from "@/components/KeyMap";
import { PageHeader } from "@/components/PageHeader";
import { TimingPanel } from "@/components/TimingPanel";
import { Waitlist } from "@/components/Waitlist";
import { BPM_MAX, BPM_MIN, BPM_PRESETS, clampBpm, BPM_DEFAULT } from "@/lib/timing";

const TABS = [
  { id: "bpm", label: "BPM & Timing" },
  { id: "tuning", label: "Kick & Sub Hz" },
  { id: "arrangement", label: "Arrangement" },
  { id: "mixdown", label: "Mixdown" },
] as const;

type ToolTab = (typeof TABS)[number]["id"] | "all";

function tabFromHash(hash: string): ToolTab | "waitlist" | null {
  const id = hash.replace(/^#/, "");
  if (id === "waitlist") return "waitlist";
  if (id === "bpm" || id === "tuning" || id === "arrangement" || id === "mixdown") return id;
  return null;
}

export function ToolsWorkspace() {
  const [bpm, setBpm] = useState(BPM_DEFAULT);
  const [tab, setTab] = useState<ToolTab>("bpm");

  function updateBpm(value: number) {
    setBpm(clampBpm(value));
  }

  function chooseTab(next: ToolTab) {
    setTab(next);
    const hash = next === "all" ? "#bpm" : `#${next}`;
    window.history.replaceState(null, "", hash);
    const workspace = document.getElementById("tool-workspace");
    if (workspace && window.scrollY > workspace.offsetTop - 140) {
      workspace.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  useEffect(() => {
    const applyHash = () => {
      const mapped = tabFromHash(window.location.hash);
      if (mapped === "waitlist") {
        document.getElementById("waitlist")?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (mapped) setTab(mapped);
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  const showAll = tab === "all";

  return (
    <div className="tools-workspace wrap page-enter">
      <PageHeader
        kicker="TOOLS · ABLETON LIVE 12"
        title="Producer Toolkit"
        lead="BPM timing, kick/sub tuning, arrangement locators, and mixdown checks—synced to one session tempo."
      />

      <div className="tools-bar">
        <div className="tools-tabs" role="tablist" aria-label="Studio tools">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              className={`tools-tab ${tab === item.id ? "active" : ""}`}
              aria-selected={tab === item.id}
              onClick={() => chooseTab(item.id)}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            className={`tools-tab ${tab === "all" ? "active" : ""}`}
            aria-pressed={tab === "all"}
            onClick={() => chooseTab(tab === "all" ? "bpm" : "all")}
          >
            All
          </button>
        </div>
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
      </div>

      <div className="panel-swap" id="tool-workspace" key={tab}>
        {showAll || tab === "bpm" ? <TimingPanel bpm={bpm} /> : null}
        {showAll || tab === "tuning" ? <KeyMap /> : null}
        {showAll || tab === "arrangement" ? <Arrangement bpm={bpm} /> : null}
        {showAll || tab === "mixdown" ? <Checklist /> : null}
      </div>

      <div className="cross-links">
        <Link className="panel" href="/gear">
          <span>Dial in your rack</span>
          <strong>Browse Plugins & Gear →</strong>
        </Link>
        <Link className="panel" href="/packs">
          <span>Preview the club catalog</span>
          <strong>Preview Sample Packs →</strong>
        </Link>
      </div>

      <Waitlist />
    </div>
  );
}
