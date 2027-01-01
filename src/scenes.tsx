"use client";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
const words = [
  "Your order will arrive on Friday.",
  "Uw bestelling komt vrijdag aan.",
];
export function Voice() {
  const [lang, set] = useState(0);
  return (
    <section className="chapter reverse" id="voice">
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
          <div aria-live="polite">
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
      </div>
    </section>
  );
}
const route = [
  [134, 331],
  [377, 220],
  [606, 300],
];
export function Transit() {
  const [stop, set] = useState(0);
  return (
    <section id="tracking" className="chapter">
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
        <MotionConfig reducedMotion="user">
          <svg
            viewBox="0 0 800 520"
            className="lot"
            role="img"
            aria-label="Simulated drive from an outdoor lot to an indoor workshop"
          >
            <defs>
              <linearGradient id="panes" x2="0" y2="1">
                <stop stopColor="#58dfff" stopOpacity=".36" />
                <stop offset="1" stopColor="#2a89d6" stopOpacity=".02" />
              </linearGradient>
            </defs>
            <g stroke="#4bb5d7" fill="none">
              {Array.from({ length: 18 }, (_, i) => (
                <g key={i} opacity=".22">
                  <path
                    d={`M${i * 23} ${321 - i * 11}l390 184M${i * 23} ${321 + i * 11}l390 -184`}
                  />
                </g>
              ))}
              <path d="M20 331L380 160L765 341L403 512Z" opacity=".46" />
              <path
                d="M380 160V45L766 225V341M380 45L220 121V235L380 160L766 341L609 416V299L220 121 M609 299L766 225M518 227V110L361 185V266M658 290V174L498 251V356"
                fill="url(#panes)"
              />
              <path
                d="M134 331L377 220L606 300"
                stroke="#a8fcff"
                strokeDasharray="5 7"
                strokeWidth="3"
              />
            </g>
            <text x="42" y="193">
              GPS
            </text>
            <text x="544" y="82">
              BLE gateway
            </text>
            <path d="M601 97v56" stroke="#98eeff" />
            <circle cx="601" cy="157" r="6" fill="#acffff" />
            <MotionCar stop={stop} />
          </svg>
        </MotionConfig>
        <div className="readout">
          <div aria-live="polite">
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
      </div>
    </section>
  );
}
function MotionCar({ stop }: { stop: number }) {
  const [x, y] = route[stop];
  return (
    <motion.g
      initial={false}
      animate={{ x, y }}
      transition={{ duration: 1.1, ease: "easeInOut" }}
    >
      {[31, 56, 85].map((r) => (
        <ellipse
          key={r}
          rx={r}
          ry={r * 0.48}
          fill="#25ceff13"
          stroke="#72efff"
          strokeOpacity=".68"
        />
      ))}
      <g transform={stop === 2 ? "scale(-1 1)" : undefined}>
        <path
          d="M-54 -7L-32 -25L-12 -43L13 -53L40 -44L54 -30L54 -15L-13 19L-54 1Z"
          fill="#1777ab"
          stroke="#cdfafa"
          strokeWidth="2"
        />
        <path
          d="M-54 -7L-15 9L5 -11L-32 -25Z M-12 -43L23 -28L40 -44L13 -53Z"
          fill="#bffaff"
        />
        <path
          d="M-30 -25L-12 -43L23 -28L5 -11Z M9 -10L26 -26L43 -36L50 -29Z"
          fill="#061624"
          stroke="#81ffff"
        />
        {[-1, 39].map((i) => (
          <ellipse
            key={i}
            cx={i}
            cy={11 - i * 0.5}
            rx="7"
            ry="11"
            fill="#021114"
            stroke="#85d4ff"
          />
        ))}
      </g>
      <path d="M0 -60V-125" stroke="#adffff" strokeDasharray="3 5" />
      <circle r="9" cy="-125" fill="#acffff" />
    </motion.g>
  );
}
