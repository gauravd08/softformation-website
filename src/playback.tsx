"use client";
import { useEffect, useEffectEvent, useState } from "react";
import { Pause, Play } from "lucide-react";

// Each scene owns its clock. A manual choice gets reading time before the next cue.
export function usePlayback(name: string, next: () => void, delay: number) {
  const [host, ref] = useState<HTMLElement | null>(null);
  const [visible, show] = useState(false),
    [paused, pause] = useState(true);
  const [hold, wait] = useState(false),
    [tick, count] = useState(0);
  const advance = useEffectEvent(next);
  useEffect(() => {
    if (!host) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => pause(media.matches);
    let inside = false;
    const visibility = () => show(inside && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inside = entry.isIntersecting && entry.intersectionRatio >= 0.18;
        visibility();
      },
      { threshold: [0, 0.18] },
    );
    function manual(event: Event) {
      if ((event.target as Element).closest(".playback")) return;
      wait(true);
      count((n) => n + 1);
    }
    preference();
    observer.observe(host);
    host.addEventListener("click", manual);
    host.addEventListener("keydown", manual);
    document.addEventListener("visibilitychange", visibility);
    media.addEventListener("change", preference);
    return () => {
      observer.disconnect();
      host.removeEventListener("click", manual);
      host.removeEventListener("keydown", manual);
      document.removeEventListener("visibilitychange", visibility);
      media.removeEventListener("change", preference);
    };
  }, [host]);
  const running = visible && !paused;
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(
      () => {
        advance();
        wait(false);
        count((n) => n + 1);
      },
      hold ? Math.max(9500, delay) : delay,
    );
    return () => clearTimeout(id);
  }, [running, delay, tick, hold]);
  const control = (
    <button
      className="playback"
      aria-label={(paused ? "Play " : "Pause ") + name}
      onClick={() => {
        wait(false);
        pause(!paused);
      }}
    >
      {paused ? <Play size={15} /> : <Pause size={15} />}{" "}
      {paused ? "Play" : "Pause"}
    </button>
  );
  return {
    running,
    control,
    paused,
    hostProps: { ref, "data-playing": running },
    manual: () => {
      wait(true);
      count((n) => n + 1);
    },
  };
}
