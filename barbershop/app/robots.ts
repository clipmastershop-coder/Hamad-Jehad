import type { MetadataRoute } from "next";
import { SAMPLE } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  const url = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3100";
  // Sample sites stay crawlable so that search engines can read the noindex tag.
  return { rules: { userAgent: "*", disallow: ["/api/", "/bookings"] }, sitemap: SAMPLE ? undefined : `${url}/sitemap.xml` };
}
