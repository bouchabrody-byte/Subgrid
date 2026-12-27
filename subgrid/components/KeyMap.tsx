"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import {
  NOTE_NAMES,
  SCALES,
  SWEET_SPOTS,
  readKey,
  scaleReadings,
  type NoteName,
  type ScaleId,
} from "@/lib/keys";

const OCTAVES = [0, 1, 2];

function stripPosition(hz: number): number {
  const min = 28;
  const max = 90;
  return Math.min(100, Math.max(0, ((hz - min) / (max - min)) * 100));
}

export function KeyMap() {
  const [root, setRoot] = useState<NoteName>("F#");
  const [octave, setOctave] = useState(1);
  const [scale, setScale] = useState<ScaleId>("phrygian");

  const reading = useMemo(() => readKey(root, octave), [root, octave]);
  const degrees = useMemo(() => scaleReadings(root, octave, scale), [root, octave, scale]);
  const scaleSet = useMemo(() => new Set(degrees.map((degree) => degree.note)), [degrees]);

  return (
    <section className="section" id="tuning">
      <div className="section-head">
        <div>
          <p className="kicker">T-02</p>
          <h2>Kick & sub-bass key map</h2>
          <p>
            Club systems like a kick fundamental in E1–G#1. Pick a root and scale to see the
            exact Hertz, harmonics, and Ableton EQ Eight / Operator tuning.
          </p>
        </div>
      </div>

      <div className="key-layout">
        <div className="panel">
          <div className="field">
            <label htmlFor="root-key">Root key</label>
            <select
              id="root-key"
              value={root}
              onChange={(event) => setRoot(event.target.value as NoteName)}
            >
              {NOTE_NAMES.map((note) => (
                <option key={note} value={note}>
                  {note}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="octave">Octave</label>
            <select
              id="octave"
              value={octave}
              onChange={(event) => setOctave(Number(event.target.value))}
            >
              {OCTAVES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="scale">Scale</label>
            <select
              id="scale"
              value={scale}
              onChange={(event) => setScale(event.target.value as ScaleId)}
            >
              {Object.entries(SCALES).map(([id, value]) => (
                <option key={id} value={id}>
                  {value.label}
                </option>
              ))}
            </select>
          </div>
          <p className="note">
            Sweet spots in octave 1: {SWEET_SPOTS.join(" · ")}. Amber bars on the keyboard mark
            those notes.
          </p>
        </div>

        <div className="panel">
          <div className="hz-hero">
            <span className="kicker">
              {reading.note}
              {reading.octave} · MIDI {reading.midi}
              {reading.sweet ? " · club sweet spot" : ""}
            </span>
            <b>{reading.fundamental.toFixed(3)} Hz</b>
            <CopyButton value={reading.fundamental.toFixed(3)} label="Copy Hz" />
            {reading.sweet ? <span className="sweet-badge">CLUB SWEET SPOT</span> : null}
          </div>
          <p className="note">{reading.systemNote}</p>
          <div className="metric">
            <span>2nd harmonic</span>
            <b>{reading.second.toFixed(3)} Hz</b>
          </div>
          <div className="metric">
            <span>3rd harmonic</span>
            <b>{reading.third.toFixed(3)} Hz</b>
          </div>
          <div className="metric">
            <span>Sub high-pass</span>
            <b>{reading.highPassHz} Hz</b>
          </div>
          <div className="metric">
            <span>Sub low-pass</span>
            <b>{reading.subLowPassHz} Hz</b>
          </div>
          <div className="metric">
            <span>Kick body center</span>
            <b>{reading.kickBodyHz} Hz</b>
          </div>
          <div className="metric">
            <span>Mono below</span>
            <b>{reading.monoBelowHz} Hz</b>
          </div>
          <p className="note" style={{ marginTop: 12 }}>
            {reading.operatorTip}
          </p>
          <CopyButton value={reading.operatorTip} label="Copy Operator tip" />
          <p className="note">{reading.eqTip}</p>
          <CopyButton value={reading.eqTip} label="Copy EQ tip" />

          <div className="piano" role="list">
            {NOTE_NAMES.map((note) => {
              const selected = note === root;
              const sweet = octave === 1 && SWEET_SPOTS.includes(note);
              const inScale = scaleSet.has(note);
              return (
                <button
                  key={note}
                  type="button"
                  className={`${selected ? "selected" : ""} ${sweet ? "sweet" : ""} ${inScale ? "in-scale" : ""}`}
                  onClick={() => setRoot(note)}
                  aria-pressed={selected}
                >
                  <span>{note}</span>
                </button>
              );
            })}
          </div>

          <div className="freq-strip" aria-hidden="true">
            <div className="freq-mark" style={{ left: `${stripPosition(reading.fundamental).toFixed(2)}%` }}>
              <span>F0</span>
            </div>
            <div className="freq-mark" style={{ left: `${stripPosition(reading.second).toFixed(2)}%` }}>
              <span>2nd</span>
            </div>
          </div>
          <p className="note" style={{ marginTop: 8 }}>
            Scale degrees in octave {octave}:{" "}
            {degrees
              .map((degree) => `${degree.note}${degree.octave} ${degree.hz.toFixed(2)} Hz`)
              .join(" · ")}
          </p>
        </div>
      </div>
    </section>
  );
}
