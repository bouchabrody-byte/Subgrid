"use client";

import Link from "next/link";
import { ClubVisualizer } from "@/components/ClubVisualizer";
import { useClub } from "@/components/club/ClubAudioProvider";
import { PRESETS } from "@/lib/arrangement";
import { CLUB_TRACK_TITLE } from "@/lib/club-track";
import { readKey } from "@/lib/keys";
import { barSeconds, barsToSeconds, formatClock, formatMs, noteMs } from "@/lib/timing";

const CLUB_CHIPS = [120, 126, 130, 134, 136] as const;
const LABELS = ["DJ INTRO", "GROOVE", "DROP 1", "BREAK", "BUILD", "DROP 2", "OUTRO"];

export function SignalConsole() {
  const club = useClub();
  const bpm = club.bpm;
  const key = readKey("F", 1);
  const preset = PRESETS[0]!;
  const bars = preset.sections.reduce((sum, section) => sum + section.bars, 0);

  return (
    <div className="signal-console signal-console--stage">
      <div className="signal-console__head">
        <span>{CLUB_TRACK_TITLE} · SESSION</span>
        <span className={club.isPlaying ? "is-live" : ""}>
          <i className={`led ${club.isPlaying ? "on" : ""}`} />
          {club.isPlaying ? "LIVE" : "STANDBY"}
        </span>
      </div>
      <div className="signal-console__bpm">
        <div className="readout readout--bpm">
          <div className={`pulse-ring ${club.reducedMotion || !club.isPlaying ? "is-static" : ""}`}>
            <b className="readout__value">{bpm}</b>
            <span className="readout__label">BPM</span>
          </div>
        </div>
        <div className="readout">
          <b className="readout__value">
            {formatMs(noteMs(bpm, 4, "straight"))}
            <span className="readout__unit">ms</span>
          </b>
          <span className="readout__label">1/4</span>
        </div>
        <div className="readout">
          <b className="readout__value">
            {formatMs(noteMs(bpm, 8, "dotted"))}
            <span className="readout__unit">ms</span>
          </b>
          <span className="readout__label">1/8D</span>
        </div>
      </div>
      <div className="beat-leds" aria-hidden="true">
        {[0, 1, 2, 3].map((index) => (
          <span key={index} className={club.beat === index ? "on" : ""}>
            {index + 1}
          </span>
        ))}
      </div>
      <div className="signal-console__cells">
        <div>
          <span>SUB · F1</span>
          <b>{key.fundamental.toFixed(3)} Hz</b>
        </div>
        <div>
          <span>MONO &lt; 120 Hz</span>
          <b>120 Hz</b>
        </div>
        <div>
          <span>BAR</span>
          <b>{barSeconds(bpm).toFixed(3)} s</b>
        </div>
        <div>
          <span>{bars} BARS</span>
          <b>{formatClock(barsToSeconds(bpm, bars))}</b>
        </div>
      </div>
      <div className="structure-strip" style={{ ["--sweep" as string]: `${(32 * 60) / bpm}s` }}>
        {preset.sections.map((section, index) => (
          <span key={section.id} style={{ flex: section.bars }}>
            {LABELS[index] ?? section.name}
          </span>
        ))}
        <i className="structure-playhead" />
      </div>
      <div className="chip-row">
        {CLUB_CHIPS.map((presetBpm) => (
          <button
            key={presetBpm}
            type="button"
            className={`chip ${bpm === presetBpm ? "active" : ""}`}
            aria-pressed={bpm === presetBpm}
            onClick={() => club.setBpm(presetBpm)}
          >
            {presetBpm}
          </button>
        ))}
      </div>
      <Link className="console-link" href="/tools#bpm">
        Open timing calculator →
      </Link>
      <ClubVisualizer />
    </div>
  );
}
