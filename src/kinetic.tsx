"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  ArrowDown,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";
const works = [
  [
    "Intelligence",
    "AI agents",
    "We build web and mobile apps, cloud platforms and AI agents that automate everyday work.",
    "ai-agents",
  ],
  [
    "Automation",
    "Automation",
    "We connect email, CRM and billing systems so an order only needs to be entered once.",
    "business-automation",
  ],
  [
    "Connectivity",
    "Connected systems",
    "We build GPS and Bluetooth tracking systems for vehicles, equipment and inventory.",
    "iot-development",
  ],
];
export default function Kinetic() {
  const ref = useRef<HTMLCanvasElement>(null);
  const art = useRef<Awaited<
    ReturnType<typeof import("./sculpture").prepare>
  > | null>(null);
  const [ready, readyNow] = useState(false);
  const [index, select] = useState(0),
    [playing, play] = useState(false),
    [failed, fail] = useState(false);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let alive = true;
    const canvas = ref.current!;
    const motion = () => play(!preference.matches);
    const lost = () => {
      art.current?.dispose();
      art.current = null;
      fail(true);
    };
    preference.addEventListener("change", motion);
    canvas.addEventListener("webglcontextlost", lost);
    import("./sculpture")
      .then(async ({ prepare }) => {
        if (alive) {
          const controller = await prepare(canvas, lost, () => !alive);
          if (!alive) {
            controller?.dispose();
            return;
          }
          art.current = controller;
          motion();
          readyNow(true);
        }
      })
      .catch(() => {
        if (alive) fail(true);
      });
    return () => {
      alive = false;
      art.current?.dispose();
      art.current = null;
      preference.removeEventListener("change", motion);
      canvas.removeEventListener("webglcontextlost", lost);
    };
  }, []);
  useEffect(() => art.current?.update(index, playing), [index, playing, ready]);
  useEffect(() => {
    if (!playing || failed) return;
    const canvas = ref.current!;
    let timer: number | undefined;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting)
        timer = window.setInterval(() => {
          if (!document.hidden && !document.activeElement?.closest("#hero"))
            select((i) => (i + 1) % works.length);
        }, 7800);
    });
    io.observe(canvas);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, [playing, failed]);
  const [name, title, description, slug] = works[index];
  return (
    <>
      <div className="artifact">
        <canvas
          hidden={failed}
          ref={ref}
          tabIndex={0}
          aria-label="Orbital network. Drag or use left and right arrows to steer."
          onKeyDown={(e) => {
            if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
              e.preventDefault();
              art.current?.rotate(e.key === "ArrowRight" ? 1 : -1);
            }
          }}
        />
        {failed && <div className="fallback" aria-hidden="true" />}
      </div>
      <div className="marquee">
        <div className="eyebrow">
          <i /> Web · Mobile · SaaS · AI
        </div>
        <h1>
          <span>We build software.</span> <em>And the AI behind it.</em>
        </h1>
        <Link className="pill" href="/work">
          Explore projects <ArrowUpRight size={18} />
        </Link>
      </div>
      <div className="legend">
        <div key={name} className="brief">
          <p>{description}</p>
          <Link href={"/services/" + slug}>
            Explore {title === "AI agents" ? title : title.toLowerCase()}{" "}
            <ArrowUpRight size={16} />
          </Link>
        </div>
        <a
          className="descend"
          href="#services"
          aria-label="Explore capabilities"
        >
          <ArrowDown size={20} />
        </a>
        <div className="selector">
          <span aria-live={playing ? "off" : "polite"} className="code">
            0{index + 1} / {name}
          </span>
          <div>
            <button
              aria-label="Previous form"
              onClick={() => select((index + 2) % 3)}
            >
              <ArrowLeft />
            </button>
            <button
              aria-label="Next form"
              onClick={() => select((index + 1) % 3)}
            >
              <ArrowRight />
            </button>
            {!failed && (
              <button
                aria-label={playing ? "Pause motion" : "Play motion"}
                onClick={() => play(!playing)}
              >
                {playing ? <Pause /> : <Play />}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
