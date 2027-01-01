export type Command =
  | {
      type: "view";
      visible: boolean;
      scroll: number;
      side: number;
      height: number;
    }
  | { type: "rotate"; x: number; y: number }
  | { type: "mode"; index: number; play: boolean }
  | { type: "dispose" };
export async function prepare(
  canvas: HTMLCanvasElement,
  lost: () => void,
  aborted: () => boolean,
) {
  let send: (m: Command) => void;
  let worker: Worker | undefined;
  let visible = false,
    drag = false,
    px = 0,
    py = 0;
  const ready = () => {
    canvas.dataset.rendered = "true";
  };
  if (
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    typeof Worker !== "undefined" &&
    typeof canvas.transferControlToOffscreen === "function" &&
    typeof OffscreenCanvas !== "undefined" &&
    typeof OffscreenCanvas.prototype.getContext === "function"
  ) {
    worker = new Worker(new URL("./render.worker.ts", import.meta.url), {
      type: "module",
    });
    worker.onerror = lost;
    worker.onmessage = ({ data }) => (data === "ready" ? ready() : lost());
    const offscreen = canvas.transferControlToOffscreen();
    worker.postMessage({ canvas: offscreen }, [offscreen]);
    send = (m) => worker?.postMessage(m);
  } else {
    const { renderModel } = await import("./model");
    if (aborted()) return;
    send = renderModel(canvas, ready);
  }
  function resize() {
    send({
      type: "view",
      visible: visible && !document.hidden,
      scroll: Math.min(1, scrollY / innerHeight),
      height: Math.min(
        1400,
        Math.round(
          canvas.clientHeight *
            Math.min(canvas.clientWidth < 700 ? 1 : 1.35, devicePixelRatio),
        ),
      ),
      side: Math.min(
        1920,
        Math.round(
          canvas.clientWidth *
            Math.min(canvas.clientWidth < 700 ? 1 : 1.35, devicePixelRatio),
        ),
      ),
    });
  }
  function down(e: PointerEvent) {
    drag = true;
    px = e.clientX;
    py = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (!drag) return;
    send({
      type: "rotate",
      x: (e.clientX - px) * 0.012,
      y: (e.clientY - py) * 0.012,
    });
    px = e.clientX;
    py = e.clientY;
    resize();
  }
  function end() {
    drag = false;
  }
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    resize();
  });
  const ro = new ResizeObserver(resize);
  io.observe(canvas);
  ro.observe(canvas);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("lostpointercapture", end);
  document.addEventListener("visibilitychange", resize);
  resize();
  window.addEventListener("scroll", resize, { passive: true });
  return {
    update(index: number, play: boolean) {
      send({ type: "mode", index, play });
    },
    rotate(direction: number) {
      send({ type: "rotate", x: direction * 0.5, y: 0 });
    },
    dispose() {
      window.removeEventListener("scroll", resize);
      if (worker) worker.terminate();
      else send({ type: "dispose" });
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("lostpointercapture", end);
      document.removeEventListener("visibilitychange", resize);
    },
  };
}
