function noteMs(bpm, division, feel) {
  const straight = 240000 / (bpm * division);
  if (feel === "dotted") return straight * 1.5;
  if (feel === "triplet") return straight * (2 / 3);
  return straight;
}

function midiToHz(midi) {
  return 440 * 2 ** ((midi - 69) / 12);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const quarter = noteMs(128, 4, "straight");
assert(Math.abs(quarter - 468.75) < 1e-9, `quarter ms ${quarter}`);
assert(Math.abs(noteMs(128, 8, "dotted") - 351.5625) < 1e-9, "dotted eighth");
assert(Math.abs(noteMs(128, 8, "triplet") - 156.25) < 1e-9, "triplet eighth");
assert(Math.abs(1000 / quarter - 2.1333333333333333) < 1e-12, "quarter hz");

const e1 = midiToHz(28);
assert(Math.abs(e1 - 41.20344461410875) < 1e-9, `E1 ${e1}`);
const f1 = midiToHz(29);
assert(Math.abs(f1 - 43.653528929125486) < 1e-9, `F1 ${f1}`);

const bar = 240 / 128;
assert(Math.abs(bar - 1.875) < 1e-12, "bar seconds");
assert(Math.abs(16 * bar - 30) < 1e-12, "16 bars at 128");

console.log("math checks passed");
