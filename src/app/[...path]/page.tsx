import Network from "@/network";
import Print from "@/print";
import Image from "next/image";
import { Filter } from "@/controls";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { titles, hubs } from "@/routes";
import { group, pages } from "@/content";
import { List } from "@/list";
import legal from "@/legal.json";
import { Contact, Preferences } from "@/forms";
import { Voice, Transit } from "@/scenes";
import Product from "@/product";
import Workflow from "@/workflow";
import { discovery } from "@/discovery";
import { email, origin } from "@/site";
type Props = { params: Promise<{ path: string[] }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(titles).map((k) => ({ path: k.split("/") }));
}
export async function generateMetadata({ params }: Props) {
  const key = (await params).path.join("/");
  if (!Object.hasOwn(titles, key)) notFound();
  return discovery(key);
}
export default async function Detail({ params }: Props) {
  const path = (await params).path,
    key = path.join("/"),
    title = titles[key],
    item = pages[key];
  if (!Object.hasOwn(titles, key)) notFound();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              "",
              ...(path.length > 1 ? [path[0]] : []),
              key,
            ].map((slug, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: slug ? titles[slug] : "Home",
              item: origin + "/" + slug,
            })),
          }).replace(/</g, "\\u003c"),
        }}
      />
      <div className="wrap blockspace article">
        <Link href={path.length > 1 ? "/" + path[0] : "/"} className="tag">
          ← {path.length > 1 ? hubs[path[0]] : "Home"}
        </Link>
        <div className="headline">
          <h1>
            {title.includes(" ") ? (
              <>
                {title.slice(0, title.lastIndexOf(" "))}{" "}
                <em>{title.slice(title.lastIndexOf(" ") + 1)}</em>
              </>
            ) : (
              <em>{title}</em>
            )}
          </h1>
          <Print slug={key} />
        </div>
        {path[0] === "work" && (
          <p>
            Project stages are listed individually. Demonstrations use sample
            data. No measured client results are shown.
          </p>
        )}
        {hubs[key] && (
          <div className="mt-10">
            {key === "work" ? (
              <Filter>
                <List paths={group(key).map(([k]) => k)} />
              </Filter>
            ) : (
              <List paths={group(key).map(([k]) => k)} />
            )}
          </div>
        )}
        {key === "work/vehicle-location" && (
          <figure className="my-8">
            <a href="/yard.webp">
              <Image
                width={1935}
                height={812}
                alt="Enlarge the illustrative dealership lot"
                src="/yard.webp"
              />
            </a>
            <figcaption>
              Illustrative dealership layout · Select to enlarge
            </figcaption>
          </figure>
        )}
        {item && (
          <>
            <p className="lead">{item.summary}</p>
            {item.sections.map(([h, p]) => (
              <section key={h}>
                <h2>{h}</h2>
                <p>{p}</p>
              </section>
            ))}
            <Link
              className="btn"
              href={"/contact?topic=" + encodeURIComponent(title)}
            >
              Discuss this with us <ArrowUpRight />
            </Link>
            <p>
              Related ·{" "}
              <Link href={"/" + item.related}>{titles[item.related]}</Link>
            </p>
          </>
        )}
        {(key === "privacy" || key === "terms") && (
          <div dangerouslySetInnerHTML={{ __html: legal[key] }} />
        )}
        {key === "contact" && (
          <>
            <p>
              Tell us what you want to change, or request a consultation. You
              can also write to <a href={"mailto:" + email}>{email}</a>.
            </p>
            <Contact />
          </>
        )}
        {key === "cookies" && <Preferences />}
      </div>
      {key === "work/department-platform" && <Network />}
      {["work/request-routing", "services/ai-agents"].includes(key) && (
        <Workflow />
      )}
      {["work/content-studio", "services/ai-content"].includes(key) && (
        <Voice />
      )}
      {["services/iot-development", "work/vehicle-location"].includes(key) && (
        <Transit />
      )}
      {["services/digital-experiences", "work/tag"].includes(key) && (
        <Product />
      )}
    </>
  );
}
