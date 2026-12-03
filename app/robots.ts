import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Every crawler is welcome, AI ones (GPTBot, ClaudeBot, PerplexityBot and
// friends) included: being found by them is the point.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
