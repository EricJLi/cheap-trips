import type { MetadataRoute } from "next";
import { absolute } from "./seo";
import { destinations } from "./destinations/catalog";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/destinations",
    ...Array.from(destinations.keys(), (slug) => "/destinations/" + slug),
  ].map((path) => ({ url: absolute(path) }));
}
