import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
      images: [`${SITE_URL}/images/me.jpg`],
    },
    { url: `${SITE_URL}/llms.txt`, lastModified: new Date(), priority: 0.5 },
  ];
}
