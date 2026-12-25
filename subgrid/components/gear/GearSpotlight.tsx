"use client";

import Link from "next/link";
import { affiliateById, affiliates } from "@/data/affiliates";
import { sendTracking } from "@/lib/beacon";

export function GearSpotlight() {
  const item = affiliateById("ableton-live");
  if (!item) return null;
  const index = affiliates.findIndex((entry) => entry.id === item.id);

  return (
    <section className="gear-spotlight" id="ableton-live">
      <div>
        <p className="kicker">FEATURED · DAW · SG-G{String(index + 1).padStart(2, "0")}</p>
        <h2>{item.name}</h2>
        <p>{item.blurb}</p>
      </div>
      <div className="gear-spotlight__actions">
        <div className="gear-spotlight__pills">
          <span>Session View</span>
          <span>Locators</span>
          <span>Live 12 → 13 Upgrade</span>
        </div>
        <a
          className="btn-primary gear-open"
          href={item.url}
          target="_blank"
          rel="noopener sponsored"
          onClick={() => sendTracking("/api/track-click", { target: `affiliate:${item.id}`, category: "affiliate" })}
          onAuxClick={(event) => {
            if (event.button === 1) sendTracking("/api/track-click", { target: `affiliate:${item.id}`, category: "affiliate" });
          }}
        >
          View at Ableton ↗
          <span className="sr-only">{item.name} (opens in a new tab)</span>
        </a>
        <Link className="btn-secondary" href="/tools">
          Pair with the Toolkit →
        </Link>
      </div>
    </section>
  );
}
