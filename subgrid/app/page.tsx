import { HomePage } from "@/components/home/HomePage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "SUBGRID — Tech House BPM, Delay & Ableton Live 12 Toolkit",
  description:
    "Free tech house producer toolkit: BPM to ms and Hz, club reverb times, kick and sub frequency map, Ableton Live 12 arrangement locators, and a club-readiness mixdown checklist.",
  path: "/",
});

export default function Home() {
  return <HomePage />;
}
