"use client";
import { usePlayback } from "./playback";
import dynamic from "next/dynamic";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { ArrowRight, RotateCw } from "lucide-react";
const Device = dynamic(() => import("./device"), { ssr: false });
export default function Product() {
  const [dark, toggle] = useState(true),
    [open, expand] = useState(true),
    [turn, rotate] = useState(0.58),
    [ready, mount] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current!;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        const gl = document.createElement("canvas").getContext("webgl2");
        mount(!!gl);
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
        io.disconnect();
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const playback = usePlayback(
    "device demo",
    () => {
      expand((v) => !v);
      rotate((v) => v + Math.PI * 0.42);
      if (!open) toggle((v) => !v);
    },
    4400,
  );
  return (
    <section id="product" {...playback.hostProps} className="chapter reverse">
      <div className="chapterText">
        <span className="tag">04　/　Interactive 3D</span>
        <h2>
          Inside the <em>device.</em>
        </h2>
        <p>
          Explore a concept for a Bluetooth asset tag. Separate the casing,
          circuit board and battery to see how a product viewer can explain
          hardware before it ships.
        </p>
        <Link className="under" href="/services/digital-experiences">
          Immersive product design <ArrowRight />
        </Link>
      </div>
      <div className="demo">
        <div className="device" ref={host}>
          {ready ? (
            <Device
              running={playback.running}
              open={open}
              dark={dark}
              turn={turn}
            />
          ) : (
            <svg viewBox="0 0 600 400" aria-hidden="true">
              {[80, 175, 270].map((y, i) => (
                <path
                  key={i}
                  d={`M120 ${y}l145 -61 210 83 -145 70z`}
                  fill="#245777"
                  stroke="#8bffff"
                />
              ))}
            </svg>
          )}
        </div>
        <div className="readout">
          <small>BLE tag　/　Concept</small>
          {ready && (
            <div className="switch">
              <button onClick={() => expand(!open)}>
                {open ? "Assemble" : "Expand"}
              </button>
              <button onClick={() => toggle(!dark)}>
                {dark ? "Silver" : "Graphite"}
              </button>
              <button
                aria-label="Rotate device"
                onClick={() => rotate(turn + Math.PI / 2)}
              >
                <RotateCw size={17} />
              </button>
            </div>
          )}
        </div>
        {playback.control}
      </div>
    </section>
  );
}
