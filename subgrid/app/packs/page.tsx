import type { Metadata } from "next";
import { PacksStore } from "@/components/packs/PacksStore";

export const metadata: Metadata = {
  title: "SUBGRID Sample Packs — Tech House, Afro House, Latin House & Bass House",
};

export default function PacksPage() {
  return (
    <div className="packs-page wrap">
      <PacksStore>
        <header className="page-hero">
          <p className="kicker">SAMPLE PACKS · CLUB READY</p>
          <h1>Sample Packs</h1>
          <p>Preview every pack in the browser. Unlock the free starter kit with email, then buy the paid volumes on Gumroad.</p>
        </header>
      </PacksStore>
    </div>
  );
}
