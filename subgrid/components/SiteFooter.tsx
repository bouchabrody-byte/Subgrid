"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SUPPORT_MAILTO } from "@/data/links";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  return (
    <footer className="site-footer">
      <div className="wrap site-footer__grid">
        <div className="site-footer__brand">
          <strong>SUBGRID</strong>
          <p>Peak-time tech house tools, sample packs, and studio gear.</p>
          <p>
            Need help with a pack or order? <a href={SUPPORT_MAILTO}>Email support</a>
          </p>
        </div>
        <div className="site-footer__links">
          <nav aria-label="Pages">
            <p className="kicker">Pages</p>
            <Link href="/">Home</Link>
            <Link href="/music">Music</Link>
            <Link href="/tools">Tools</Link>
            <Link href="/packs">Packs</Link>
            <Link href="/gear">Plugins & Gear</Link>
            <Link href="/links">Links</Link>
            <a href={SUPPORT_MAILTO}>Support</a>
          </nav>
          <nav aria-label="Tools">
            <p className="kicker">Tools</p>
            <Link href="/tools#bpm">BPM Timing</Link>
            <Link href="/tools#tuning">Kick/Sub Hz</Link>
            <Link href="/tools#arrangement">Arrangement</Link>
            <Link href="/tools#mixdown">Mixdown</Link>
          </nav>
        </div>
        <p className="site-footer__note">
          Some outbound links may become affiliate links. We may earn a commission at no extra cost to
          you. Timing math assumes 4/4 and A4 = 440 Hz. Checklist progress stays in this browser. Email
          signups are stored for the rack-pack and Pro waitlist and are never listed publicly.
        </p>
      </div>
    </footer>
  );
}
