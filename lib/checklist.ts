export type CheckItem = {
  id: string;
  group: string;
  title: string;
  detail: string;
};

export const CHECKLIST: CheckItem[] = [
  {
    id: "lufs",
    group: "Loudness",
    title: "Integrated loudness for a club master",
    detail: "Aim for about −9 to −7 LUFS integrated on a DJ / club master. Streaming targets are quieter; do not chase −6 LUFS if the kick starts to smear.",
  },
  {
    id: "true-peak",
    group: "Loudness",
    title: "True peak ceiling",
    detail: "Keep true peak at or below −1.0 dBTP so club limiters and lossy encodes do not clip the kick transient.",
  },
  {
    id: "mono-low",
    group: "Low end",
    title: "Mono low-end cutoff",
    detail: "Sum the mix to mono below 120 Hz. Kick and rolling sub should share one center image on a club system.",
  },
  {
    id: "same-key",
    group: "Low end",
    title: "Kick and sub share a root",
    detail: "Tune the kick fundamental and the sub to the same note. E1–G#1 is the usual club pocket.",
  },
  {
    id: "headroom",
    group: "Low end",
    title: "Kick-to-sub headroom",
    detail: "Leave about 3–6 dB of space so the kick transient still punches after the sub is in. If the master limiter is always working, the sub is too loud.",
  },
  {
    id: "sidechain",
    group: "Low end",
    title: "Sidechain recovers before the next kick",
    detail: "Compressor release should land before the next quarter note. At 128 BPM, start with a 1/8-note release and tighten from there.",
  },
  {
    id: "tails",
    group: "Space",
    title: "Reverb and delay tails stay out of the groove",
    detail: "High-pass returns, tempo-lock pre-delay, and duck or mute long tails on every drop downbeat.",
  },
  {
    id: "hats",
    group: "Space",
    title: "Hats and perc stay above the mud",
    detail: "High-pass hats and percussion so they do not fight the kick body around 150–300 Hz.",
  },
  {
    id: "intro",
    group: "DJ phrasing",
    title: "DJ intro phrasing",
    detail: "Give the intro 16 or 32 bars of mixable drums. No lead vocal and no long riser in the first phrase.",
  },
  {
    id: "outro",
    group: "DJ phrasing",
    title: "DJ outro phrasing",
    detail: "End with 16 or 32 bars of drums. Fade the sub early so the next record has a clean bed.",
  },
  {
    id: "reference",
    group: "Translation",
    title: "Reference on more than headphones",
    detail: "Check the low end on monitors or a club system. Headphones hide phase and mono problems below 120 Hz.",
  },
  {
    id: "export",
    group: "Translation",
    title: "Export a DJ-ready master",
    detail: "Print a 24-bit WAV master, then a 320 kbps MP3 for pools. Keep the session peak below the true-peak ceiling before limiting.",
  },
];

export const CHECKLIST_STORAGE_KEY = "subgrid-checklist-v1";
