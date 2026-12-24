export const BPM_MIN = 80;
export const BPM_MAX = 160;
export const BPM_DEFAULT = 128;
export const BPM_PRESETS = [124, 126, 128, 130, 132] as const;

export const DIVISIONS = [1, 2, 4, 8, 16, 32, 64] as const;
export type Feel = "straight" | "dotted" | "triplet";
export const FEELS: Feel[] = ["straight", "dotted", "triplet"];

export function clampBpm(value: number): number {
  if (!Number.isFinite(value)) return BPM_DEFAULT;
  return Math.min(BPM_MAX, Math.max(BPM_MIN, Math.round(value * 10) / 10));
}

export function noteMs(bpm: number, division: number, feel: Feel): number {
  const straight = 240000 / (bpm * division);
  if (feel === "dotted") return straight * 1.5;
  if (feel === "triplet") return straight * (2 / 3);
  return straight;
}

export function noteHz(ms: number): number {
  return ms === 0 ? 0 : 1000 / ms;
}

export function barSeconds(bpm: number): number {
  return 240 / bpm;
}

export function barsToSeconds(bpm: number, bars: number): number {
  return bars * barSeconds(bpm);
}

export function formatMs(ms: number): string {
  return ms >= 100 ? ms.toFixed(2) : ms.toFixed(3);
}

export function formatHz(hz: number): string {
  if (hz >= 100) return hz.toFixed(2);
  if (hz >= 10) return hz.toFixed(3);
  return hz.toFixed(4);
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe - minutes * 60;
  const whole = Math.floor(seconds);
  const millis = Math.round((seconds - whole) * 1000);
  const carry = millis === 1000;
  const shownMillis = carry ? 0 : millis;
  const shownWhole = carry ? whole + 1 : whole;
  const shownMinutes = shownWhole === 60 ? minutes + 1 : minutes;
  const shownSeconds = shownWhole === 60 ? 0 : shownWhole;
  return `${shownMinutes}:${String(shownSeconds).padStart(2, "0")}.${String(shownMillis).padStart(3, "0")}`;
}

export type TimingRow = {
  division: number;
  label: string;
  straightMs: number;
  dottedMs: number;
  tripletMs: number;
  straightHz: number;
  dottedHz: number;
  tripletHz: number;
};

export function timingTable(bpm: number): TimingRow[] {
  return DIVISIONS.map((division) => {
    const straightMs = noteMs(bpm, division, "straight");
    const dottedMs = noteMs(bpm, division, "dotted");
    const tripletMs = noteMs(bpm, division, "triplet");
    return {
      division,
      label: `1/${division}`,
      straightMs,
      dottedMs,
      tripletMs,
      straightHz: noteHz(straightMs),
      dottedHz: noteHz(dottedMs),
      tripletHz: noteHz(tripletMs),
    };
  });
}

export type ReverbRecipe = {
  id: string;
  name: string;
  intent: string;
  predelayMs: number;
  decayMs: number;
  predelayNote: string;
  decayNote: string;
  liveTip: string;
};

export function clubReverbs(bpm: number): ReverbRecipe[] {
  const tightPredelay = noteMs(bpm, 64, "straight");
  const tightDecay = noteMs(bpm, 8, "straight") * 1.35;
  const slapPredelay = noteMs(bpm, 32, "straight");
  const slapDecay = noteMs(bpm, 8, "straight");
  const hallPredelay = noteMs(bpm, 16, "straight");
  const hallDecay = noteMs(bpm, 2, "straight");

  return [
    {
      id: "tight-room",
      name: "Tight room",
      intent: "Keep the kick transient dry. The room should die before the next offbeat hat.",
      predelayMs: tightPredelay,
      decayMs: tightDecay,
      predelayNote: "1/64",
      decayNote: "1.35 × 1/8",
      liveTip: "Reverb: Predelay locked near 1/64, Decay under a quarter note, High Cut around 8–10 kHz.",
    },
    {
      id: "vocal-slap",
      name: "Vocal slap",
      intent: "A short plate or slap that answers the hook and clears before the next clap.",
      predelayMs: slapPredelay,
      decayMs: slapDecay,
      predelayNote: "1/32",
      decayNote: "1/8",
      liveTip: "Delay or Echo at 1/16–1/8 with a high-passed return. Duck the send from the kick.",
    },
    {
      id: "festival-hall",
      name: "Festival hall",
      intent: "A long tail for breakdowns only. High-pass the return and mute it on the drop.",
      predelayMs: hallPredelay,
      decayMs: hallDecay,
      predelayNote: "1/16",
      decayNote: "1/2",
      liveTip: "Hall decay near a half note, Predelay 1/16, then automate the send to zero on beat 1 of the drop.",
    },
  ];
}

