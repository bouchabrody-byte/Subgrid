import type { Metadata } from "next";
import { GearStore } from "@/components/gear/GearStore";

export const metadata: Metadata = {
  title: "SUBGRID Plugins & Gear — Curated Dark Tech House Producer Rack",
};

export default function GearPage() {
  return (
    <div className="gear-page wrap">
      <header className="page-hero">
        <p className="kicker">PLUGINS & GEAR · CURATED</p>
        <h1>Plugins & Gear</h1>
        <p>A short list of tools that earn their place in a dark tech house session. Outbound clicks are counted in aggregate.</p>
        <p className="disclosure">Some links may become affiliate links.</p>
      </header>
      <GearStore />
    </div>
  );
}
