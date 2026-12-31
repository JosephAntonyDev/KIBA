import { useState } from "react";
import { date } from "../shared/dates";

type Point = { at: number; position: number };
/** Lugar del clan a lo largo de la temporada. El primero va arriba. */
export function Positions({ points }: { points: Point[] }) {
  const [active, set] = useState<number>();
  if (points.length < 2) return null;
  const start = points[0].at,
    end = Math.max(points.at(-1)!.at, start + 1);
  const worst = Math.max(...points.map((p) => p.position), 2);
  const x = (at: number) => ((at - start) / (end - start)) * 100;
  const y = (position: number) => ((position - 1) / (worst - 1)) * 100;
  const path = points
    .map((p, i) =>
      i ? "H" + x(p.at) + "V" + y(p.position) : "M0 " + y(p.position),
    )
    .join("");
  const last = points.at(-1)!;
  const shown = points[active ?? points.length - 1];
  return (
    <figure className="positions">
      <div
        className="plot"
        onPointerLeave={() => set(undefined)}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          const at =
            start + ((e.clientX - box.left) / box.width) * (end - start);
          // El lugar vigente en ese momento es el del último cambio.
          set(Math.max(0, points.filter((p) => p.at <= at).length - 1));
        }}
      >
        <span className="tick" style={{ top: "0%" }}>
          1.º
        </span>
        <span className="tick" style={{ top: "100%" }}>
          {worst}.º
        </span>
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path className="grid" d="M0 0H100M0 100H100" />
          <path className="trail" d={path} />
          {active !== undefined && (
            <path className="cursor" d={"M" + x(shown.at) + " 0V100"} />
          )}
        </svg>
        <span
          className="dot"
          style={{ left: x(shown.at) + "%", top: y(shown.position) + "%" }}
        />
      </div>
      <figcaption>
        {active === undefined
          ? "Hoy va en " + last.position + ".º lugar."
          : date(shown.at) + ": " + shown.position + ".º lugar."}
      </figcaption>
      <details>
        <summary>Ver los cambios en tabla</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">Fecha</th>
              <th scope="col">Lugar</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.at}>
                <td>{date(p.at)}</td>
                <td>{p.position}.º</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
