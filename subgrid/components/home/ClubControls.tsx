"use client";

import { useClub } from "@/components/club/ClubAudioProvider";
import { ClubVolume } from "@/components/home/ClubVolume";

export function ClubControls() {
  const club = useClub();
  const playing = club.status === "playing";
  const label = !club.supported
    ? "SOUND UNAVAILABLE"
    : club.status === "starting"
      ? "STARTING…"
      : club.status === "error"
        ? "TAP TO RETRY"
        : playing
          ? `❚❚ LIVE · ${club.bpm} BPM · PAUSE`
          : club.status === "idle" && !club.getEngine() && typeof navigator !== "undefined" && navigator.userActivation && !navigator.userActivation.isActive
            ? "▶ DROP THE BEAT · SOUND ON"
            : "▶ DROP THE BEAT · SOUND ON";

  return (
    <div className="club-controls">
      <button
        type="button"
        className="club-audio-cta"
        aria-pressed={playing}
        aria-label={playing ? "Pause club groove" : "Play club groove"}
        disabled={!club.supported}
        onClick={() => void club.toggle()}
      >
        {label}
      </button>
      <div className="club-bpm" role="group" aria-label="Club BPM">
        <button type="button" onClick={() => club.setBpm(club.bpm - 1)} aria-label="Decrease BPM">
          −
        </button>
        <span
          className="club-bpm__value"
          role="spinbutton"
          tabIndex={0}
          aria-valuemin={120}
          aria-valuemax={136}
          aria-valuenow={club.bpm}
          aria-label="Club BPM"
          onKeyDown={(event) => {
            if (event.key === "ArrowUp" || event.key === "ArrowRight") {
              event.preventDefault();
              club.setBpm(club.bpm + 1);
            }
            if (event.key === "ArrowDown" || event.key === "ArrowLeft") {
              event.preventDefault();
              club.setBpm(club.bpm - 1);
            }
          }}
        >
          {club.bpm} BPM
        </span>
        <button type="button" onClick={() => club.setBpm(club.bpm + 1)} aria-label="Increase BPM">
          +
        </button>
      </div>
      <button
        type="button"
        className="club-lights"
        aria-pressed={club.lightsOn}
        aria-label="Club lights"
        onClick={() => club.setLights(!club.lightsOn)}
      >
        <i className={`led ${club.lightsOn ? "on" : ""}`} />
        LIGHTS {club.lightsOn ? "ON" : "OFF"}
      </button>
      <ClubVolume />
      <p className="sr-only" aria-live="polite">
        {playing ? `MADNESS playing at ${club.bpm} BPM` : "MADNESS paused"}
      </p>
    </div>
  );
}
