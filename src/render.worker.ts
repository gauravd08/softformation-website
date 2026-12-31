import { renderModel } from "./model";
import type { Command } from "./sculpture";
let handle: ReturnType<typeof renderModel>;
self.onmessage = ({
  data,
}: {
  data: { canvas: OffscreenCanvas } | Command;
}) => {
  if ("canvas" in data) {
    data.canvas.addEventListener("webglcontextlost", () =>
      self.postMessage("lost"),
    );
    handle = renderModel(data.canvas, () => self.postMessage("ready"));
  } else handle(data);
};
