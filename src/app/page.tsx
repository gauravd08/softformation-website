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
      <div id="services">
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
              {i === 4 && (
                <div className="press">
                  <hr />
                  <small>English　　 Français</small>
                </div>
              )}
              {i === 1 && (
                <svg viewBox="0 0 580 300">
                  {["EN", "NL"].map((language, j) => (
                    <g
                      key={language}
                      transform={
                        j
                          ? "translate(294 20) rotate(8 80 126)"
                          : "translate(146 28) rotate(-9 80 126)"
                      }
                    >
                      <rect
                        width="155"
                        height="246"
                        rx="9"
                        fill={j ? "#a4eef4" : "#0d2947"}
                        stroke="#82cfea"
                      />
                      <g fill={j ? "#093754" : "#c7feff"}>
                        <text x="15" y="33" fontSize="12" letterSpacing="2">
                          0{j + 1} / CUT
                        </text>
                        <text
                          x="16"
                          y="133"
                          fontSize="97"
                          style={{
                            fontFamily: "var(--serif)",
                            fontStyle: "italic",
                          }}
                        >
                          {language}
                        </text>
                        {Array.from({ length: 39 }, (_, x) => {
                          const h =
                            Math.abs(
                              Math.cos(x * 0.37 + j) * Math.sin(x * 0.52),
                            ) *
                              32 +
                            3;
                          return (
                            <rect
                              key={x}
                              width="1.7"
                              height={h * 2}
                              x={x * 3.3 + 15}
                              y={195 - h}
                            />
                          );
                        })}
                      </g>
                    </g>
                  ))}
                </svg>
              )}
              {i === 2 && (
                <svg viewBox="0 0 580 300">
                  {Array.from({ length: 64 }, (_, n) => (
                    <path
                      key={n}
                      d={`M-5 ${120 + n * 2} C160 ${n * 6 - 90} 180 ${400 - 5 * n} 297 150 S450 ${n * 5} 600 134`}
                      stroke={n % 6 === 0 ? "#cdfaff" : "#2389c0"}
                      fill="none"
                    />
                  ))}
                </svg>
              )}
            </div>
          </Link>
        ))}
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
