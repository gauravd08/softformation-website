"use client";
import { usePlayback } from "./playback";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
export function Journey() {
  useEffect(() => {
    const prefers = matchMedia("(prefers-reduced-motion: reduce)");
    if (prefers.matches) return;
    let ended = false,
      dispose = () => {};
    function stop() {
      ended = true;
      dispose();
    }
    prefers.addEventListener("change", stop);
    const compact = matchMedia("(max-width:760px)").matches;
    function start() {
      Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("lenis"),
      ]).then(([{ gsap }, { ScrollTrigger }, { default: Lenis }]) => {
        if (ended) return;
        gsap.registerPlugin(ScrollTrigger);
        const smooth = matchMedia("(pointer:fine)").matches
          ? new Lenis({ autoRaf: true, anchors: true, lerp: 0.16 })
          : null;
        smooth?.on("scroll", ScrollTrigger.update);
        const context = gsap.context(() => {
          if (!compact)
            gsap.from(".marquee h1 em", {
              clipPath: "inset(0 100% 0 0)",
              duration: 1.05,
              ease: "power3.out",
            });
          gsap.to(".marquee", {
            yPercent: -52,
            scale: 1.2,
            opacity: 0,
            ease: "none",
            scrollTrigger: {
              trigger: "#hero",
              start: "top top",
              end: "65% top",
              scrub: true,
            },
          });
          gsap.fromTo(
            ".thread path.trace",
            { strokeDashoffset: 1 },
            {
              strokeDashoffset: 0,
              ease: "none",
              scrollTrigger: {
                trigger: "#demonstrations",
                start: "top 74%",
                end: "bottom 50%",
                scrub: true,
              },
            },
          );
          gsap.utils.toArray<HTMLElement>(".chapter").forEach((el) => {
            const timeline = gsap.timeline({
              scrollTrigger: {
                trigger: el,
                start: "top 96%",
                end: "center 57%",
                scrub: 0.42,
              },
            });
            timeline
              .from(
                el.querySelector("h2 em"),
                {
                  yPercent: 55,
                  rotation: 5,
                  clipPath: "inset(0 0 100% 0)",
                  ease: "power2.out",
                },
                0,
              )
              .from(
                el.querySelector(".demo"),
                {
                  y: 64,
                  rotateY: el.classList.contains("reverse") ? -14 : 14,
                  scale: 0.92,
                  ease: "power2.out",
                },
                0,
              );
          });
        });
        dispose = () => {
          context.revert();
          smooth?.destroy();
        };
      });
    }
    if (compact && scrollY === 0)
      window.addEventListener("scroll", start, { once: true, passive: true });
    else start();
    return () => {
      window.removeEventListener("scroll", start);
      prefers.removeEventListener("change", stop);
      stop();
    };
  }, []);
  return null;
}
const stages = [
  ["Order API", "Verify the account and order before accepting the update."],
  ["Event queue", "Hold the approved change until a worker can process it."],
  ["CRM worker", "Write the change once, even if a delivery is retried."],
  ["Audit log", "Record the outcome so support can trace it later."],
];
export function Systems() {
  const [step, set] = useState(0);
  const playback = usePlayback(
    "API demo",
    () => {
      set((v) => (v + 1) % 4);
    },
    3900,
  );
  return (
    <section id="systems" {...playback.hostProps} className="chapter">
      <div className="chapterText">
        <span className="tag">05　/　Product engineering</span>
        <h2>
          From app
          <br />
          <em>to audit log.</em>
        </h2>
        <p>
          Follow a change from a mobile order screen to the web console. We
          build the tenant permissions, connect the APIs and run the cloud
          infrastructure behind them.
        </p>
        <Link href="/services/saas-development" className="under">
          Explore SaaS engineering <ArrowRight />
        </Link>
      </div>
      <div className="demo">
        <div className="stack">
          <svg viewBox="0 0 1000 270" aria-hidden="true">
            <defs>
              <linearGradient id="circuit">
                <stop stopColor="#083e68" />
                <stop offset=".55" stopColor="#22d3ef" />
                <stop offset="1" stopColor="#005c9c" />
              </linearGradient>
              <linearGradient id="via" x2="0" y2="1">
                <stop stopColor="#83edff" stopOpacity=".04" />
                <stop offset="1" stopColor="#78eaff" stopOpacity=".6" />
              </linearGradient>
            </defs>
            {Array.from({ length: 41 }, (_, i) => (
              <path
                key={i}
                d={`M0 ${135 + i * 2} Q116 ${65 + i * 2} 249 ${135 + i * 1.6} T500 ${135 + i * 1.6} T750 ${135 + i * 1.6} T1000 ${135 + i * 2}`}
                stroke="#467f9a"
                fill="none"
                opacity=".29"
              />
            ))}
            <path
              d="M125 142L250 168 375 142 500 168 625 142 750 168 875 142"
              stroke="#a3faff"
              strokeWidth="3"
              strokeDasharray="4 5"
              fill="none"
            />
            {stages.map(([name], i) => (
              <g
                key={name}
                transform={`translate(${125 + 250 * i} 142)`}
                className={i === step ? "powered" : ""}
              >
                {[38, 25, 12, 0].map((d) => (
                  <path
                    key={d}
                    d={`M-96 ${d}l96 -44 96 44 -96 44Z`}
                    fill={step === i ? "url(#circuit)" : "#092a42"}
                    stroke={i === step ? "#abfaff" : "#4d97b1"}
                  />
                ))}
                <g className="processor">
                  {Array.from({ length: i + 2 }, (_, j) => (
                    <path
                      key={j}
                      d={`M-62 ${-j * 12}l62 -30 62 30 -62 30Z`}
                      fill={step === i ? "#45ddfa" : "#0c5272"}
                      stroke="#bbffff"
                    />
                  ))}
                </g>
                {i === step && (
                  <path d="M-62 -12V-136 H62V-12L0 18Z" fill="url(#via)" />
                )}
              </g>
            ))}
          </svg>
          <div className="bus">
            {stages.map(([title], i) => (
              <button
                key={title}
                aria-pressed={step === i}
                onClick={() => set(i)}
              >
                <span>0{i + 1}</span>
                {title}
              </button>
            ))}
          </div>
        </div>
        <div className="readout">
          <p aria-live={playback.running ? "off" : "polite"}>
            {stages[step][1]}
          </p>
          <button className="pill" onClick={() => set((step + 1) % 4)}>
            {step === 3 ? "Restart" : "Next step"} <ArrowRight size={17} />
          </button>
        </div>
        {playback.control}
      </div>
    </section>
  );
}

