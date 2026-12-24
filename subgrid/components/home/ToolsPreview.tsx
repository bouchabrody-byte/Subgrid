import Link from "next/link";

const CARDS = [
  {
    href: "/tools#bpm",
    index: "T-01",
    title: "BPM Timing Calculator",
    copy: "Millisecond and Hertz values for delay, reverb, LFO and sidechain.",
    visual: "timing",
  },
  {
    href: "/tools#tuning",
    index: "T-02",
    title: "Kick/Sub Hz Tuning Map",
    copy: "Find the club sweet spot between E1 and G#1 and tune kick and sub to one root.",
    visual: "keys",
  },
  {
    href: "/tools#arrangement",
    index: "T-03",
    title: "Arrangement Locators",
    copy: "Bar-by-bar blueprints with Ableton locator sheet export.",
    visual: "arrange",
  },
  {
    href: "/tools#mixdown",
    index: "T-04",
    title: "Mixdown Checklist",
    copy: "Pre-master checks for loudness, true peak, mono low end and DJ phrasing.",
    visual: "check",
  },
] as const;

export function ToolsPreview() {
  return (
    <section className="home-section">
      <div className="home-section__head">
        <div>
          <p className="kicker">01 / TOOLS</p>
          <h2>Producer toolkit</h2>
        </div>
        <Link href="/tools">All tools →</Link>
      </div>
      <div className="tools-preview">
        {CARDS.map((card) => (
          <Link key={card.href} className="tool-card" href={card.href}>
            <div className={`tool-card__visual tool-card__visual--${card.visual}`} aria-hidden="true">
              {card.visual === "timing" ? (
                <table>
                  <tbody>
                    <tr>
                      <td>1/4</td>
                      <td>468.75</td>
                      <td>703.13</td>
                    </tr>
                    <tr>
                      <td>1/8</td>
                      <td>234.38</td>
                      <td>351.56</td>
                    </tr>
                    <tr>
                      <td>1/16</td>
                      <td>117.19</td>
                      <td>175.78</td>
                    </tr>
                  </tbody>
                </table>
              ) : null}
              {card.visual === "keys" ? (
                <div className="mini-keys">
                  {["E", "F", "F#", "G", "G#"].map((note) => (
                    <span key={note} className={note === "F#" ? "on" : "sweet"}>
                      {note}
                    </span>
                  ))}
                  <b>46.249 Hz</b>
                </div>
              ) : null}
              {card.visual === "arrange" ? (
                <div className="mini-arrange">
                  <i style={{ flex: 16 }} />
                  <i style={{ flex: 16 }} />
                  <i style={{ flex: 32 }} />
                  <i style={{ flex: 16 }} />
                  <i style={{ flex: 16 }} />
                  <i style={{ flex: 32 }} />
                  <i style={{ flex: 16 }} />
                </div>
              ) : null}
              {card.visual === "check" ? (
                <div className="mini-check">
                  <div className="progress">
                    <i style={{ width: "40%" }} />
                  </div>
                  <span>Loudness target</span>
                  <span>Mono below 120 Hz</span>
                  <span>DJ intro phrasing</span>
                </div>
              ) : null}
            </div>
            <div className="tool-card__body">
              <span>{card.index}</span>
              <h3>{card.title}</h3>
              <p>{card.copy}</p>
              <em>Open →</em>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
