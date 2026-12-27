import type { Metadata } from "next";
import { MusicStudio } from "@/components/music/MusicStudio";

export const metadata: Metadata = {
  title: "SUBGRID Music & DJ Project — Peak-Time Club Tech House",
  description:
    "SUBGRID is a Colorado DJ and producer project and independent peak-time tech house label, with booking, releases, and a club-ready press kit.",
};

export default function MusicPage() {
  return <MusicStudio />;
}
