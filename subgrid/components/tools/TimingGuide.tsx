import Link from "next/link";
import { BPM_PRESETS, clubReverbs, noteMs } from "@/lib/timing";

function formatGuideMs(ms: number): string {
  return ms.toFixed(2);
}

const TABLE_ROWS = BPM_PRESETS.map((bpm) => ({
  bpm,
  quarterMs: noteMs(bpm, 4, "straight"),
  eighthMs: noteMs(bpm, 8, "straight"),
  dottedEighthMs: noteMs(bpm, 8, "dotted"),
  sixteenthMs: noteMs(bpm, 16, "straight"),
}));

const REVERB_RECIPES = clubReverbs(128);

export function TimingGuide() {
  return (
    <div className="tools-workspace wrap">
      <section className="section" id="timing-guide" aria-labelledby="timing-guide-title">
        <div className="section-head">
          <div>
            <p className="kicker">REFERENCE · 4/4</p>
            <h2 id="timing-guide-title">Tech house timing guide for Ableton Live 12</h2>
            <p>
              Note lengths for bouncy, groovy peak-time club tech house. Use these values when you
              set Delay, Echo, and Reverb in Live 12.
            </p>
          </div>
        </div>

        <div className="panel">
          <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>Formulas</h3>
          <ul className="note" style={{ margin: 0, paddingLeft: 18 }}>
            <li>Quarter note in milliseconds = 60,000 / BPM.</li>
            <li>Eighth note = half of a quarter note.</li>
            <li>Sixteenth note = a quarter of a quarter note.</li>
            <li>Dotted note = straight note × 1.5.</li>
            <li>Triplet note = straight note × 2/3.</li>
            <li>Hertz = 1,000 / milliseconds.</li>
          </ul>
        </div>

        <div className="stack" style={{ marginTop: 12 }}>
          <div>
            <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>Note lengths at club tempos</h3>
            <p className="swipe-hint">Swipe table →</p>
            <div className="panel table-wrap">
              <table>
                <caption className="sr-only">
                  Quarter, eighth, dotted eighth, and sixteenth note lengths in milliseconds
                </caption>
                <thead>
                  <tr>
                    <th>BPM</th>
                    <th>Quarter ms</th>
                    <th>Eighth ms</th>
                    <th>Dotted eighth ms</th>
                    <th>Sixteenth ms</th>
                  </tr>
                </thead>
                <tbody>
                  {TABLE_ROWS.map((row) => (
                    <tr key={row.bpm} className={row.bpm === 128 ? "is-focus" : ""}>
                      <td>{row.bpm}</td>
                      <td>{formatGuideMs(row.quarterMs)}</td>
                      <td>{formatGuideMs(row.eighthMs)}</td>
                      <td>{formatGuideMs(row.dottedEighthMs)}</td>
                      <td>{formatGuideMs(row.sixteenthMs)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="note" style={{ marginTop: 8 }}>
              Values are milliseconds, rounded to 2 decimals.
            </p>
          </div>

          <div className="panel">
            <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>Delay and Echo Sync</h3>
            <p className="note" style={{ margin: 0 }}>
              Turn Sync on to lock Delay and Echo to the Live tempo. Pick 1/8, dotted 1/8, or 1/16
              from the note menu. Turn Sync off to type a millisecond time from the table. Use Sync
              off when the throw should stay fixed if the tempo changes.
            </p>
          </div>

          <div>
            <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>Reverb pre-delay at 128 BPM</h3>
            <p className="note" style={{ margin: "0 0 12px" }}>
              These recipes match the reverb cards in the BPM tool.
            </p>
            <div className="cards">
              {REVERB_RECIPES.map((recipe) => (
                <article className="card" key={recipe.id}>
                  <h3>{recipe.name}</h3>
                  <div className="metric">
                    <span>Pre-delay · {recipe.predelayNote}</span>
                    <b>{formatGuideMs(recipe.predelayMs)} ms</b>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>

        <p className="note" style={{ marginTop: 16 }}>
          Start a session with the{" "}
          <Link
            href="/packs#free-starter"
            style={{ color: "var(--lime)", textDecoration: "underline" }}
          >
            free Tech House Essentials pack
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
