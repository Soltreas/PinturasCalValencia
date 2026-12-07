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
    {
      url: `${SITE.url}/privacidad`,
      lastModified: new Date("2026-12-07"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
