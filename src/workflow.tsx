"use client";
import { usePlayback } from "./playback";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
const steps = [
  [
    "Inbound email",
    "Can I move my delivery to Friday?",
    "Customer request · Order 407",
    "Run example",
  ],
  [
    "AI review",
    "Order found. Friday is available.",
    "Order agent + scheduling agent",
    "Review suggestion",
  ],
  [
    "Human approval",
    "Move delivery from Wednesday to Friday?",
    "Dispatcher review · Awaiting approval",
    "Approve change",
  ],
  [
    "CRM update",
    "Friday delivery confirmed.",
    "Order 407 · Change recorded",
    "Run again",
  ],
];
const nodes = [
  [100, 260, "Inbox"],
  [302, 110, "Order agent"],
  [302, 410, "Scheduling"],
  [496, 260, "Dispatcher"],
  [704, 260, "CRM"],
] as const;
export default function Workflow() {
  const [stage, set] = useState(0);
  const active = [0, 1, 1, 2, 3];
  const playback = usePlayback(
    "order demo",
    () => {
      set((v) => (v === 0 ? 1 : v === 1 ? 2 : 0));
    },
    stage === 2 ? 8800 : 3400,
  );
  return (
    <section id="ai-services" {...playback.hostProps} className="chapter agent">
      <div className="chapterText">
        <span className="tag">01　/　Agent orchestration</span>
        <h2>
          One request.
          <br />
          <em>Three decisions.</em>
        </h2>
        <p>
          One agent finds the order. Another checks delivery slots. A dispatcher
          decides whether to make the change. Only an approved request reaches
          the CRM.
        </p>
        <Link className="under" href="/services/ai-agents">
          Explore autonomous agents <ArrowRight />
        </Link>
      </div>
      <div className="demo">
        <svg
          viewBox="0 0 800 520"
          className="network"
          aria-label="Two agents check an order and availability in parallel before dispatcher approval and CRM update"
          role="img"
        >
          <defs>
            <radialGradient id="flare">
              <stop stopColor="#bbffff" />
              <stop offset=".1" stopColor="#26daff" />
              <stop offset="1" stopColor="#0560dd" stopOpacity="0" />
            </radialGradient>
          </defs>
          {[1, -1].map((side) =>
            Array.from({ length: 17 }, (_, i) => (
              <path
                key={i}
                d={`M100 260 C${145 + i * 6} 260 ${134 + i * 6} ${260 + side * (150 + i * 2)} 302 ${260 + 150 * side} S${430 - i * 5} 260 496 260`}
                fill="none"
                stroke="#58dfff"
                opacity={stage === 1 ? 0.48 : 0.18}
              />
            )),
          )}
          <path d="M496 260H704" stroke="#6493ac" strokeDasharray="4 6" />
          {stage >= 0 && (
            <path
              key={stage}
              className="pulse"
              d={
                stage === 3
                  ? "M496 260H704"
                  : "M100 260 C220 260 160 110 302 110 S384 260 496 260 M100 260 C220 260 160 410 302 410 S384 260 496 260"
              }
              stroke="#adfcff"
              strokeWidth="3"
              fill="none"
            />
          )}
          {nodes.map(([x, y, label], i) => (
            <g
              key={label}
              transform={`translate(${x} ${y})`}
              opacity={active[i] > stage ? 0.68 : 1}
            >
              <circle
                r={stage === active[i] ? 93 : 45}
                fill="url(#flare)"
                opacity={stage === active[i] ? 1 : 0.45}
              />
              {[22, 39, 61].map((r) => (
                <circle
                  key={r}
                  r={r}
                  fill="none"
                  stroke="#9aeeff"
                  strokeOpacity={stage === active[i] ? 0.84 : 0.35}
                  strokeDasharray={r === 61 ? "1 6" : undefined}
                  strokeWidth={r === 61 ? 4 : 1}
                />
              ))}
              <circle
                className={stage === active[i] ? "litNode" : ""}
                r="8"
                fill="white"
              />
              <text y={y === 410 ? 83 : -76} textAnchor="middle">
                {label}
              </text>
            </g>
          ))}
        </svg>
        <div className="readout">
          <div aria-live={playback.running ? "off" : "polite"}>
            <small>Simulation　/　{steps[stage][2]}</small>
            <p>{steps[stage][1]}</p>
          </div>
          <button className="pill" onClick={() => set((stage + 1) % 4)}>
            {steps[stage][3]}
            <ArrowRight size={16} />
          </button>
        </div>
        {playback.control}
      </div>
    </section>
  );
}