export type LiveCopy = {
  id: string;
  device: string;
  label: string;
  value: string;
  hint: string;
};

export function liveCopies(bpm: number): LiveCopy[] {
  const sixteenth = noteMs(bpm, 16, "straight");
  const eighth = noteMs(bpm, 8, "straight");
  const dottedEighth = noteMs(bpm, 8, "dotted");
  const quarter = noteMs(bpm, 4, "straight");
  const eighthHz = noteHz(eighth);
  const quarterHz = noteHz(quarter);

  return [
    {
      id: "delay-8",
      device: "Delay",
      label: "1/8 straight",
      value: `${formatMs(eighth)} ms`,
      hint: "Sync off. Time = this value. Feedback 15–25% for a club throw.",
    },
    {
      id: "delay-dot8",
      device: "Delay",
      label: "1/8 dotted",
      value: `${formatMs(dottedEighth)} ms`,
      hint: "Classic off-grid vocal delay. Keep the return high-passed above 200 Hz.",
    },
    {
      id: "echo-16",
      device: "Echo",
      label: "1/16 straight",
      value: `${formatMs(sixteenth)} ms`,
      hint: "Echo Time L / R. Use a short feedback so repeats die inside the bar.",
    },
    {
      id: "echo-8",
      device: "Echo",
      label: "1/8 straight",
      value: `${formatMs(eighth)} ms`,
      hint: "Rolling hat and perc throws. Gate or duck the return under the kick.",
    },
    {
      id: "lfo-8",
      device: "Auto Filter",
      label: "LFO 1/8",
      value: `${formatHz(eighthHz)} Hz`,
      hint: "Rate when Sync is off. For locked grooves, use Sync and pick 1/8 instead.",
    },
    {
      id: "lfo-4",
      device: "Auto Filter",
      label: "LFO 1/4",
      value: `${formatHz(quarterHz)} Hz`,
      hint: "Slow filter pulse on a rolling bass. Amount stays modest so the sub stays stable.",
    },
    {
      id: "comp-tight",
      device: "Compressor",
      label: "Sidechain release, tight",
      value: `${formatMs(sixteenth)} ms`,
      hint: "Release recovers inside the offbeat. Use when the bass should stay almost constant.",
    },
    {
      id: "comp-pump",
      device: "Compressor",
      label: "Sidechain release, pump",
      value: `${formatMs(eighth)} ms`,
      hint: "Release lands before the next kick. The usual dark tech house pump.",
    },
    {
      id: "comp-long",
      device: "Compressor",
      label: "Sidechain release, long",
      value: `${formatMs(dottedEighth)} ms`,
      hint: "Still shorter than a quarter note, so the groove resets on every kick.",
    },
  ];
}

export function delaySheet(bpm: number): string {
  const rows = timingTable(bpm);
  const header = "note,straight_ms,straight_hz,dotted_ms,dotted_hz,triplet_ms,triplet_hz";
  const lines = rows.map((row) =>
    [
      row.label,
      formatMs(row.straightMs),
      formatHz(row.straightHz),
      formatMs(row.dottedMs),
      formatHz(row.dottedHz),
      formatMs(row.tripletMs),
      formatHz(row.tripletHz),
    ].join(","),
  );
  return [`SUBGRID delay sheet @ ${bpm} BPM`, header, ...lines].join("\n");
}
