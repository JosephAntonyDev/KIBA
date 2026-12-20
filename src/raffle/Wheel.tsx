import { useRef, useState } from "react";
import { draw, eligible, type RandomSource } from "./application";
import type { Editor } from "../events/model";
import { complete } from "../shared/ui";
const colors = ["#b83a11", "#6241b0", "#116862", "#983356", "#344e95"];
export function Wheel({
  event,
  save,
  random,
}: { random: RandomSource } & Editor) {
  const [snapshot, hold] = useState<typeof event | null>(null);
  const disk = useRef<HTMLDivElement>(null);
  const e = snapshot ?? event;
  const pool = eligible(e);
  const step = 360 / pool.length;
  const finished = complete(e);
  function spin() {
    if (snapshot || finished || !disk.current) return;
    const result = draw(e, random);
    if (!save(result.event)) return;
    hold(e);
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : 3400;
    disk.current
      .animate(
        [
          { transform: "rotate(0deg)" },
          {
            transform:
              "rotate(" + (1800 - (result.index + 0.5) * step) + "deg)",
          },
        ],
        { duration, easing: "cubic-bezier(.15,.65,.12,1)", fill: "forwards" },
      )
      .finished.then(() => setTimeout(() => hold(null), duration ? 650 : 0));
  }
  return (
    <div className="panel wheel">
      <div aria-live="polite">
        {snapshot
          ? "Girando…"
          : e.awards.length
            ? "¡Ganó " + e.awards.at(-1)?.name + "! · " + e.awards.at(-1)?.prize
            : "Ruleta de premios"}
      </div>
      {!finished && (
        <>
          <div className="rim">
            <div
              key={pool.length}
              ref={disk}
              className="disk"
              style={{
                background:
                  "conic-gradient(" +
                  pool
                    .map(
                      (_, i) =>
                        colors[
                          i === pool.length - 1 && i % 5 === 0 ? 2 : i % 5
                        ] +
                        " " +
                        i * step +
                        "deg " +
                        (i + 1) * step +
                        "deg",
                    )
                    .join(",") +
                  ")",
              }}
            >
              {pool.map((name, i) => (
                <b
                  key={name}
                  style={{
                    transform: "rotate(" + ((i + 0.5) * step - 90) + "deg)",
                  }}
                >
                  {pool.length > 24 ? i + 1 : name}
                </b>
              ))}
            </div>
          </div>
          <div>
            Premio {e.awards.length + 1} de {e.prizes.length} ·{" "}
            {e.prizes[e.awards.length]}
          </div>
          <button className="primary" disabled={!!snapshot} onClick={spin}>
            Girar ruleta
          </button>
          <details>
            <summary>{pool.length} participantes disponibles</summary>
            <ol>
              {pool.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ol>
          </details>
        </>
      )}
      {finished && <b>Sorteo completado</b>}
      <ol>
        {e.prizes.map((p, i) => (
          <li key={i}>
            {p} · {e.awards[i]?.name ?? "Por sortear"}
          </li>
        ))}
      </ol>
    </div>
  );
}
