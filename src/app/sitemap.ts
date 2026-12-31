import { titles } from "@/routes";
import { origin } from "@/site";
export default function sitemap() {
  return ["", ...Object.keys(titles)].map((k) => ({ url: origin + "/" + k }));
}
