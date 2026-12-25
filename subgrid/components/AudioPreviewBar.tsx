"use client";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function AudioPreviewBar({
  id,
  label,
  accent = "lime",
  playing,
  progress,
  elapsed,
  duration,
  onToggle,
  onSeek,
}: {
  id: string;
  label?: string;
  accent?: "lime" | "amber";
  playing: boolean;
  progress: number;
  elapsed: number;
  duration: number;
  onToggle: () => void;
  onSeek: (ratio: number) => void;
}) {
  const ratio = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
  return (
    <div className={`audio-bar audio-bar--${accent} ${playing ? "is-playing" : ""}`} data-preview-id={id}>
      <button
        type="button"
        className="audio-bar__play"
        onClick={onToggle}
        aria-pressed={playing}
        aria-label={playing ? `Pause ${label ?? "preview"}` : `Play ${label ?? "preview"}`}
      >
        <span aria-hidden="true">{playing ? "❚❚" : "▶"}</span>
        <span>{playing ? "Pause" : "Preview"}</span>
        {playing ? (
          <span className="audio-bar__eq" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        ) : null}
      </button>
      <label className="audio-bar__seek">
        <span className="sr-only">Seek preview</span>
        <input
          type="range"
          min={0}
          max={1000}
          step={1}
          value={Math.round(ratio * 1000)}
          aria-label="Seek preview"
          onChange={(event) => onSeek(Number(event.currentTarget.value) / 1000)}
        />
        <i style={{ width: `${Math.round(ratio * 100)}%` }} />
      </label>
      <span className="audio-bar__time">
        {formatTime(elapsed)} / {formatTime(duration)}
      </span>
    </div>
  );
}
