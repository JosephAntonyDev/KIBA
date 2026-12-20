import { Action } from "../shared/Action";
import { useRef, useState, useEffect, useLayoutEffect } from "react";
import { RotateCw, Gift } from "lucide-react";
import { eligible } from "./application";
import type { Editor } from "../events/model";
import { complete } from "../shared/ui";
import { Results } from "../shared/Results";
import { sound } from "../shared/audio";
import { Preview } from "../events/Participants";
import { Disc } from "./Disc";
export function Wheel({
  event,
  save,
  audible,
  example,
  participants = "#participantes/" + event.id,
}: Pick<Editor, "event"> & {
  save?: Editor["save"];
  audible: boolean;
  participants?: string;
  example?: boolean;
}) {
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
  const previous = useRef(event);
  useLayoutEffect(() => {
    const old = previous.current;
    previous.current = event;
    if (save || old === event) return;
    clearTimeout(timeout.current);
    disk.current?.getAnimations().forEach((a) => a.cancel());
    const pool = eligible(old);
    const index = pool.indexOf(event.awards.at(-1)?.name ?? "");
    if (
      event.awards.length !== old.awards.length + 1 ||
      index < 0 ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      hold(null);
      return;
    }
    hold(old);
    const frame = requestAnimationFrame(() => animate(index, pool.length));
    return () => cancelAnimationFrame(frame);
  }, [event, !!save]);
  async function spin() {
    if (!save || snapshot || finished || !disk.current) return;
    if (audible) sound("prepare");
    hold(e);
    const result = await save({ kind: "draw" });
    if (!result || !disk.current) {
      hold(null);
      return;
    }
    const index = pool.indexOf(result.awards[e.awards.length].name);
    animate(index, pool.length);
  }
  function animate(index: number, count: number) {
    if (!disk.current) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduced ? 0 : save ? 3600 : 2000;
    if (audible) sound(reduced ? "win" : "spin");
    const degrees = 1800 - ((index + 0.5) * 360) / count;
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
        if (save)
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
      {!finished && <Preview event={e} href={participants} />}
      {!finished && (
        <section className="stage" aria-busy={!!snapshot}>
          <div className="target">
            <b>
              <Gift /> Giro {e.awards.length + 1} de {e.prizes.length}
            </b>
            <h3>{e.prizes[e.awards.length] || "Selección de ganador"}</h3>
          </div>
          <Disc pool={pool} disk={disk} />
          {save ? (
            <Action disabled={!!snapshot} onClick={spin}>
              <RotateCw />
              {snapshot
                ? "Eligiendo ganador…"
                : e.awards.length
                  ? "Siguiente giro"
                  : "Girar ruleta"}
            </Action>
          ) : (
            <p role="status">
              {snapshot
                ? "Eligiendo ganador…"
                : example
                  ? "Ejemplo de un sorteo con tres premios"
                  : "Esperando el giro del organizador"}
            </p>
          )}
          <a className="poolLink" href={participants}>
            {pool.length} en la ruleta · Ver todos los participantes
          </a>
        </section>
      )}
      <div ref={results}>
        <Results event={e} />
      </div>
    </div>
  );
}