const pipeline = [
  [
    "Build",
    "Package the web app and worker in separate container images. Tag both with the commit that produced them.",
  ],
  [
    "Test",
    "Run migrations against a disposable database and check that two tenants can’t read each other’s orders.",
  ],
  [
    "Canary",
    "Send a small share of requests to the new version. Watch latency, failed orders and the queue backlog.",
  ],
  [
    "Promote",
    "Route traffic to the new containers and drain the old workers. Keep the previous image available for rollback.",
  ],
  [
    "Roll back",
    "A failed health check restores traffic to the prior version. In-flight jobs keep their original identifiers.",
  ],
];
export function Cloud() {
  const [phase, set] = useState(0);
  const playback = usePlayback(
    "deployment demo",
    () => {
      set((v) => (v >= 3 ? 0 : v + 1));
    },
    phase === 2 ? 6000 : 3900,
  );
  return (
    <section id="delivery" {...playback.hostProps} className="chapter reverse">
      <div className="chapterText">
        <span className="tag">Cloud &amp; DevOps　 /　 CI/CD simulation</span>
        <h2>
          Ship in <em>stages.</em>
        </h2>
        <p>
          Try a release with live orders in the queue. Choose what happens when
          the first containers start taking traffic.
        </p>
        <Link className="under" href="/services/cloud-devops">
          Cloud engineering <ArrowRight />
        </Link>
      </div>
      <div className="demo">
        <svg
          viewBox="0 0 600 280"
          role="img"
          aria-label={pipeline[phase][0] + " release diagram"}
        >
          <text x="18" y="140" fill="white">
            HTTPS
          </text>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const fresh = phase === 3 || (phase === 2 && i === 0);
            const y = 28 + i * 44;
            return (
              <g key={i}>
                <path
                  d={`M93 135 C205 135 178 ${y} 286 ${y}H476`}
                  stroke={fresh ? "#ffba81" : "#59c4ff"}
                  strokeWidth="2"
                  fill="none"
                  className="deliveryLine"
                  style={{ animationDelay: -i * 0.24 + "s" }}
                />
                <rect
                  x="283"
                  y={y - 16}
                  width="122"
                  height="32"
                  rx="5"
                  fill={fresh ? "#ffc996" : "#94e6ff"}
                />
                <text x="297" y={y + 5} fill="#051525">
                  {i % 2 ? "Worker" : "Web API"}　{fresh ? "v2" : "v1"}
                </text>
                <text x="480" y={y + 5} fill="white">
                  {i % 2 ? "Queue" : "Orders"}
                </text>
              </g>
            );
          })}
        </svg>
        <small>
          0{phase + 1}　/　{pipeline[phase][0]}
        </small>
        <p aria-live={playback.running ? "off" : "polite"}>
          {pipeline[phase][1]}
        </p>
        <div className="flex gap-4 mt-4">
          <button
            className="pill"
            onClick={() => set(phase >= 3 ? 0 : phase + 1)}
          >
            {phase >= 3 ? "Reset release" : pipeline[phase + 1][0]}
          </button>
          {phase === 2 && (
            <button onClick={() => set(4)}>Fail health check</button>
          )}
        </div>
        {playback.control}
      </div>
    </section>
  );
}
