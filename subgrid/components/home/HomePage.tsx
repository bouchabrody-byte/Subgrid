import { ClubLightingRig } from "@/components/ClubLightingRig";
import { GearPreview } from "@/components/home/GearPreview";
import { Hero } from "@/components/home/Hero";
import { LegacyHashRedirect } from "@/components/home/LegacyHashRedirect";
import { ToolsPreview } from "@/components/home/ToolsPreview";
import { ValuePillars } from "@/components/home/ValuePillars";
import { Waitlist } from "@/components/Waitlist";

export function HomePage() {
  return (
    <div className="home-page wrap">
      <ClubLightingRig />
      <LegacyHashRedirect />
      <Hero />
      <ValuePillars />
      <ToolsPreview />
      <GearPreview />
      <Waitlist />
    </div>
  );
}
