"use client";
import { useRef, useEffect, useState } from "react";
import { Pause, Play, ArrowLeft, ArrowRight } from "lucide-react";
const forms = ["Intelligence", "Automation", "Connectivity"];
export default function Kinetic() {
  const surface = useRef<HTMLCanvasElement>(null);
  const [index, choose] = useState(0);
  const target = useRef(0);
  const [playing, set] = useState(false);
  const run = useRef(false);
  useEffect(() => {
    const canvas = surface.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false,
      frame = 0,
      time = 0,
      last = 0,
      shape = 0,
      dx = 0,
      dy = 0,
      x = 0,
      y = 0;
    const { sin, cos, PI } = Math;
    const points = Array.from({ length: 331 }, (_, i) => {
      const a = (2 * PI * i) / 330;
      return [a, sin(a), cos(a), sin(3 * a), cos(3 * a)];
    });
    // Project a family of twisted rings. Each filament has a different phase around the tube.
    function draw(now: number) {
      if (!ctx) return;
      if (!visible || document.hidden) return;
      if (run.current && now - last < 31) {
        frame = requestAnimationFrame(draw);
        return;
      }
      if (run.current) {
        time += Math.min(60, now - last) * 0.00054;
        shape += (target.current - shape) * 0.075;
        x += (dx - x) * 0.09;
        y += (dy - y) * 0.09;
      } else shape = target.current;
      last = now;
      const size = canvas.width,
        t = time;
      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.translate(size * 0.5, size * 0.5);
      ctx.scale(size * 0.285, size * 0.285);
      ctx.rotate(-0.64 + 0.14 * sin(t * 0.64) + x * 0.2);
      ctx.globalCompositeOperation = "lighter";
      const inclination = 0.79 + 0.21 * sin(t * 0.77) + y * 0.3;
      const si = sin(inclination),
        ci = cos(inclination);
      const lines = size < 600 ? 68 : 108;
      const m = Math.max(0, 1 - Math.abs(shape - 1)),
        n = Math.max(0, shape - 1);
      const grad = ctx.createLinearGradient(-1, -1, 1, 1);
      grad.addColorStop(0, "#365cff");
      grad.addColorStop(0.38, "#339dff");
      grad.addColorStop(0.62, "#61efff");
      grad.addColorStop(1, "#8055ff");
      ctx.strokeStyle = grad;
      // Reuse the centerline and twist basis across all strands in this frame.
      const curve = points.map(([a, s, c, s3, c3]) => {
        const twist = a * 2 + t * 0.67 + n * s3;
        const thick = 0.38 + 0.115 * cos(a * 3 - t);
        const base = 1 + 0.1 * sin(3 * a + t) + 0.25 * m * sin(a * 5 + t);
        const height =
          0.46 * (s3 * cos(t * 0.54) + c3 * sin(t * 0.54)) * (1 - m) +
          0.36 * n * sin(a * 6 + t);
        return [s, c, base, height, thick * cos(twist), thick * sin(twist)];
      });
      for (let j = 0; j < lines; j++) {
        const f = (j / lines) * PI * 2;
        const u = cos(f + t * 0.43),
          v = sin(f + t * 0.43);
        ctx.beginPath();
        ctx.lineWidth = (j % 11 === 0 ? 1.45 : 0.87) / (0.285 * size);
        ctx.globalAlpha = 0.31 + 0.24 * cos(f + t * 0.3);
        for (const [s, c, base, height, ac, as] of curve) {
          const r = base + u * ac - 0.31 * v * as;
          const z = height + u * as + 0.45 * v * ac;
          const k = 1 + 0.13 * (r * s * si + z * ci);
          ctx.lineTo(r * c * k, (r * s * ci - z * si) * k);
        }
        ctx.stroke();
      }
      ctx.fillStyle = "#b3ebff";
      for (let i = 0; i < 580; i++) {
        const a = i * 2.39996 + t * (0.08 + 0.04 * cos(i)),
          r = 0.97 + 0.73 * sin(i * 17.51);
        ctx.globalAlpha = 0.34 + 0.32 * sin(i + t);
        const d = (i % 29 === 0 ? 2.3 : 1.1) / (0.285 * size);
        ctx.fillRect(r * cos(a), r * sin(a) * 0.88, d, d);
      }
      ctx.restore();
      if (run.current) frame = requestAnimationFrame(draw);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    }
    function motion() {
      run.current = !media.matches;
      set(run.current);
      refresh();
    }
    function resize() {
      canvas.width = canvas.height = Math.min(
        1320,
        Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio)),
      );
      refresh();
    }
    function move(e: PointerEvent) {
      dx = e.clientX / innerWidth - 0.5;
      dy = e.clientY / innerHeight - 0.5;
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      refresh();
    });
    io.observe(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    media.addEventListener("change", motion);
    motion();
    window.addEventListener("pointermove", move);
    document.addEventListener("visibilitychange", refresh);
    canvas.addEventListener("redraw", refresh);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      media.removeEventListener("change", motion);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", refresh);
      canvas.removeEventListener("redraw", refresh);
    };
  }, []);
  function next(delta: number) {
    target.current = (index + delta + 3) % 3;
    choose(target.current);
    surface.current?.dispatchEvent(new Event("redraw"));
  }
  return (
    <div className="sculpture">
      <canvas ref={surface} aria-hidden="true" />
      <div className="dial">
        <button aria-label="Previous form" onClick={() => next(-1)}>
          <ArrowLeft />
        </button>
        <span aria-live="polite">
          0{index + 1} / {forms[index]}
        </span>
        <button aria-label="Next form" onClick={() => next(1)}>
          <ArrowRight />
        </button>
        <button
          aria-label={playing ? "Pause motion" : "Play motion"}
          onClick={() => {
            run.current = !playing;
            set(!playing);
            surface.current?.dispatchEvent(new Event("redraw"));
          }}
        >
          {playing ? <Pause /> : <Play />}
        </button>
      </div>
    </div>
  );
}
