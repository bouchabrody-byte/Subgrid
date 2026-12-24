import Link from "next/link";
import { ClubControls } from "@/components/home/ClubControls";
import { SignalConsole } from "@/components/home/SignalConsole";

export function Hero() {
  return (
    <section className="home-hero">
      <div className="home-hero__copy">
        <p className="kicker">Ableton Live 12 · dark club tech house</p>
        <h1>
          Lock the groove
          <br />
          before the drop.
        </h1>
        <p className="home-hero__sub">
          Club-calibrated timing, kick and sub tuning, arrangement locators, and a club-readiness
          checklist for hypnotic festival tech house — plus the rack of plugins and gear we actually
          reach for.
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
