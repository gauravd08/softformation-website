// Dedicated worker. Keep the high-density line drawing off the UI thread.
let canvas,
  ctx,
  run = false,
  target = 0,
  interval = 31;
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
function draw(now) {
  if (!ctx) return;
  if (!visible) return;
  if (run && now - last < interval) {
    frame = requestAnimationFrame(draw);
    return;
  }
  if (run) {
    time += Math.min(60, now - last) * 0.00054;
    shape += (target - shape) * 0.075;
    x += (dx - x) * 0.09;
    y += (dy - y) * 0.09;
  } else shape = target;
  last = now;
  const started = performance.now();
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
  interval = Math.min(110, Math.max(31, (performance.now() - started) * 1.55));
  if (run) frame = requestAnimationFrame(draw);
}
function refresh() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(draw);
}

self.onmessage = ({ data }) => {
  if (data.canvas) {
    canvas = data.canvas;
    ctx = canvas.getContext("2d");
  }
  if (data.pointer) {
    [dx, dy] = data.pointer;
    return;
  }
  if (data.size && data.size !== canvas.width) {
    canvas.width = canvas.height = data.size;
  }
  visible = data.visible;
  run = data.run;
  target = data.target;
  refresh();
};
