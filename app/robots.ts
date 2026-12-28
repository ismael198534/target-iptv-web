import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://target-iptv-web.vercel.app").origin;
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/checkout", "/success", "/api/", "/account", "/login", "/register"] }],
    sitemap: `${origin}/sitemap.xml`,
  };
}
