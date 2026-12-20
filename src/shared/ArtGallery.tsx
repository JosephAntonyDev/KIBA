import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Collections } from "./artwork";
import { coverUrl } from "../events/manage";
import "./gallery.css";
type Props = {
  label: string;
  kind: "portrait" | "logo" | "cover";
  groups: Collections;
  value: string;
  pick: (key: string) => void;
};

export function ArtGallery({ label, kind, groups, value, pick }: Props) {
  const size = kind === "cover" ? 4 : 8;
  const categories = Object.keys(groups);
  const [category, change] = useState(
    () =>
      categories.find((c) => Object.hasOwn(groups[c], value)) ?? categories[0],
  );
  const items = Object.entries(groups[category]);
  const [page, go] = useState(() =>
    Math.floor(
      Math.max(
        0,
        items.findIndex(([key]) => key === value),
      ) / size,
    ),
  );
  const pages = Math.ceil(items.length / size);
  return (
    <div className={"artGallery " + kind}>
      <select
        aria-label={"Categoría · " + label}
        value={category}
        onChange={(ev) => {
          change(ev.target.value);
          go(0);
        }}
      >
        {categories.map((c) => (
          <option key={c} value={c}>
            {c} ({Object.keys(groups[c]).length})
          </option>
        ))}
      </select>
      <div className="artGrid">
        {items.slice(page * size, (page + 1) * size).map(([key, title]) => (
          <button
            key={key}
            type="button"
            title={title}
            aria-pressed={key === value}
            onClick={() => pick(key)}
          >
            <img
              src={coverUrl(key)}
              alt={title}
              loading="lazy"
              decoding="async"
            />
          </button>
        ))}
      </div>
      {pages > 1 && (
        <div className="artPages">
          <button
            type="button"
            aria-label="Página anterior"
            disabled={!page}
            onClick={() => go(page - 1)}
          >
            <ChevronLeft />
          </button>
          <small aria-live="polite">
            {page + 1} de {pages}
          </small>
          <button
            type="button"
            aria-label="Página siguiente"
            disabled={page + 1 === pages}
            onClick={() => go(page + 1)}
          >
            <ChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}
