import { useEffect, useRef } from "react";
import { crest, randomFrom } from "../../brand/crest";
import { calm } from "../../brand/ticker";
import { drop, knock } from "../../shared/audio";
import { eliminationTimes } from "../motion";
import type { StageProps } from "./stage";

/** Tablillas colgadas. Van cayendo hasta que queda una. */
export function EliminationStage({ pool, outcome, audible, done }: StageProps) {
  const board = useRef<HTMLUListElement>(null);
  const end = useRef(done);
  end.current = done;
  const sound = useRef(audible);
  sound.current = audible;
  useEffect(() => {
    if (!outcome) return;
    if (calm()) return end.current();
    const random = randomFrom(outcome.key);
    const plates = [...board.current!.children] as HTMLElement[];
    const names = outcome.pool.map((e) => e.name);
    const at = (name: string) => plates[names.indexOf(name)]?.firstElementChild;
    const falling = names
      .filter((name) => name !== outcome.winner)
      .map((name) => [random(), name] as const)
      .sort(([a], [b]) => a - b)
      .map(([, name]) => name);
    const times = eliminationTimes(falling.length);
    const running: Animation[] = [];
    const timers: number[] = [];
    falling.forEach((name, i) => {
      const plate = at(name);
      if (!plate) return;
      const side = random() < 0.5 ? -1 : 1;
      running.push(
        plate.animate(
          [
            {
              transform: "none",
              opacity: 1,
              easing: "cubic-bezier(.5,0,.9,.6)",
            },
            {
              transform: "rotate(" + side * 16 + "deg)",
              opacity: 1,
              offset: 0.28,
              easing: "cubic-bezier(.5,0,.9,.6)",
            },
            {
              transform:
                "translateY(110px) rotate(" +
                side * (38 + random() * 30) +
                "deg)",
              opacity: 0,
            },
          ],
          { duration: 520, delay: times[i], fill: "both" },
        ),
      );
      timers.push(
        window.setTimeout(() => sound.current && drop(), times[i] + 60),
      );
      // Antes de las tres últimas caídas tiemblan todas las que siguen en juego.
      if (i >= falling.length - 3 && i > 0) {
        const left = [...falling.slice(i), outcome.winner];
        const start = times[i - 1] + 420;
        for (const other of left) {
          const shaken = at(other);
          if (!shaken) continue;
          running.push(
            shaken.animate(
              [-2.4, 2.4, -2, 2, -2.4, 2.4, 0].map((deg) => ({
                transform: "rotate(" + deg + "deg)",
              })),
              { duration: Math.max(200, times[i] - start), delay: start },
            ),
          );
        }
        timers.push(window.setTimeout(() => sound.current && knock(), start));
      }
    });
    const last = times.at(-1) ?? 400;
    const winner = at(outcome.winner);
    if (winner)
      running.push(
        winner.animate([{ transform: "none" }, { transform: "scale(1.16)" }], {
          duration: 420,
          delay: last + 500,
          fill: "both",
          easing: "cubic-bezier(.23,1,.32,1)",
        }),
      );
    timers.push(window.setTimeout(() => end.current(), last + 1700));
    return () => {
      running.forEach((a) => a.cancel());
      timers.forEach(clearTimeout);
    };
  }, [outcome]);
  return (
    <ul
      className={
        "tags" + (pool.length > 20 ? " many" : pool.length > 12 ? "" : " few")
      }
      ref={board}
      aria-label="Participantes que siguen en juego"
    >
      {pool.map(({ name, weight }) => {
        const { dye } = crest(name);
        return (
          <li key={name}>
            <span style={{ background: dye.cloth, color: dye.mark }}>
              {name}
              {weight > 1 && <small>{weight} boletos</small>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
