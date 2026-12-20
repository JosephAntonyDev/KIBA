import { useRef, useState, useEffect } from "react";
import { RotateCw, Gift } from "lucide-react";
import { draw, eligible, type RandomSource } from "./application";
import type { Editor } from "../events/model";
import { complete } from "../shared/ui";
import { Results } from "../shared/Results";
import { sound } from "../shared/audio";
import { Disc } from "./Disc";
export function Wheel({
  event,
  save,
  random,
  audible,
}: Editor & { random: RandomSource; audible: boolean }) {
  const [snapshot, hold] = useState<typeof event | null>(null);
  const disk = useRef<SVGSVGElement>(null);
  const e = snapshot ?? event;
  const pool = eligible(e);
  const finished = complete(e);
  const enabled = useRef(audible);
  enabled.current = audible;
  const results = useRef<HTMLDivElement>(null);
  const timeout = useRef<number>(0);
  useEffect(
    () => () => {
      clearTimeout(timeout.current);
      sound("mute");
    },
    [],
  );
  function spin() {
    if (snapshot || finished || !disk.current) return;
    const result = draw(e, random);
    if (!save(result.event)) return;
    hold(e);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduced ? 0 : 3600;
    if (audible) sound(reduced ? "win" : "spin");
    const degrees = 1800 - ((result.index + 0.5) * 360) / pool.length;
    disk.current.animate(
      [
        { transform: "rotate(0deg)" },
        { transform: "rotate(" + degrees + "deg)" },
      ],
      { duration, easing: "cubic-bezier(.15,.65,.12,1)", fill: "forwards" },
    );
    timeout.current = window.setTimeout(
      () => {
        hold(null);
        if (enabled.current && !reduced) sound("win");
        requestAnimationFrame(() =>
          results.current?.querySelector(".reveal")?.scrollIntoView({
            block: "nearest",
            behavior: reduced ? "instant" : "smooth",
          }),
        );
      },
      duration + (reduced ? 0 : 550),
    );
  }
  return (
    <div className={"lottery " + (finished ? "finished" : "")}>
      {!finished && (
        <section className="stage" aria-busy={!!snapshot}>
          <div className="target">
            <b>
              <Gift /> Giro {e.awards.length + 1} de {e.prizes.length}
            </b>
            <h3>{e.prizes[e.awards.length] || "Selección de ganador"}</h3>
          </div>
          <Disc pool={pool} disk={disk} />
          <button className="primary" disabled={!!snapshot} onClick={spin}>
            <RotateCw />
            {snapshot
              ? "Eligiendo ganador…"
              : e.awards.length
                ? "Siguiente giro"
                : "Girar ruleta"}
          </button>
          <details>
            <summary>
              {pool.length}{" "}
              {pool.length === 1
                ? "participante disponible"
                : "participantes disponibles"}
            </summary>
            <ol>
              {pool.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ol>
          </details>
        </section>
      )}
      <div ref={results}>
        <Results event={e} />
      </div>
    </div>
  );
}
