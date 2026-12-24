"use client";

import Link from "next/link";
import { GearCard } from "@/components/gear/GearCard";
import { affiliateById, affiliates } from "@/data/affiliates";

const PICKS = ["serum", "kick-2", "ableton-live", "pro-q"] as const;

export function GearPreview() {
  const items = PICKS.map((id) => affiliateById(id)).filter((item) => item != null);

  return (
    <section className="home-section">
      <div className="home-section__head">
        <div>
          <p className="kicker">02 / PLUGINS & GEAR</p>
          <h2>The Tech House rack</h2>
        </div>
        <Link href="/gear">See all 9 picks →</Link>
      </div>
      <div className="gear-preview">
        {items.map((item) => (
          <GearCard
            key={item.id}
            item={item}
            index={affiliates.findIndex((entry) => entry.id === item.id)}
            variant="compact"
            cta="name"
          />
        ))}
      </div>
      <div className="home-strip">
        <p>Building a Tech House session?</p>
        <Link className="btn-secondary" href="/gear">
          Browse all Plugins & Gear →
        </Link>
      </div>
    </section>
  );
}
