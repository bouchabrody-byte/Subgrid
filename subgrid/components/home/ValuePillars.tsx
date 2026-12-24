const PILLARS = [
  {
    index: "01",
    title: "Club-Calibrated Math",
    copy: "Exact ms, Hz and bar timings for straight, dotted and triplet feels, tuned for 124–132 BPM floors.",
  },
  {
    index: "02",
    title: "Ableton 12 Ready",
    copy: "Copy delay, Echo, LFO and sidechain values straight into Live 12 devices, plus locator sheets for Arrangement View.",
  },
  {
    index: "03",
    title: "Curated Dark-Tech Rack",
    copy: "A short list of plugins, packs and monitors that earn their place in a dark tech house session.",
  },
];

export function ValuePillars() {
  return (
    <section className="pillars">
      {PILLARS.map((pillar) => (
        <article key={pillar.index}>
          <span>{pillar.index}</span>
          <h2>{pillar.title}</h2>
          <p>{pillar.copy}</p>
        </article>
      ))}
    </section>
  );
}
