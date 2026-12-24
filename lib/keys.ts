export const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;
export type NoteName = (typeof NOTE_NAMES)[number];

export const SCALES = {
  minor: { label: "Natural minor", steps: [0, 2, 3, 5, 7, 8, 10] },
  phrygian: { label: "Phrygian", steps: [0, 1, 3, 5, 7, 8, 10] },
  dorian: { label: "Dorian", steps: [0, 2, 3, 5, 7, 9, 10] },
  harmonic: { label: "Harmonic minor", steps: [0, 2, 3, 5, 7, 8, 11] },
} as const;

export type ScaleId = keyof typeof SCALES;

export const SWEET_SPOTS: NoteName[] = ["E", "F", "F#", "G", "G#"];

export function midiNumber(note: NoteName, octave: number): number {
  return (octave + 1) * 12 + NOTE_NAMES.indexOf(note);
}

export function midiToHz(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

export function noteHz(note: NoteName, octave: number): number {
  return midiToHz(midiNumber(note, octave));
}

export function isSweetSpot(note: NoteName, octave: number): boolean {
  return octave === 1 && SWEET_SPOTS.includes(note);
}

export function scaleNotes(root: NoteName, scale: ScaleId): NoteName[] {
  const start = NOTE_NAMES.indexOf(root);
  return SCALES[scale].steps.map((step) => NOTE_NAMES[(start + step) % 12]);
}

export type KeyReading = {
  note: NoteName;
  octave: number;
  midi: number;
  fundamental: number;
  second: number;
  third: number;
  sweet: boolean;
  highPassHz: number;
  subLowPassHz: number;
  kickBodyHz: number;
  monoBelowHz: number;
  operatorTip: string;
  eqTip: string;
  systemNote: string;
};

export function readKey(note: NoteName, octave: number): KeyReading {
  const fundamental = noteHz(note, octave);
  const second = fundamental * 2;
  const third = fundamental * 3;
  const sweet = isSweetSpot(note, octave);
  const highPassHz = Math.max(25, Math.round(fundamental * 0.72));
  const subLowPassHz = Math.round(Math.min(120, Math.max(80, second * 1.15)));
  const kickBodyHz = Math.round(fundamental * 1.8);

  let systemNote = "Usable, but check the fundamental on a club system before you lock the arrangement.";
  if (sweet) {
    systemNote = "Club-system sweet spot. E1–G#1 sits where large rigs still move air without turning the kick into rumble.";
  } else if (fundamental < 40) {
    systemNote = "Below the usual club pocket. Many rigs roll this off, so the kick can disappear even when the meters look loud.";
  } else if (fundamental > 55) {
    systemNote = "Above the usual club pocket. The groove can feel thin on a big system unless the kick body is reinforced.";
  }

  return {
    note,
    octave,
    midi: midiNumber(note, octave),
    fundamental,
    second,
    third,
    sweet,
    highPassHz,
    subLowPassHz,
    kickBodyHz,
    monoBelowHz: 120,
    operatorTip: `Operator: set Osc A to Fixed and type ${fundamental.toFixed(3)} Hz, or play MIDI ${midiNumber(note, octave)} with Fine at 0. Keep the sub as a sine or a very soft saw.`,
    eqTip: `EQ Eight on the sub: high-pass ${highPassHz} Hz, low-pass ${subLowPassHz} Hz. On the kick, leave the fundamental and add click around 2–5 kHz. Sum both to mono below 120 Hz.`,
    systemNote,
  };
}

export function scaleReadings(root: NoteName, octave: number, scale: ScaleId) {
  const start = NOTE_NAMES.indexOf(root);
  return SCALES[scale].steps.map((step) => {
    const note = NOTE_NAMES[(start + step) % 12];
    const noteOctave = start + step >= 12 ? octave + 1 : octave;
    return {
      note,
      octave: noteOctave,
      hz: noteHz(note, noteOctave),
      sweet: isSweetSpot(note, noteOctave),
    };
  });
}
