"use client";

import { CopyButton } from "@/components/CopyButton";
import {
  clubReverbs,
  delaySheet,
  formatHz,
  formatMs,
  liveCopies,
  timingTable,
} from "@/lib/timing";

export function TimingPanel({ bpm }: { bpm: number }) {
  const rows = timingTable(bpm);
  const reverbs = clubReverbs(bpm);
  const copies = liveCopies(bpm);

  return (
    <section className="section" id="timing">
      <div className="section-head">
        <div>
          <h2>BPM, delay, reverb & sidechain</h2>
          <p>
            Exact millisecond and Hertz values for straight, dotted, and triplet subdivisions.
            Club reverb recipes stay locked to the groove so tails never muddy the kick.
          </p>
        </div>
        <CopyButton value={delaySheet(bpm)} label="Copy delay sheet" />
      </div>

      <div className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>Note</th>
              <th>Straight ms</th>
              <th>Straight Hz</th>
              <th>Dotted ms</th>
              <th>Dotted Hz</th>
              <th>Triplet ms</th>
              <th>Triplet Hz</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.division}>
                <td>{row.label}</td>
                <td>{formatMs(row.straightMs)}</td>
                <td>{formatHz(row.straightHz)}</td>
                <td>{formatMs(row.dottedMs)}</td>
                <td>{formatHz(row.dottedHz)}</td>
                <td>{formatMs(row.tripletMs)}</td>
                <td>{formatHz(row.tripletHz)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="stack" style={{ marginTop: 12 }}>
        <div className="cards">
          {reverbs.map((recipe) => (
            <article className="card" key={recipe.id}>
              <h3>{recipe.name}</h3>
              <p>{recipe.intent}</p>
              <div className="metric">
                <span>Pre-delay · {recipe.predelayNote}</span>
                <b>{formatMs(recipe.predelayMs)} ms</b>
              </div>
              <div className="metric">
                <span>Decay · {recipe.decayNote}</span>
                <b>{formatMs(recipe.decayMs)} ms</b>
              </div>
              <p className="note" style={{ marginTop: 10 }}>
                {recipe.liveTip}
              </p>
            </article>
          ))}
        </div>

        <div className="panel">
          <div className="section-head" style={{ marginBottom: 12 }}>
            <div>
              <h2 style={{ fontSize: 20 }}>Ableton Live 12 quick-copy</h2>
              <p>Delay, Echo, Auto Filter LFO rate, and Compressor release times for this BPM.</p>
            </div>
          </div>
          <div className="live-grid">
            {copies.map((item) => (
              <div className="live-item" key={item.id}>
                <small>
                  {item.device} · {item.label}
                </small>
                <strong>{item.value}</strong>
                <span>{item.hint}</span>
                <CopyButton value={item.value.replace(" ms", "").replace(" Hz", "")} label="Copy value" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
