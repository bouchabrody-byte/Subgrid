import { TimingGuide } from "@/components/tools/TimingGuide";
import { ToolsWorkspace } from "@/components/tools/ToolsWorkspace";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "SUBGRID Tools — Ableton Live 12 Timing, Tuning, Arrangement & Mixdown",
  description:
    "Free Ableton Live 12 tools for tech house: BPM delay and reverb timing, kick and sub frequency map, arrangement locators, and a club mixdown checklist.",
  path: "/tools",
});

export default function ToolsPage() {
  return (
    <>
      <ToolsWorkspace />
      <TimingGuide />
    </>
  );
}
