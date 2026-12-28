import { LinksHub } from "@/components/links/LinksHub";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "SUBGRID Links — Tools, Packs, Music & Socials",
  description:
    "Official SUBGRID links: Holiday Sale sample packs, free tech house toolkit, Pro membership, music, and socials.",
  path: "/links",
});

export default function LinksPage() {
  return <LinksHub />;
}
