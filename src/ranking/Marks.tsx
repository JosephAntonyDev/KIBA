import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { teethPath } from "../brand/pattern";
import "./marks.css";

/** Movimiento respecto a hace siete días. */
export function Movement({
  position,
  previous,
}: {
  position: number;
  previous: number | null;
}) {
  if (previous === null) return <span className="movement new">Nuevo</span>;
  const change = previous - position;
  const text = change
    ? (change > 0 ? "Subió " : "Bajó ") +
      Math.abs(change) +
      (Math.abs(change) === 1 ? " lugar" : " lugares") +
      " en siete días"
    : "Sin cambios en siete días";
  const Icon = change > 0 ? ArrowUp : change < 0 ? ArrowDown : Minus;
  return (
    <span
      className={"movement " + (change > 0 ? "up" : change < 0 ? "down" : "")}
      title={text}
    >
      <Icon aria-hidden="true" />
      {change !== 0 && <span aria-hidden="true">{Math.abs(change)}</span>}
      <span className="visuallyHidden">{text}</span>
    </span>
  );
}
/** Un colmillo por semana seguida con un torneo terminado, hasta cinco. */
export function Streak({ weeks }: { weeks: number }) {
  return (
    <span className="streak">
      {weeks > 0 && (
        <svg
          viewBox={"0 0 " + Math.min(weeks, 5) * 28 + " 20"}
          style={{ width: Math.min(weeks, 5) * 11 }}
          aria-hidden="true"
        >
          {Array.from({ length: Math.min(weeks, 5) }, (_, i) => (
            <path
              key={i}
              d={teethPath}
              transform={"translate(" + i * 28 + " 0)"}
              fill="currentColor"
            />
          ))}
        </svg>
      )}
      {weeks
        ? weeks + (weeks === 1 ? " semana" : " semanas") + " de racha"
        : "Sin racha"}
    </span>
  );
}
