import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://target-iptv-web.vercel.app").origin;
  const lastModified = new Date("2026-12-28T00:00:00.000Z");
  return [
    { url: origin, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: `${origin}/contact`, lastModified, changeFrequency: "yearly", priority: 0.5 },
    { url: `${origin}/privacy-policy`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${origin}/terms`, lastModified, changeFrequency: "yearly", priority: 0.3 },
  ];
}
