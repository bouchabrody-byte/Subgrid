"use client";

import { gearPresentation } from "@/data/gear-presentation";
import type { AffiliateItem } from "@/data/affiliates";
import { sendTracking } from "@/lib/beacon";

function trackOpen(id: string) {
  sendTracking("/api/track-click", { target: `affiliate:${id}`, category: "affiliate" });
}

export function GearCard({
  item,
  index,
  variant = "default",
  cta = "maker",
}: {
  item: AffiliateItem;
  index: number;
  variant?: "default" | "compact";
  cta?: "maker" | "name";
}) {
  const presentation = gearPresentation[item.id];
  const slot = `SG-G${String(index + 1).padStart(2, "0")}`;

  return (
    <article className={`gear-card-v2 ${variant === "compact" ? "is-compact" : ""}`} id={item.id}>
      <div className="gear-card-v2__top">
        <small>
          {item.maker} · {item.category === "distribution" ? "distro" : item.category}
        </small>
        <span className="gear-card-v2__meta">
          {presentation?.badge ? <em className="gear-badge">{presentation.badge}</em> : null}
          <span>{slot}</span>
        </span>
      </div>
      <h3>{item.name}</h3>
      <p>{item.blurb}</p>
      {presentation?.highlight ? <p className="gear-highlight">{presentation.highlight}</p> : null}
      <a
        className="ghost gear-open"
        href={item.url}
        target="_blank"
        rel="noopener sponsored"
        onClick={() => trackOpen(item.id)}
        onAuxClick={(event) => {
          if (event.button === 1) trackOpen(item.id);
        }}
      >
        {cta === "name" ? (
          <>
            View {item.name} <span aria-hidden="true">↗</span>
          </>
        ) : (
          <>
            View at {item.maker} <span aria-hidden="true">↗</span>
          </>
        )}
        <span className="sr-only">
          {cta === "name" ? "(opens in a new tab)" : `${item.name} (opens in a new tab)`}
        </span>
      </a>
    </article>
  );
}
