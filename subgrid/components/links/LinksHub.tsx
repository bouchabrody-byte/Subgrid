"use client";

import Link from "next/link";
import { LINK_HUB_SECTIONS, LINK_HUB_SUPPORT, linkHubTarget, type LinkHubItem } from "@/data/links";
import { sendTracking } from "@/lib/beacon";

function trackLink(item: LinkHubItem) {
  sendTracking("/api/track-click", { target: linkHubTarget(item.id), category: "link", itemId: item.id });
}

function HubLink({ item }: { item: LinkHubItem }) {
  const className = `links-item${item.featured ? " links-item--featured" : ""}`;
  const body = (
    <>
      <span className="links-item__copy">
        <strong>{item.label}</strong>
        {item.detail ? <small>{item.detail}</small> : null}
      </span>
      <span className="links-item__go" aria-hidden="true">
        {item.external ? "↗" : "→"}
      </span>
    </>
  );

  if (item.href.startsWith("mailto:")) {
    return (
      <a className={className} href={item.href} onClick={() => trackLink(item)}>
        {body}
      </a>
    );
  }

  if (item.external) {
    return (
      <a
        className={className}
        href={item.href}
        target="_blank"
        rel={item.id === "distrokid" ? "noopener noreferrer sponsored" : "noopener noreferrer"}
        onClick={() => trackLink(item)}
        onAuxClick={(event) => {
          if (event.button === 1) trackLink(item);
        }}
      >
        {body}
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  }

  return (
    <Link
      className={className}
      href={item.href}
      onClick={() => trackLink(item)}
      onAuxClick={(event) => {
        if (event.button === 1) trackLink(item);
      }}
    >
      {body}
    </Link>
  );
}

export function LinksHub() {
  return (
    <div className="links-page wrap page-enter">
      <div className="links-hub">
        <header className="links-hub__brand">
          <p className="kicker">
            <i className="brand-led" aria-hidden="true" /> PEAK-TIME CLUB
          </p>
          <h1>SUBGRID</h1>
          <p>Tools, packs, music, and socials.</p>
        </header>

        {LINK_HUB_SECTIONS.map((section) => (
          <section className="links-section" key={section.id} aria-labelledby={`links-${section.id}`}>
            <h2 id={`links-${section.id}`}>{section.title}</h2>
            {section.groups.map((group) => (
              <div className="links-group" key={group.id}>
                {group.label ? <p className="links-group__label">{group.label}</p> : null}
                <div className="links-list">
                  {group.items.map((item) => (
                    <HubLink key={item.id} item={item} />
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}

        <section className="links-section links-support" aria-labelledby="links-support">
          <h2 id="links-support">Support</h2>
          <div className="links-list">
            <HubLink item={LINK_HUB_SUPPORT} />
          </div>
        </section>
      </div>
    </div>
  );
}
