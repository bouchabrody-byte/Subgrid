import { barsToSeconds, formatClock } from "./timing";

export const LAYER_IDS = ["kick", "sub", "hat", "clap", "perc", "vocal", "fx"] as const;
export type LayerId = (typeof LAYER_IDS)[number];

export const LAYERS: { id: LayerId; label: string }[] = [
  { id: "kick", label: "Kick" },
  { id: "sub", label: "Rolling Sub" },
  { id: "hat", label: "Offbeat Hat" },
  { id: "clap", label: "Clap" },
  { id: "perc", label: "Perc Loop" },
  { id: "vocal", label: "Vocal Hook" },
  { id: "fx", label: "FX / Riser" },
];

export type Section = {
  id: string;
  name: string;
  startBar: number;
  bars: number;
  layers: LayerId[];
  note: string;
};

export type ArrangementPreset = {
  id: string;
  name: string;
  summary: string;
  sections: Section[];
};

function section(
  id: string,
  name: string,
  startBar: number,
  bars: number,
  layers: LayerId[],
  note: string,
): Section {
  return { id, name, startBar, bars, layers, note };
}

export const PRESETS: ArrangementPreset[] = [
  {
    id: "peak-time",
    name: "Peak-Time Club",
    summary: "144 bars. DJ-friendly intro, two full drops, and a breakdown that still leaves a pulse.",
    sections: [
      section(
        "intro",
        "DJ Intro",
        1,
        16,
        ["kick", "hat", "perc"],
        "Keep the first 16 bars mixable: kick, offbeat hat, and a quiet perc loop. No vocal, no long riser. A DJ should be able to ride this under the outgoing track.",
      ),
      section(
        "groove",
        "Groove Build",
        17,
        16,
        ["kick", "sub", "hat", "clap", "perc"],
        "Bring the rolling sub in on bar 17 and lock it to the kick key. Add the clap on the 2 and 4. Leave the vocal out so the floor hears the groove first.",
      ),
      section(
        "drop-1",
        "Drop 1",
        33,
        32,
        ["kick", "sub", "hat", "clap", "perc", "vocal"],
        "Drop 1 is the statement. Full drums, rolling bass, and a short vocal hook every 8 bars. Change one perc element at bar 49 so the loop does not flatten.",
      ),
      section(
        "break",
        "Breakdown",
        65,
        16,
        ["hat", "perc", "vocal", "fx"],
        "Pull the kick and sub. Keep a filtered hat or perc so the room does not lose tempo. Let the vocal hook speak, then start the riser in the last 4 bars.",
      ),
      section(
        "build",
        "Build / Fakeout",
        81,
        16,
        ["clap", "perc", "fx"],
        "Snare or clap roll, rising noise, and a one-bar fakeout: drop the energy on bar 95, then hit the real downbeat on bar 97. Do not bring the full sub back early.",
      ),
      section(
        "drop-2",
        "Drop 2",
        97,
        32,
        ["kick", "sub", "hat", "clap", "perc", "vocal", "fx"],
        "Drop 2 should feel like the same record with more pressure. Add a new perc or a wider hat, keep the same kick and sub, and save the biggest vocal chop for bars 113–120.",
      ),
      section(
        "outro",
        "DJ Outro",
        129,
        16,
        ["kick", "hat", "perc"],
        "Strip back to kick, hat, and perc for 16 bars. Fade the sub over the first 4 outro bars so the next DJ has a clean drum bed.",
      ),
    ],
  },
  {
    id: "hypnotic",
    name: "Hypnotic Roller",
    summary: "160 bars. Longer intro, a short breakdown, and a drop that stays locked for the floor.",
    sections: [
      section(
        "intro",
        "DJ Intro",
        1,
        32,
        ["kick", "hat", "perc"],
        "A 32-bar intro gives a DJ room to mix. Introduce the perc loop at bar 17, but keep the sub muted until the groove section.",
      ),
      section(
        "groove",
        "Groove Build",
        33,
        16,
        ["kick", "sub", "hat", "perc"],
        "Let the rolling sub enter alone with the kick. Delay the clap until the drop so the first payoff feels heavier.",
      ),
      section(
        "drop-1",
        "Drop 1",
        49,
        32,
        ["kick", "sub", "hat", "clap", "perc"],
        "Hypnotic means repetition with tiny motion. Automate a filter or a perc send every 8 bars. Hold the vocal back.",
      ),
      section(
        "break",
        "Breakdown",
        81,
        8,
        ["perc", "vocal", "fx"],
        "Only 8 bars. Tease the vocal, keep a tempo reference, and do not open a long hall unless the send is gone by the build.",
      ),
      section(
        "build",
        "Build / Fakeout",
        89,
        8,
        ["clap", "fx"],
        "Short climb. One fakeout hit, then silence for a beat if the room can take it. The sub must return with the kick, not before.",
      ),
      section(
        "drop-2",
        "Drop 2",
        97,
        48,
        ["kick", "sub", "hat", "clap", "perc", "vocal"],
        "The long roller. 48 bars of locked drums. Bring the vocal hook in at bar 113 and take it out again at bar 137 so the last stretch stays hypnotic.",
      ),
      section(
        "outro",
        "DJ Outro",
        145,
        16,
        ["kick", "hat", "perc"],
        "Same drum bed as the intro. A matching outro makes the record easy to mix in a dark room.",
      ),
    ],
  },
  {
    id: "festival",
    name: "Festival Weapon",
    summary: "128 bars. Faster payoff, a hard fakeout, and a second drop built for a big system.",
    sections: [
      section(
        "intro",
        "DJ Intro",
        1,
        16,
        ["kick", "hat"],
        "Festival sets move quickly. 16 bars of kick and hat is enough. Keep the low end mono and obvious from bar 1.",
      ),
      section(
        "groove",
        "Groove Build",
        17,
        8,
        ["kick", "sub", "hat", "clap"],
        "Eight bars only. Establish the rolling bass and the clap, then hit the first drop before the crowd cools off.",
      ),
      section(
        "drop-1",
        "Drop 1",
        25,
        32,
        ["kick", "sub", "hat", "clap", "perc", "fx"],
        "First drop is drums and bass. Save the vocal for later. A short noise hit on bar 25 helps the PA announce the drop.",
      ),
      section(
        "break",
        "Breakdown",
        57,
        16,
        ["vocal", "fx", "perc"],
        "Give the crowd the hook. Keep a perc pulse. High-pass any hall so the return does not eat the next kick.",
      ),
      section(
        "build",
        "Build / Fakeout",
        73,
        16,
        ["clap", "fx", "kick"],
        "Kick returns for 4 bars, drops out for the fakeout, then the real drop hits. Make the fakeout obvious on a festival PA: silence, then weight.",
      ),
      section(
        "drop-2",
        "Drop 2",
        89,
        24,
        ["kick", "sub", "hat", "clap", "perc", "vocal", "fx"],
        "Second drop carries the vocal and the widest drums. Check kick-to-sub headroom here — this is where club systems clip first.",
      ),
      section(
        "outro",
        "DJ Outro",
        113,
        16,
        ["kick", "hat", "perc"],
        "Get back to drums quickly. Festival changeovers need a clean 16-bar outro more than a long ambient tail.",
      ),
    ],
  },
];

