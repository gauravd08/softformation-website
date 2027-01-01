"use client";
import { usePlayback } from "./playback";
import { useState, useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const words = [
  "Your order will arrive on Friday.",
  "Uw bestelling komt vrijdag aan.",
];
export function Voice() {
  const [lang, set] = useState(0);
  const playback = usePlayback(
    "voice demo",
    () => {
      set((v) => 1 - v);
    },
    4800,
  );
  return (
    <section className="chapter reverse" id="voice" {...playback.hostProps}>
      <div className="chapterText">
        <span className="tag">02　/　Generative AI</span>
        <h2>
          One voice.
          <br />
          <em>Two languages.</em>
        </h2>
        <p>
          Turn an approved script into a digital presenter, translated narration
          and timed captions. Editors review each version before the studio
          delivers the files.
        </p>
        <Link href="/services/ai-voice-agents" className="under">
          Voice agents and digital humans <ArrowRight />
        </Link>
      </div>
      <div className="demo">
        <svg viewBox="0 0 800 520" className="portrait" aria-hidden="true">
          <defs>
            <linearGradient id="timbre">
              <stop stopColor="#185789" stopOpacity=".08" />
              <stop offset=".6" stopColor="#2ca7ef" />
              <stop offset="1" stopColor="#b5ffff" />
            </linearGradient>
          </defs>
          {Array.from({ length: 68 }, (_, i) => {
            const t = i / 67,
              x = 155 * t;
            return (
              <path
                key={i}
                fill="none"
                stroke="url(#timbre)"
                opacity={0.16 + 0.64 * t}
                transform={`translate(${x} ${(1 - t) * 33}) skewX(${(t - 1) * 8})`}
                d={`M-15 500 C145 432 129 383 98 338 C-38 150 130 -20 280 68 Q341 100 337 173 Q333 186 328 192 C321 212 367 246 370 258 Q371 270 343 273 L341 289 Q358 298 335 305 Q350 316 332 326 C318 344 346 380 300 382 L244 376 Q205 393 230 502`}
              />
            );
          })}
          <g stroke="url(#timbre)" strokeWidth="2" fill="none">
            <path d="M355 178Q421 147 477 179 Q442 168 406 186M418 208Q450 221 474 200 M427 209L475 205 M441 267Q467 253 490 274M435 307Q457 297 492 305" />
          </g>
          <g key={lang} className="waves">
            {Array.from({ length: 62 }, (_, i) => {
              const h =
                3 +
                Math.sin(i * 0.13) ** 2 *
                  (25 + 45 * Math.cos(i * (lang ? 0.73 : 0.49)) ** 2);
              return (
                <path
                  d={`M${507 + i * 4.6} ${305 - h}v${h * 2}`}
                  key={i}
                  stroke="#8ef5ff"
                  strokeWidth="2.2"
                  style={{ animationDelay: -i * 0.12 + "s" }}
                />
              );
            })}
          </g>
        </svg>
        <div className="readout">
          <div aria-live={playback.running ? "off" : "polite"}>
            <small>Sample caption　/　{lang ? "NL" : "EN"}</small>
            <p lang={lang ? "nl" : "en"}>{words[lang]}</p>
          </div>
          <div className="switch">
            {["English", "Dutch"].map((n, i) => (
              <button key={n} aria-pressed={lang === i} onClick={() => set(i)}>
                {n}
              </button>
            ))}
          </div>
        </div>
        {playback.control}
      </div>
    </section>
  );
}
function Drive({ stop, running }: { stop: number; running: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null),
    control = useRef({ stop, running });
  useEffect(() => {
    control.current.stop = stop;
    control.current.running = running;
  }, [stop, running]);
  useEffect(() => {
    const canvas = ref.current!;
    let dead = false,
      dispose = () => {};
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        import("./garage")
          .then((m) => {
            if (!dead) dispose = m.drive(canvas, control.current);
          })
          .catch(() => (canvas.hidden = true));
      },
      { rootMargin: "160px" },
    );
    io.observe(canvas);
    const lost = () => {
      delete canvas.dataset.ready;
      dispose();
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      dead = true;
      canvas.removeEventListener("webglcontextlost", lost);
      io.disconnect();
      dispose();
    };
  }, []);
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="Vehicle moving from a city street through the entrance to bay three"
    />
  );
}
export function Transit() {
  const [stop, set] = useState(0);
  const playback = usePlayback(
    "vehicle demo",
    () => {
      set((v) => (v + 1) % 3);
    },
    stop === 0 ? 3200 : 4400,
  );
  return (
    <section id="tracking" {...playback.hostProps} className="chapter">
      <div className="chapterText">
        <span className="tag">03　/　Connected environments</span>
        <h2>
          Beyond the
          <br />
          <em>GPS signal.</em>
        </h2>
        <p>
          A car enters a workshop. GPS loses accuracy under the roof. Bluetooth
          gateways pick up its tag and send observations over MQTT so staff can
          identify the likely bay.
        </p>
        <Link className="under" href="/work/vehicle-location">
          Inside the tracking system <ArrowRight />
        </Link>
      </div>
      <div className="demo">
        <Drive stop={stop} running={playback.running} />
        <div className="readout">
          <div aria-live={playback.running ? "off" : "polite"}>
            <small>Position simulation　/　0{stop + 1}</small>
            <p>
              {
                [
                  "Outdoor lot · GPS fix",
                  "Entrance · GPS + BLE",
                  "Bay 3 · BLE estimate",
                ][stop]
              }
            </p>
          </div>
          <button className="pill" onClick={() => set((stop + 1) % 3)}>
            {["Drive inside", "Find the bay", "Reset route"][stop]}
            <ArrowRight size={16} />
          </button>
        </div>
        {playback.control}
      </div>
    </section>
  );
}
