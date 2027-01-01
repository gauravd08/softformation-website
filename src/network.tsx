"use client";
import { useEffect, useRef, useState } from "react";
import {
  BrainCircuit,
  ScanSearch,
  Megaphone,
  Clapperboard,
  Headset,
  Handshake,
  Coins,
  Route,
  Users,
  Database,
  Scale,
  Workflow,
} from "lucide-react";
const agents = [
  [
    "AI CEO",
    "Breaks a goal into tasks and sets the approval rules.",
    BrainCircuit,
  ],
  [
    "Research",
    "Finds relevant passages in approved sources and returns citations.",
    ScanSearch,
  ],
  [
    "Marketing",
    "Selects a message for the audience using the research brief.",
    Megaphone,
  ],
  [
    "Content",
    "Turns a brief into scripts and captions in each language.",
    Clapperboard,
  ],
  ["Support", "Classifies incoming tickets and escalates exceptions.", Headset],
  [
    "Sales",
    "Matches qualified enquiries to the right account owner.",
    Handshake,
  ],
  ["Finance", "Checks proposed spend against department limits.", Coins],
  [
    "Operations",
    "Assigns delivery windows and flags scheduling conflicts.",
    Route,
  ],
  ["People", "Prepares onboarding tasks for a new hire.", Users],
  [
    "IT & data",
    "Checks access before a tool reads business records.",
    Database,
  ],
  ["Legal", "Flags claims that need a compliance review.", Scale],
  ["Automation", "Runs approved actions and records the results.", Workflow],
] as const;
const run = [
  [0, "AI CEO assigns a launch brief for an indoor vehicle tracker."],
  [
    1,
    "Research finds a recurring question in dealer notes. Where is the vehicle after it enters the workshop?",
  ],
  [2, "Marketing chooses a workshop walkthrough for dealership teams."],
  [
    3,
    "Content drafts the opening line. “From the road to the right bay, follow the handoff from GPS to Bluetooth.”",
  ],
  [3, "Review the draft above before it goes to the production queue."],
  [
    11,
    "Approved in this simulation. The script is queued for production. Nothing was published.",
  ],
] as const;
export default function Network() {
  const ref = useRef<HTMLCanvasElement>(null),
    stage = useRef<HTMLElement>(null);
  const scene = useRef({ progress: 1, angle: 0, active: 0, still: true });
  const [choice, pick] = useState(0),
    [step, set] = useState(-1),
    [paused, pause] = useState(true),
    [failed, fail] = useState(false);
  const active = step < 0 ? choice : run[step][0];
  useEffect(() => {
    scene.current.active = active;
    scene.current.still = paused;
  }, [active, paused]);
  useEffect(() => {
    if (step < 0 || step >= 4 || paused) return;
    const id = setTimeout(() => set(step + 1), 3400);
    return () => clearTimeout(id);
  }, [step, paused]);
  useEffect(() => {
    const c = ref.current!,
      el = stage.current!,
      media = matchMedia("(prefers-reduced-motion: reduce)");
    let dead = false,
      dispose = () => {},
      kill = () => {},
      started = false;
    const change = () => {
      pause(media.matches);
      if (media.matches) {
        scene.current.progress = 1;
        el.style.setProperty("--on", "1");
      }
    };
    change();
    media.addEventListener("change", change);
    const observer = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        observer.disconnect();
        startTimeline();
        import("./portrait")
          .then((m) => m.portrait(c, scene.current))
          .then((fn) => {
            if (dead) fn();
            else dispose = fn;
          })
          .catch(() => {
            if (!dead) fail(true);
          });
      },
      { rootMargin: "0px 0px -8px 0px" },
    );
    observer.observe(c);
    const lost = () => fail(true);
    c.addEventListener("webglcontextlost", lost);
    function startTimeline() {
      if (!media.matches)
        Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
          ([{ gsap }, { ScrollTrigger }]) => {
            if (dead) return;
            gsap.registerPlugin(ScrollTrigger);
            const trigger = ScrollTrigger.create({
              trigger: el,
              start: "top bottom",
              end: "top 4%",
              onUpdate: ({ progress: p }) => {
                if (media.matches) return;
                scene.current.progress = p;
                el.style.setProperty(
                  "--on",
                  String(Math.min(1, Math.max(0.18, (p - 0.48) * 2.4))),
                );
                if (p > 0.93 && !started) {
                  started = true;
                  set((old) => (old === -1 ? 0 : old));
                }
              },
            });
            kill = () => trigger.kill();
          },
        );
    }
    return () => {
      dead = true;
      c.removeEventListener("webglcontextlost", lost);
      observer.disconnect();
      dispose();
      kill();
      media.removeEventListener("change", change);
    };
  }, []);
  const visit = (i: number) => {
    pick(i);
    set(-1);
  };
  const route = [0, 1, 2, 3, 3, 11];
  const node = (i: number) => [i < 6 ? 22 : 78, (((i % 6) + 0.5) * 100) / 6];
  return (
    <section id="network" ref={stage}>
      <div className="mind wrap">
        <span className="tag">Agentic AI　 /　 Interactive simulation</span>
        <h2>
          One goal. <em>Twelve agents.</em>
        </h2>
        <div className="constellation">
          <div className="bust">
            <button
              className="scan"
              onClick={() => {
                scene.current.angle = scene.current.angle ? 0 : 1;
              }}
            >
              Portrait ↔ Neural view
            </button>
            {!failed && (
              <canvas
                ref={ref}
                tabIndex={0}
                aria-label="Drag or use arrow keys to reveal and rotate the brain. Home restores the portrait."
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) =>
                  e.currentTarget.setPointerCapture(e.pointerId)
                }
                onPointerMove={(e) => {
                  if (e.currentTarget.hasPointerCapture(e.pointerId))
                    scene.current.angle += e.movementX * 0.01;
                }}
                onKeyDown={(e) => {
                  if (e.key === "Home") scene.current.angle = 0;
                  if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
                    e.preventDefault();
                    scene.current.angle += e.key === "ArrowLeft" ? -0.25 : 0.25;
                  }
                }}
              />
            )}
          </div>
          <svg
            className="links"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {agents.map((a, i) => {
              const [x, y] = node(i);
              return (
                <path
                  key={a[0]}
                  className={active === i ? "current" : ""}
                  pathLength="100"
                  d={`M50 24 C${x} 24 50 ${y} ${x} ${y}`}
                />
              );
            })}
            {step > 0 && step !== 4 && (
              <path
                key={step}
                pathLength="100"
                className="transfer"
                d={`M${node(route[step - 1])} Q${step === 5 ? 50 : 33} ${step === 5 ? 63 : (step * 100) / 6} ${node(active)}`}
              />
            )}
          </svg>
          {agents.map(([title, , Icon], i) => (
            <button
              key={title}
              className="delegate"
              style={{ gridColumn: i < 6 ? 1 : 3, gridRow: (i % 6) + 1 }}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse" && step < 0) visit(i);
              }}
              onClick={() => visit(i)}
              aria-pressed={active === i}
              title={agents[i][1]}
            >
              {title}
              <Icon size={18} />
            </button>
          ))}
        </div>
        <div className="cue">
          <div aria-live="polite">
            <small>
              {step < 0
                ? agents[choice][0]
                : step === 4
                  ? "Human approval"
                  : step === 5
                    ? "Complete"
                    : `Launch brief　0${step + 1} / 04`}
            </small>
            <p>
              {step < 0
                ? agents[choice][1]
                : step === 4
                  ? run[3][1] + " " + run[4][1]
                  : run[step][1]}
            </p>
          </div>
          <div>
            <button
              className="pill"
              onClick={() => set(step < 0 || step === 5 ? 0 : step + 1)}
            >
              {step < 0
                ? "Run campaign"
                : step === 5
                  ? "Replay campaign"
                  : step === 4
                    ? "Approve draft"
                    : "Next handoff"}
            </button>
            <button aria-pressed={paused} onClick={() => pause(!paused)}>
              {paused ? "Animate" : "Pause scene"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
