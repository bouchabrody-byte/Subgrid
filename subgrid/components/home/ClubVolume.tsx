"use client";

import { useClub } from "@/components/club/ClubAudioProvider";

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2 6h3l4-3v10L5 10H2V6z" fill="currentColor" />
      {muted ? <path d="M11 5l4 6M15 5l-4 6" stroke="currentColor" strokeWidth="1.4" /> : <path d="M11.2 5.2a3.2 3.2 0 0 1 0 5.6" fill="none" stroke="currentColor" strokeWidth="1.4" />}
    </svg>
  );
}

export function ClubVolume() {
  const { volume, setVolume } = useClub();
  const pct = Math.round(volume * 100);
  const bars = 5;
  const lit = Math.round(volume * bars);
  return (
    <div className="club-volume">
      <button
        type="button"
        className="club-volume__mute"
        aria-label={volume === 0 ? "Unmute club groove" : "Mute club groove"}
        aria-pressed={volume === 0}
        onClick={() => setVolume(volume === 0 ? 0.88 : 0)}
      >
        <SpeakerIcon muted={volume === 0} />
      </button>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={pct}
        aria-label="Club volume"
        aria-valuetext={`${pct}%`}
        onChange={(event) => setVolume(Number(event.currentTarget.value) / 100)}
      />
      <span className="club-volume__meter" aria-hidden="true">
        {Array.from({ length: bars }, (_, i) => (
          <i key={i} className={i < lit ? "on" : ""} />
        ))}
      </span>
      <span className="club-volume__pct" aria-hidden="true">
        {pct}
      </span>
    </div>
  );
}
