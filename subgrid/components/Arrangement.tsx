"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import {
  LAYERS,
  PRESETS,
  locatorSheet,
  presetById,
  sectionEndBar,
  totalBars,
} from "@/lib/arrangement";
import { barsToSeconds, formatClock } from "@/lib/timing";

export function Arrangement({ bpm }: { bpm: number }) {
  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const preset = presetById(presetId);
  const [sectionId, setSectionId] = useState(preset.sections[0].id);
  const active = preset.sections.find((section) => section.id === sectionId) ?? preset.sections[0];
  const bars = totalBars(preset);

  const textSheet = useMemo(() => locatorSheet(preset, bpm, "text"), [preset, bpm]);
  const csvSheet = useMemo(() => locatorSheet(preset, bpm, "csv"), [preset, bpm]);

  function choosePreset(id: string) {
    const next = presetById(id);
    setPresetId(next.id);
    setSectionId(next.sections[0].id);
  }

  return (
    <section className="section" id="arrangement">
      <div className="section-head">
        <div>
          <p className="kicker">T-03</p>
          <h2>Tech house arrangement blueprint</h2>
          <p>
            Bar-by-bar timeline synced to {bpm} BPM. Switch presets, inspect each section, and
            copy an Ableton Live 12 locator sheet.
          </p>
        </div>
        <div className="chip-row">
          <CopyButton value={textSheet} label="Copy locator sheet" />
          <CopyButton value={csvSheet} label="Copy CSV" />
        </div>
      </div>

      <div className="preset-tabs">
        {PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`chip ${item.id === preset.id ? "active" : ""}`}
            aria-pressed={item.id === preset.id}
            onClick={() => choosePreset(item.id)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <p className="note" style={{ marginBottom: 12 }}>
        {preset.summary} Length {bars} bars · {formatClock(barsToSeconds(bpm, bars))}.
      </p>
      <p className="swipe-hint">Swipe timeline →</p>

      <div className="panel">
        <div className="timeline">
          <div className="timeline-row">
            <span>Sections</span>
            <div className="blocks">
              {preset.sections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  className={`block on ${section.id === active.id ? "selected" : ""}`}
                  style={{ flex: section.bars }}
                  onClick={() => setSectionId(section.id)}
                >
                  {section.name}
                </button>
              ))}
            </div>
          </div>
          {LAYERS.map((layer) => (
            <div className="timeline-row" key={layer.id}>
              <span>{layer.label}</span>
              <div className="blocks">
                {preset.sections.map((section) => {
                  const on = section.layers.includes(layer.id);
                  return (
                    <button
                      key={`${layer.id}-${section.id}`}
                      type="button"
                      className={`block ${on ? "on" : ""} ${section.id === active.id ? "selected" : ""}`}
                      style={{ flex: section.bars }}
                      onClick={() => setSectionId(section.id)}
                      aria-label={`${layer.label} ${on ? "on" : "off"} in ${section.name}`}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="section-notes card">
          <h3>
            {active.name} · bars {active.startBar}–{sectionEndBar(active)}
          </h3>
          <div className="metric">
            <span>Starts at</span>
            <b>{formatClock(barsToSeconds(bpm, active.startBar - 1))}</b>
          </div>
          <div className="metric">
            <span>Section length</span>
            <b>
              {active.bars} bars · {formatClock(barsToSeconds(bpm, active.bars))}
            </b>
          </div>
          <p className="note" style={{ marginTop: 10 }}>
            {active.note}
          </p>
        </div>
      </div>
    </section>
  );
}
