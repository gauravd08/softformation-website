import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowDown, ArrowRight } from "lucide-react";
import Kinetic from "@/kinetic";
import Workflow from "@/workflow";
import { group } from "@/content";
import { List } from "@/list";
export const metadata = { alternates: { canonical: "/" } };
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
      <section className="stage" id="hero">
        <div className="wrap theater">
          <div className="intro">
            <div className="signal">
              <i /> AI & software engineering
            </div>
            <h1>
              Software that
              <br />
              <em>thinks ahead.</em>
            </h1>
            <p>
              We build AI agents, digital products and connected systems that
              move work forward.
            </p>
            <div className="flex items-center gap-7 flex-wrap">
              <Link className="btn" href="/contact">
                Start a project <ArrowUpRight />
              </Link>
              <Link className="more" href="/work">
                Explore work <ArrowRight />
              </Link>
            </div>
          </div>
          <Kinetic />
          <a href="#services" className="scroll">
            <ArrowDown />
            Scroll to explore
          </a>
        </div>
      </section>
      <section className="wrap spaceY" id="services">
        <div className="signal">01 / Capabilities</div>
        <div className="duo">
          <h2>
            What we build<span>.</span>
          </h2>
          <Link href="/services" className="more">
            All capabilities <ArrowUpRight />
          </Link>
        </div>
        {areas.map(([no, title, description, path]) => (
          <Link className="area" key={no} href={"/services/" + path}>
            <small>{no}</small>
            <h3>{title}</h3>
            <p>{description}</p>
            <ArrowUpRight />
          </Link>
        ))}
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
            One vehicle.
            <br />
            Two signals.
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
          <h2>
            Inside the build<span>.</span>
          </h2>
          <Link href="/about" className="more">
            Meet Softformation <ArrowRight />
          </Link>
        </div>
        <List paths={group("insights").map(([p]) => p)} />
      </section>
    </>
  );
}
