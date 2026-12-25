"use client";

import Link from "next/link";
import { affiliateById, affiliates } from "@/data/affiliates";
import { sendTracking } from "@/lib/beacon";

export function GearSpotlight() {
  const item = affiliateById("ableton-live");
  if (!item) return null;
  const index = affiliates.findIndex((entry) => entry.id === item.id);

  return (
    <section className="gear-spotlight">
      <div>
        <p className="kicker">FEATURED · DAW</p>
        <h2>{item.name}</h2>
        <p>{item.blurb}</p>
        <a
          className="ghost gear-open"
          href={item.url}
          target="_blank"
          rel="noopener sponsored"
          onClick={() => sendTracking("/api/track-click", { target: `affiliate:${item.id}`, category: "affiliate" })}
          onAuxClick={(event) => {
            if (event.button === 1) sendTracking("/api/track-click", { target: `affiliate:${item.id}`, category: "affiliate" });
          }}
        >
          View at {item.maker} <span aria-hidden="true">↗</span>
          <span className="sr-only">{item.name} (opens in a new tab)</span>
        </a>
        <Link href="/tools">Pair it with the toolkit →</Link>
      </div>
      <div className="device-rack" aria-hidden="true">
        {["SERUM 2", "KICK 3", "PRO-Q 4"].map((label) => (
          <div key={label}>
            <i className="led on" />
            <span>{label}</span>
          </div>
        ))}
        <span className="sr-only">SG-G{String(index + 1).padStart(2, "0")}</span>
      </div>
    </section>
  );
}
