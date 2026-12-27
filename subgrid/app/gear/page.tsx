import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { GearStore } from "@/components/gear/GearStore";

export const metadata: Metadata = {
  title: "SUBGRID Plugins & Gear — Curated Tech House Producer Rack",
};

export default function GearPage() {
  return (
    <div className="gear-page wrap page-enter">
      <PageHeader
        kicker="PLUGINS & GEAR · CURATED RACK"
        title="Plugins & Gear"
        lead="The synths, drums, mixing plugins, DAW, monitors, and distribution we actually trust in a peak-time Tech House session."
      />
      <GearStore />
    </div>
  );
}
