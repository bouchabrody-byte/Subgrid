"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { GearCard } from "@/components/gear/GearCard";
import { GearSpotlight } from "@/components/gear/GearSpotlight";
import { affiliates } from "@/data/affiliates";

const LABELS: Record<string, string> = {
  all: "All",
  synth: "Synths",
  drums: "Drums",
  samples: "Samples",
  mix: "Mixing",
  daw: "DAW",
  monitors: "Monitors",
  distribution: "Distribution",
};

function labelFor(category: string): string {
  return LABELS[category] ?? category.charAt(0).toUpperCase() + category.slice(1);
}

export function GearStore() {
  const categories = useMemo(() => {
    const seen = new Set<string>();
    const list = ["all"];
    for (const item of affiliates) {
      if (!seen.has(item.category)) {
        seen.add(item.category);
        list.push(item.category);
      }
    }
    return list;
  }, []);
  const [category, setCategory] = useState("all");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("cat");
    if (cat && categories.includes(cat)) setCategory(cat);
  }, [categories]);

  function choose(next: string) {
    setCategory(next);
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("cat");
    else url.searchParams.set("cat", next);
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }

  const items = affiliates
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => (category === "all" ? item.id !== "ableton-live" : item.category === category));

  return (
    <div className="gear-store">
      {category === "all" ? <GearSpotlight /> : null}
      <div className="gear-filters panel-swap" role="toolbar" aria-label="Gear categories">
        {categories.map((item) => {
          const count =
            item === "all" ? affiliates.length : affiliates.filter((entry) => entry.category === item).length;
          return (
            <button
              key={item}
              type="button"
              className={`chip ${category === item ? "active" : ""}`}
              aria-pressed={category === item}
              onClick={() => choose(item)}
            >
              {labelFor(item)} <span>{count}</span>
            </button>
          );
        })}
      </div>
      {items.length ? (
        <div className="gear-grid-v2 panel-swap" key={category}>
          {items.map(({ item, index }) => (
            <GearCard key={item.id} item={item} index={index} />
          ))}
        </div>
      ) : (
        <div className="panel">
          <p>No picks in this category yet.</p>
          <button type="button" className="ghost" onClick={() => choose("all")}>
            Show all
          </button>
        </div>
      )}
      <div className="coming-wall">
        <p>More Ableton racks & studio hardware coming soon.</p>
        <Link href="/tools#waitlist">Get notified →</Link>
      </div>
      <p className="disclosure gear-disclosure">
        Some outbound links may become affiliate links. We may earn a commission at no extra cost to you.
      </p>
    </div>
  );
}
