"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
export function Menu({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <details
      key={path}
      className="lg:hidden"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.currentTarget.open = false;
          e.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary>Menu</summary>
      <nav
        onClick={(e) => {
          if ((e.target as Element).closest("a"))
            e.currentTarget.closest("details")?.removeAttribute("open");
        }}
      >
        {children}
      </nav>
    </details>
  );
}
export function Filter({ children }: { children: React.ReactNode }) {
  const [category, set] = useState("All");
  return (
    <div data-filter={category}>
      <div className="flex gap-3 flex-wrap mb-7">
        {["All", "Tracking", "Automation", "Content"].map((c) => (
          <button
            className="filter"
            key={c}
            aria-pressed={category === c}
            onClick={() => set(c)}
          >
            {c}
          </button>
        ))}
      </div>
      {children}
    </div>
  );
}
