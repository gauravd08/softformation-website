import Expertise from "@/expertise";
import Print from "@/print";
import Network from "@/network";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Kinetic from "@/kinetic";
import Workflow from "@/workflow";
import { Voice, Transit } from "@/scenes";
import Product from "@/product";
import { Journey, Systems, Cloud } from "@/journey";
import { discovery } from "@/discovery";
const home = discovery("");
export const metadata = { ...home, title: { absolute: home.title } };
const examples = [
  [
    "Delivered integration",
    "Vehicle operations",
    "A dealership team can pair a tracker with a vehicle, move it between accounts and locate it on a map. Indoor positioning is a separate pilot.",
    "vehicle-location",
  ],
  [
    "In development",
    "Multilingual content studio",
    "An approved script branches into Dutch and US English versions. Each account receives its own captions, covers and video files.",
    "content-studio",
  ],
  [
    "Proof of concept",
    "Agents at the service desk",
    "An email triggers two independent checks. A dispatcher signs off before the workflow updates the customer record.",
    "request-routing",
  ],
  [
    "In development",
    "Twelve departments, one AI office",
    "Company boundaries, spending limits and human decisions govern which actions an agent can take.",
    "department-platform",
  ],
  [
    "Delivered migration phase",
    "A bilingual newsroom",
    "English and French articles move from Umbraco to Sanity with editorial review of Azure AI suggestions.",
    "publishing",
  ],
];
const curve =
  "M500 0 C500 400 975 310 975 820 S25 1360 25 2000 S975 2500 975 3140 S20 3620 20 4200 S500 4500 500 5000";
export default function Home() {
  return (
    <>
      <Journey />
      <section id="hero" className="showroom">
        <Kinetic />
      </section>
      <Expertise />
      <div id="demonstrations">
        <Network />
        <svg
          className="thread"
          viewBox="0 0 1000 5000"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d={curve} />
          <path d={curve} pathLength="1" className="trace" />
        </svg>
        <Workflow />
        <Voice />
        <Transit />
        <Product />
        <Systems />
        <Cloud />
      </div>
      <section className="cases wrap" id="portfolio">
        <span className="tag">06　/　Selected engineering work</span>
        <h2>
          From the <em>field.</em>
        </h2>
        {examples.map(([status, title, description, path], i) => (
          <Link className={"case c" + i} key={path} href={"/work/" + path}>
            <div>
              <small>{status}</small>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="under">
                Explore project <ArrowUpRight />
              </span>
            </div>
            <div className="plate" aria-hidden="true">
              {i !== 0 && <Print slug={"work/" + path} />}
            </div>
          </Link>
        ))}
        <Link href="/work" className="pill">
          All projects <ArrowUpRight />
        </Link>
      </section>
      <section className="studio wrap" id="about">
        <span className="tag">07　/　Working with Softformation</span>
        <h2>
          Meet your <em>engineering team.</em>
        </h2>
        <p>
          Work directly with our engineers in Mohali, India. We’ll map your
          first release, build it across web, mobile and cloud, and hand over
          the code and operating notes to your team.
        </p>
        <div>
          <Link href="/services">
            All services <ArrowUpRight />
          </Link>
          <Link href="/engagement-models">
            Ways to work together <ArrowUpRight />
          </Link>
          <Link href="/insights">
            Engineering notes <ArrowUpRight />
          </Link>
        </div>
      </section>
    </>
  );
}
