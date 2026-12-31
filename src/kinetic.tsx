"use client";
import { useRef, useEffect, useState } from "react";
import { Pause, Play, ArrowLeft, ArrowRight } from "lucide-react";
const forms = ["Intelligence", "Automation", "Connectivity"];
export default function Kinetic() {
  const surface = useRef<HTMLDivElement>(null);
  const [index, choose] = useState(0);
  const target = useRef(0);
  const [playing, set] = useState(false);
  const run = useRef(false);
  useEffect(() => {
    const container = surface.current!;
    const canvas = document.createElement("canvas");
    container.appendChild(canvas);
    if (!canvas.transferControlToOffscreen || !window.Worker) {
      container.parentElement?.classList.add("still");
      return () => canvas.remove();
    }
    const worker = new Worker("/field.js");
    const offscreen = canvas.transferControlToOffscreen();
    worker.postMessage({ canvas: offscreen }, [offscreen]);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function refresh() {
      worker.postMessage({
        visible: visible && !document.hidden,
        run: run.current,
        target: target.current,
        size: Math.min(
          1320,
          Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio)),
        ),
      });
    }
    function motion() {
      run.current = !media.matches;
      set(run.current);
      refresh();
    }
    function move(e: PointerEvent) {
      if (visible && run.current)
        worker.postMessage({
          pointer: [
            e.clientX / innerWidth - 0.5,
            e.clientY / innerHeight - 0.5,
          ],
        });
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      refresh();
    });
    io.observe(canvas);
    const ro = new ResizeObserver(refresh);
    ro.observe(canvas);
    media.addEventListener("change", motion);
    motion();
    window.addEventListener("pointermove", move);
    document.addEventListener("visibilitychange", refresh);
    container.addEventListener("redraw", refresh);
    return () => {
      worker.terminate();
      canvas.remove();
      io.disconnect();
      ro.disconnect();
      media.removeEventListener("change", motion);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", refresh);
      container.removeEventListener("redraw", refresh);
    };
  }, []);
  function next(delta: number) {
    target.current = (index + delta + 3) % 3;
    choose(target.current);
    surface.current?.dispatchEvent(new Event("redraw"));
  }
  return (
    <div className="sculpture">
      <div ref={surface} aria-hidden="true" />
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
