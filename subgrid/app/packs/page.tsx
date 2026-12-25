import type { Metadata } from "next";
import { PacksStore } from "@/components/packs/PacksStore";

export const metadata: Metadata = {
  title: "SUBGRID Sample Packs — Tech House, Afro House, Latin House & Bass House",
};

export default function PacksPage() {
  return <PacksStore />;
}
