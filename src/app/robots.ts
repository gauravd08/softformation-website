import { origin } from "@/site";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      disallow: process.env.SITE_PUBLIC === "true" ? "/api/" : "/",
    },
    sitemap: origin + "/sitemap.xml",
  };
}
