import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import Kinetic from "@/kinetic";
import Workflow from "@/workflow";
import { group } from "@/content";
import { List } from "@/list";
import { discovery } from "@/discovery";
export const metadata = {
  ...discovery(""),
  title: { absolute: discovery("").title },
};
const areas = [
  [
    "01",
    "AI agents",
    "Give a support team a second pair of hands. Read incoming requests, check records and draft actions for approval.",
    "ai-agents",
  ],
  [
    "02",
    "Automation",
    "Connect orders, payments and delivery updates across the tools your team already uses.",
    "business-automation",
  ],
  [
    "03",
    "Digital products",
    "Launch a SaaS product with account controls, subscription billing and room for new customers.",
    "saas-development",
  ],
  [
    "04",
    "Connected devices",
    "Turn GPS and Bluetooth signals into a live view of vehicles, equipment and inventory.",
    "iot-development",
  ],
];
export default function Home() {
  return (
    <>
      <section id="hero" className="showroom">
        <Kinetic />
      </section>
      <section id="services" className="wrap spaceY">
        <div className="signal">01 / Engineering practice</div>
        <div className="duo">
          <h2>
            From the first request
            <br />
            to the last <em>handoff.</em>
          </h2>
          <Link href="/services" className="more">
            All services <ArrowUpRight />
          </Link>
        </div>
        <div className="practice">
          {areas.map(([no, title, description, path]) => (
            <Link className="area" key={no} href={"/services/" + path}>
              <small>/ {no}</small>
              <svg
                aria-hidden="true"
                viewBox="-105 -105 210 210"
                className="glyph"
              >
                {Array.from({ length: 17 }, (_, i) => (
                  <rect
                    key={i}
                    x={-60 + i * (no === "03" ? 3 : 0)}
                    y={-60 + i * 0.9}
                    rx={no === "01" ? 45 : no === "02" ? 12 : 1}
                    width={120 - i * 2}
                    height={120 - i * 2}
                    transform={"rotate(" + i * Number(no) * 2.2 + ")"}
                  />
                ))}
              </svg>
              <h3>
                {title} <ArrowUpRight />
              </h3>
              <p>{description}</p>
            </Link>
          ))}
        </div>
      </section>
      <section id="portfolio" className="yard">
        <Image
          src="/yard.webp"
          fill
          sizes="100vw"
          alt="Illustration of a dealership lot seen from above"
        />
        <div className="wrap">
          <span className="signal">02 / Automotive concept</span>
          <h2>
            On the road.
            <br />
            Inside the bay.
          </h2>
          <p>
            Follow a vehicle from an outdoor lot into a service bay as Bluetooth
            takes over from GPS.
          </p>
          <Link href="/work/vehicle-location" className="btn">
            Explore the system <ArrowUpRight />
          </Link>
        </div>
      </section>
      <Workflow />
      <section id="about" className="wrap spaceY split">
        <div>
          <div className="signal">04 / Engineering notes</div>
          <h2>Field notes.</h2>
          <Link href="/about" className="more">
            About the team <ArrowRight />
          </Link>
        </div>
        <List paths={group("insights").map(([p]) => p)} />
      </section>
    </>
  );
}
