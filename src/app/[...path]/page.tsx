import Sequence from "@/sequence";
import { Cloud, Systems } from "@/journey";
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
  const project = path.length === 2 && path[0] === "work";
  const entries = group(key).map(([key, { title, summary }]) => ({
    key,
    title,
    summary,
  }));
  const collection = group(path[0]);
  const next =
    collection[
      (collection.findIndex(([id]) => id === key) + 1) % collection.length
    ];
  const short = ["privacy", "terms", "cookies"].includes(key);
  const intro: Record<string, string> = {
    work: "Explore delivered work, development projects and interactive concepts. The examples use sample data.",
    services:
      "From the application your team uses to the agents, devices and cloud services behind it.",
    insights:
      "Engineering decisions explained through the trade-offs behind real workflows.",
    industries:
      "See how the same engineering tools solve different problems in the field, at the service desk and in the newsroom.",
    contact:
      "Tell us what you’re building, who will use it and what you’d like to change.",
  };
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
      <div className="wrap blockspace article" data-page={key}>
        <Link href={path.length > 1 ? "/" + path[0] : "/"} className="tag">
          ← {path.length > 1 ? hubs[path[0]] : "Home"}
        </Link>
        <div className={short ? "legalTitle" : "cover"}>
          <div>
            {project && <small>{item.summary.split(" · ")[0]}</small>}
            <h1>{title}</h1>
            {!short && (
              <p>
                {project
                  ? item.summary.split(" · ").slice(1).join(" · ")
                  : item?.summary || intro[key]}
              </p>
            )}
            {item && (
              <Link
                href={"/contact?topic=" + encodeURIComponent(title)}
                className="under"
              >
                Discuss this with us <ArrowUpRight />
              </Link>
            )}
            {key === "contact" && (
              <p>
                <a href={"mailto:" + email}>{email}</a>
              </p>
            )}
          </div>
          {!short && <Print slug={key} />}
        </div>
        {hubs[key] && (
          <section className="catalog">
            <h2 className="sr-only">Browse {title}</h2>
            {key === "work" ? (
              <Filter>
                <List items={entries} />
              </Filter>
            ) : (
              <List items={entries} />
            )}
          </section>
        )}
        {project && <Sequence key={key} slug={path[1]} />}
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
            <div className="notes">
              {item.sections.map(([h, p], i) => (
                <section key={h}>
                  <h2>
                    <small>0{i + 1}　/　</small>
                    {h}
                  </h2>
                  <p>{p}</p>
                </section>
              ))}
            </div>
            <nav className="more" aria-label="Continue exploring">
              <Link href={"/" + item.related}>
                <small>Related</small>
                {titles[item.related]} <ArrowUpRight />
              </Link>
              {next && (
                <Link href={"/" + next[0]}>
                  <small>Up next</small>
                  {next[1].title} <ArrowUpRight />
                </Link>
              )}
            </nav>
          </>
        )}
        {(key === "privacy" || key === "terms") && (
          <div dangerouslySetInnerHTML={{ __html: legal[key] }} />
        )}
        {key === "contact" && <Contact />}
        {key === "cookies" && <Preferences />}
      </div>
      {key === "services/cloud-devops" && <Cloud />}
      {key === "services/saas-development" && <Systems />}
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
