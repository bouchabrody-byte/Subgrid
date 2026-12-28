import type { MetadataRoute } from "next";
import { PUBLIC_PATHS, publicUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({
    url: publicUrl(path),
  }));
}
