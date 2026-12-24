import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__grid">
        <div>
          <strong>SUBGRID</strong>
          <p>Free producer workspace for dark, rolling tech house.</p>
        </div>
        <nav aria-label="Footer">
          <Link href="/">Home</Link>
          <Link href="/tools">Tools</Link>
          <Link href="/gear">Plugins & Gear</Link>
          <Link href="/#waitlist">Free Pack & Pro</Link>
          <Link href="/tools#bpm">BPM Timing</Link>
          <Link href="/tools#tuning">Kick/Sub Hz</Link>
          <Link href="/tools#arrangement">Arrangement</Link>
          <Link href="/tools#mixdown">Mixdown</Link>
        </nav>
        <p>
          Some outbound links may become affiliate links. We may earn a commission at no extra cost to
          you. Timing math assumes 4/4 and A4 = 440 Hz. Checklist progress stays in this browser. Email
          signups are stored for the rack-pack and Pro waitlist and are never listed publicly.
        </p>
      </div>
    </footer>
  );
}
