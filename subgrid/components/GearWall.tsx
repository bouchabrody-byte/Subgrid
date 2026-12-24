"use client";

import { useEffect, useState } from "react";
import { affiliates, type AffiliateItem } from "@/data/affiliates";

const CATEGORIES = ["all", "synth", "drums", "samples", "mix", "daw", "monitors"] as const;

export function GearWall() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("all");
  const [clicksTotal, setClicksTotal] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((response) => response.json())
      .then((data: { clicksTotal?: number }) => {
        if (typeof data.clicksTotal === "number") setClicksTotal(data.clicksTotal);
      })
      .catch(() => undefined);
  }, []);

  const items = affiliates.filter((item) => category === "all" || item.category === category);

  async function openItem(item: AffiliateItem) {
    setBusyId(item.id);
    let url = item.url;
    try {
      const response = await fetch("/api/track-click", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ itemId: item.id }),
      });
      const data = (await response.json()) as { ok?: boolean; url?: string };
      if (data.url) url = data.url;
      if (response.ok && data.ok) {
        setClicksTotal((current) => (current == null ? current : current + 1));
      }
    } catch {
      // Still open the official page if tracking is unavailable.
    } finally {
      setBusyId(null);
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }

  return (
    <section className="section" id="gear">
      <div className="section-head">
        <div>
          <h2>Producer gear & plugin wall</h2>
          <p>
            A short list of tools that earn their place in a dark tech house session. Outbound
            clicks are counted in aggregate. Some links may become affiliate links.
          </p>
        </div>
        {clicksTotal != null ? (
          <p className="note" style={{ fontFamily: "var(--font-plex-mono), monospace" }}>
            {clicksTotal} tracked {clicksTotal === 1 ? "open" : "opens"}
          </p>
        ) : null}
      </div>

      <div className="chip-row" style={{ marginBottom: 12 }}>
        {CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            className={`chip ${category === item ? "active" : ""}`}
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="gear-grid">
        {items.map((item) => (
          <article className="card gear-card" key={item.id}>
            <small>
              {item.maker} · {item.category}
            </small>
            <h3>{item.name}</h3>
            <p>{item.blurb}</p>
            <button
              type="button"
              className="ghost"
              onClick={() => openItem(item)}
              disabled={busyId === item.id}
            >
              {busyId === item.id ? "Opening…" : "Open"}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
