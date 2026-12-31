import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Workflow from "@/workflow";
import { List } from "@/list";
import { group } from "@/content";
export const metadata = { alternates: { canonical: "/" } };
export default function Home() {
  return (
    <>
      <section id="hero" className="wrap hero">
        <div>
          <span className="tag">AI & software engineering</span>
          <h1>
            AI that works
            <br /> with your <span>software.</span>
          </h1>
          <p>
            We build AI agents, automate operations and connect the software
            your team uses every day.
          </p>
          <div className="flex flex-wrap gap-6 items-center">
            <Link className="btn" href="/contact">
              Discuss a project <ArrowUpRight />
            </Link>
            <Link className="more" href="/work">
              Explore our work <ArrowRight />
            </Link>
          </div>
        </div>
        <Image
          src="/system.webp"
          width={1254}
          height={1254}
          sizes="(min-width: 900px) 48vw, 90vw"
          fetchPriority="high"
          loading="eager"
          alt="Illustration of a sorting line connected by digital signals"
        />
      </section>
      <section id="services" className="pale">
        <div className="wrap split">
          <div>
            <span className="tag">Capabilities</span>
            <h2>What slows your team down?</h2>
            <Link className="more" href="/services">
              All services <ArrowRight />
            </Link>
          </div>
          <List
            paths={[
              "services/business-automation",
              "services/ai-voice-agents",
              "services/saas-development",
              "services/iot-development",
            ]}
          />
        </div>
      </section>
      <Workflow />
      <section id="portfolio" className="yard">
        <Image
          src="/yard.webp"
          fill
          sizes="100vw"
          alt="Illustration of a dealership lot seen from above"
        />
        <div className="wrap">
          <span className="tag">System example / Automotive</span>
          <h2>
            Where is
            <br />
            the vehicle?
          </h2>
          <p>
            Follow a vehicle from an outdoor lot into a service bay with GPS and
            Bluetooth tracking.
          </p>
          <Link href="/work/vehicle-location" className="btn">
            Explore the system <ArrowUpRight />
          </Link>
        </div>
      </section>
      <section className="wrap blockspace">
        <span className="tag">Industry expertise</span>
        <h2>Find your industry.</h2>
        <div className="industries">
          {group("industries").map(([key, v]) => (
            <Link key={key} href={"/" + key}>
              {v.title} <ArrowUpRight />
            </Link>
          ))}
        </div>
      </section>
      <section id="about" className="pale">
        <div className="wrap split">
          <div>
            <span className="tag">Our approach</span>
            <h2>Start with a real task.</h2>
            <Link className="more" href="/about">
              About Softformation <ArrowRight />
            </Link>
          </div>
          <div>
            <h3>01 / Map the process</h3>
            <p>
              Follow a request across teams and tools. Identify where it stalls
              and agree on what improvement looks like.
            </p>
            <h3>02 / Build a working version</h3>
            <p>
              Connect the smallest useful workflow. Test with representative
              data and review exceptions with the people handling them.
            </p>
            <h3>03 / Roll out in stages</h3>
            <p>
              Measure accuracy, speed and cost. Expand only when the results
              justify the next step.
            </p>
          </div>
        </div>
      </section>
      <section className="wrap blockspace">
        <span className="tag">Technology & delivery</span>
        <h2>Build with the tools you already use.</h2>
        <p>
          From React and Node.js to AWS, MQTT and AI model APIs, we choose
          integrations around your existing systems and operating costs.
        </p>
        <div className="flex flex-wrap gap-6">
          <Link className="more" href="/technologies">
            Our technology <ArrowRight />
          </Link>
          <Link className="more" href="/engagement-models">
            Ways to work together <ArrowRight />
          </Link>
        </div>
      </section>
      <section className="wrap split blockspace">
        <div>
          <span className="tag">Insights</span>
          <h2>Engineering decisions.</h2>
        </div>
        <List paths={group("insights").map(([p]) => p)} />
      </section>
    </>
  );
}
