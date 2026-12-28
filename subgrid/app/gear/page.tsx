import { PageHeader } from "@/components/PageHeader";
import { GearStore } from "@/components/gear/GearStore";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "SUBGRID Plugins & Gear — Curated Tech House Producer Rack",
  description:
    "Curated synths, drums, mixing plugins, Ableton Live 12, monitors, and distribution for peak-time tech house sessions.",
  path: "/gear",
});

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
