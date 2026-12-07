import type { MetadataRoute } from "next";
import { SITE } from "@/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE.url}/`,
      lastModified: new Date("2026-12-07"),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
