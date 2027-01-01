import { pages } from "./content";
export const hubs: Record<string, string> = {
  services: "Services",
  industries: "Industries",
  work: "Engineering portfolio",
  insights: "Engineering insights",
};
export const titles: Record<string, string> = {
  ...hubs,
  ...Object.fromEntries(Object.entries(pages).map(([k, p]) => [k, p.title])),
  privacy: "Privacy policy",
  terms: "Terms of service",
  cookies: "Cookie settings",
  contact: "Discuss a project",
};
