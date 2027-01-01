// A different contour study for each route, generated once during static rendering.
export default function Print({ slug }: { slug: string }) {
  const code = Array.from(slug).reduce((s, c) => s + c.charCodeAt(0), 0);
  return (
    <svg className="print" viewBox="0 0 360 160" aria-hidden="true">
      {Array.from({ length: 35 }, (_, i) => {
        const d = Array.from({ length: 121 }, (_, j) => {
          const u = j / 120,
            t = u * Math.PI * (2 + (code % 4)) + i * 0.061;
          const y =
            80 +
            (i - 17) * 1.55 +
            Math.sin(t) * Math.sin(u * Math.PI) * 43 +
            Math.cos(t * 2 + i * 0.12) * 8;
          return (j ? "L" : "M") + j * 3 + " " + y.toFixed(1);
        }).join(" ");
        return <path d={d} key={i} />;
      })}
    </svg>
  );
}
