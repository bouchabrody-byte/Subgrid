import { ClubLightingRig } from "@/components/ClubLightingRig";
import { Hero } from "@/components/home/Hero";
import { LegacyHashRedirect } from "@/components/home/LegacyHashRedirect";

export function HomePage() {
  return (
    <div className="home-page wrap">
      <ClubLightingRig />
      <LegacyHashRedirect />
      <Hero />
    </div>
  );
}