export function presetById(id: string): ArrangementPreset {
  return PRESETS.find((preset) => preset.id === id) ?? PRESETS[0];
}

export function totalBars(preset: ArrangementPreset): number {
  const last = preset.sections[preset.sections.length - 1];
  return last.startBar + last.bars - 1;
}

export function sectionEndBar(section: Section): number {
  return section.startBar + section.bars - 1;
}

export function locatorSheet(preset: ArrangementPreset, bpm: number, format: "text" | "csv"): string {
  const rows = preset.sections.map((item) => {
    const startSeconds = barsToSeconds(bpm, item.startBar - 1);
    return {
      name: item.name,
      startBar: item.startBar,
      endBar: sectionEndBar(item),
      bars: item.bars,
      time: formatClock(startSeconds),
      seconds: startSeconds.toFixed(3),
      layers: item.layers.join(" "),
    };
  });

  if (format === "csv") {
    const header = "locator,start_bar,end_bar,bars,time,seconds,layers";
    const lines = rows.map((row) =>
      [row.name, row.startBar, row.endBar, row.bars, row.time, row.seconds, `"${row.layers}"`].join(","),
    );
    return [header, ...lines].join("\n");
  }

  const lines = [
    `SUBGRID locator sheet`,
    `Preset: ${preset.name}`,
    `BPM: ${bpm}`,
    `Bars: ${totalBars(preset)}`,
    `Length: ${formatClock(barsToSeconds(bpm, totalBars(preset)))}`,
    "",
    ...rows.map(
      (row) =>
        `${row.name.padEnd(16)}  bars ${String(row.startBar).padStart(3, " ")}–${String(row.endBar).padStart(3, " ")}  ${row.time}  ${row.seconds}s`,
    ),
    "",
    "In Ableton Live 12, place a locator at each start bar (1.1.1, 17.1.1, …) and name it to match.",
  ];
  return lines.join("\n");
}
