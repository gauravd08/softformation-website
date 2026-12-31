import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { pages } from "./content";
export function List({ paths }: { paths: string[] }) {
  return (
    <div className="rows">
      {paths.map((key, i) => (
        <Link href={"/" + key} key={key}>
          <span className="tag">{String(i + 1).padStart(2, "0")}</span>
          <div>
            <h3>{pages[key].title}</h3>
            <p>{pages[key].summary}</p>
          </div>
          <ArrowUpRight />
        </Link>
      ))}
    </div>
  );
}
