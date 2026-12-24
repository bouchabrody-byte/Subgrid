import Link from "next/link";
import { ClubControls } from "@/components/home/ClubControls";
import { SignalConsole } from "@/components/home/SignalConsole";

export function Hero() {
  return (
    <section className="home-hero">
      <div className="home-hero__copy">
        <p className="kicker">Ableton Live 12 · Tech House</p>
        <h1>Built for Tech House.</h1>
        <p className="home-hero__sub">
          BPM timing calculator, kick and sub tuning map, Ableton Live 12 arrangement locators,
          mixdown checklist, and curated studio plugins—all in one place.
        </p>
        <ClubControls />
        <div className="home-hero__ctas">
          <Link className="btn-primary" href="/tools">
            Open Producer Tools →
          </Link>
          <Link className="btn-secondary" href="/gear">
            Browse Plugins & Gear
          </Link>
        </div>
        <p className="micro-proof">FREE · NO LOGIN · ABLETON LIVE 12 READY</p>
      </div>
      <SignalConsole />
    </section>
  );
}
