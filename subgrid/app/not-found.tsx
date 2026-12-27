import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap not-found">
      <p className="kicker">404</p>
      <h1>This floor is empty.</h1>
      <p>The page you asked for is not on the grid.</p>
      <div className="home-hero__ctas">
        <Link className="btn-primary" href="/">
          Home
        </Link>
        <Link className="btn-secondary" href="/music">
          Music
        </Link>
        <Link className="btn-secondary" href="/tools">
          Tools
        </Link>
        <Link className="btn-secondary" href="/packs">
          Packs
        </Link>
        <Link className="btn-secondary" href="/gear">
          Plugins & Gear
        </Link>
        <Link className="btn-secondary" href="/links">
          Links
        </Link>
      </div>
    </div>
  );
}
