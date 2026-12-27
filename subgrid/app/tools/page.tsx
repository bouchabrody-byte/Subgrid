import type { Metadata } from "next";
import { ToolsWorkspace } from "@/components/tools/ToolsWorkspace";

export const metadata: Metadata = {
  title: "SUBGRID Tools — Ableton Live 12 Timing, Tuning, Arrangement & Mixdown",
};

export default function ToolsPage() {
  return <ToolsWorkspace />;
}
