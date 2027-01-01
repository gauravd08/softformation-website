import { origin } from "./site";
import { titles } from "./routes";
import { pages } from "./content";
const summaries: Record<string, string> = {
  services:
    "Explore Softformation’s AI agents, workflow automation, SaaS development and connected device engineering services.",
  industries:
    "See how Softformation approaches software and automation challenges across industries.",
  work: "Explore delivered work, projects in development and engineering concepts across AI, publishing, SaaS and connected vehicles.",
  insights:
    "Read practical engineering guides on building and operating AI agents, software platforms and connected systems.",
  contact:
    "Contact Softformation to discuss a software project, describe your workflow or request a consultation.",
  cookies:
    "Review your cookie preferences and manage optional analytics on the Softformation website.",
  terms:
    "Review the terms for using Softformation’s website, content and services.",
  privacy:
    "Learn how Softformation handles personal information and how to contact us about privacy.",
};
export function discovery(key: string) {
  const url = origin + "/" + key;
  const title = key ? titles[key] : "Softformation | AI & Software Engineering";
  const description = key
    ? pages[key]?.summary || summaries[key]
    : "AI agents, business automation, SaaS engineering and connected systems built by Softformation.";
  const shared = {
    title: key ? title + " | Softformation" : title,
    description,
    images: [origin + "/brand/og-cover.jpg"],
  };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      ...shared,
      url,
      type: "website" as const,
      siteName: "Softformation",
    },
    twitter: { ...shared, card: "summary_large_image" as const },
  };
}
