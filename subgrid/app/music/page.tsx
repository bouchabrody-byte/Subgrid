import { MusicStudio } from "@/components/music/MusicStudio";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "SUBGRID Music & DJ Project — Peak-Time Club Tech House",
  description:
    "SUBGRID is a Colorado DJ and producer project and independent peak-time tech house label, with booking, releases, and a club-ready press kit.",
  path: "/music",
});

export default function MusicPage() {
  return <MusicStudio />;
}
