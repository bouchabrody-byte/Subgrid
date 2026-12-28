import { PacksStore } from "@/components/packs/PacksStore";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "SUBGRID Sample Packs — Tech House, Afro House, Latin House & Bass House",
  description:
    "SUBGRID sample packs for tech house, Afro house, Latin house, and bass house. Free starter pack, $10 Vol. 1 packs, All-4 Bundle, and SUBGRID Pro monthly drops.",
  path: "/packs",
});

export default function PacksPage() {
  return <PacksStore />;
}
