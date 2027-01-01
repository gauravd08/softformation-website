"use client";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import Print from "./print";
type Entry = { key: string; title: string; summary: string };
export function List({ items }: { items: Entry[] }) {
  const [focus, select] = useState(0);
  const project = items[0].key.startsWith("work/");
  return (
    <div className={project ? "exhibits" : "directory"}>
      {!project && (
        <aside aria-hidden="true">
          <Print key={focus} slug={items[focus].key} />
          <small>
            {String(focus + 1).padStart(2, "0")}　 /　{items[focus].title}
          </small>
        </aside>
      )}
      <div className="rows">
        {items.map(({ key, title, summary }, i) => {
          const [stage, ...body] = summary.split(" · ");
          return (
            <Link
              key={key}
              href={"/" + key}
              prefetch={false}
              onPointerEnter={() => select(i)}
              onFocus={() => select(i)}
              data-active={!project && i === focus}
            >
              {project ? (
                <Print slug={key} />
              ) : (
                <span className="tag">{String(i + 1).padStart(2, "0")}</span>
              )}
              <div>
                {project && <small>{stage}</small>}
                <h3>{title}</h3>
                <p>{project ? body.join(" · ") : summary}</p>
              </div>
              <ArrowUpRight aria-hidden="true" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
