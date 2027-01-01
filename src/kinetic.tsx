"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  MoveHorizontal,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";
const works = [
  [
    "Intelligence",
    "AI agents",
    "We build AI agents that check records, resolve requests and bring your team in for approval.",
    "ai-agents",
  ],
  [
    "Automation",
    "Automation",
    "Move an order from inbox to dispatch without entering it twice.",
    "business-automation",
  ],
  [
    "Connectivity",
    "Connected systems",
    "Bring field devices, inventory and locations into a single live view.",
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
  const [name, title, description, slug] = works[index];
  return (
    <>
      <div className="artifact">
        <canvas
          hidden={failed}
          ref={ref}
          tabIndex={0}
          aria-label="3D sculpture. Drag or use left and right arrows to rotate."
          onKeyDown={(e) => {
            if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
              e.preventDefault();
              art.current?.rotate(e.key === "ArrowRight" ? 1 : -1);
            }
          }}
        />
        {failed && <div className="fallback" aria-hidden="true" />}
      </div>
      <div className="brief" key={name}>
        <span className="code">Softformation engineering</span>
        <h1>
          {["AI agents", "Tasks", "Devices"][index]} that
          <br />
          <em>{["take action.", "run on cue.", "share data."][index]}</em>
        </h1>
        <p>{description}</p>
        <div className="actions">
          <Link href={"/services/" + slug}>
            Explore {title === "AI agents" ? title : title.toLowerCase()}{" "}
            <ArrowUpRight size={18} />
          </Link>
          <Link href="/work">
            View projects <ArrowRight size={17} />
          </Link>
        </div>
      </div>
      <div className="selector">
        <span className="code" aria-live="polite">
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
      {!failed && (
        <span className="hint code">
          <MoveHorizontal size={19} /> Drag to rotate
        </span>
      )}
    </>
  );
}
