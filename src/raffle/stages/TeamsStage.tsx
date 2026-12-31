import { useLayoutEffect, useRef } from "react";
import { crest } from "../../brand/crest";
import { calm } from "../../brand/ticker";
import { drop } from "../../shared/audio";
import type { StageProps } from "./stage";

/** Reparte las tablillas una por una, de izquierda a derecha, a cada equipo. */
export function TeamsStage({
  pool,
  prizes,
  outcome,
  audible,
  done,
}: StageProps) {
  const table = useRef<HTMLDivElement>(null);
  const end = useRef(done);
  end.current = done;
  const sound = useRef(audible);
  sound.current = audible;
  useLayoutEffect(() => {
    if (!outcome) return;
    if (calm()) return end.current();
    const box = table.current!.getBoundingClientRect();
    const running: Animation[] = [];
    const timers: number[] = [];
    const columns = [...table.current!.querySelectorAll("ul")];
    const rounds = Math.max(...columns.map((c) => c.children.length));
    const total = columns.reduce((n, c) => n + c.children.length, 0);
    const gap = Math.min(420, Math.max(120, 6500 / total));
    let at = 350;
    for (let round = 0; round < rounds; round++)
      for (const column of columns) {
        const plate = column.children[round] as HTMLElement | undefined;
        if (!plate) continue;
        const rect = plate.getBoundingClientRect();
        const x = box.left + box.width / 2 - rect.left - rect.width / 2;
        const y = box.bottom - rect.top;
        running.push(
          plate.animate(
            [
              {
                transform:
                  "translate(" + x + "px," + y + "px) rotate(-9deg) scale(1.1)",
                opacity: 0,
              },
              { opacity: 1, offset: 0.2 },
              { transform: "none", opacity: 1 },
            ],
            {
              duration: 520,
              delay: at,
              fill: "backwards",
              easing: "cubic-bezier(.23,1,.32,1)",
            },
          ),
        );
        timers.push(window.setTimeout(() => sound.current && drop(), at + 230));
        at += gap;
      }
    timers.push(window.setTimeout(() => end.current(), at + 900));
    return () => {
      running.forEach((a) => a.cancel());
      timers.forEach(clearTimeout);
    };
  }, [outcome]);
  const names = [...new Set(prizes)];
  return (
    <div className="deal" ref={table}>
      <div className="teams">
        {names.map((team) => (
          <TeamColumn
            key={team}
            name={team}
            members={
              outcome?.teams?.find((t) => t.name === team)?.members ?? []
            }
          />
        ))}
      </div>
      {!outcome && (
        <ul className="tags many" aria-label="Participantes por repartir">
          {pool.map(({ name }) => {
            const { dye } = crest(name);
            return (
              <li key={name}>
                <span style={{ background: dye.cloth, color: dye.mark }}>
                  {name}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
export function TeamColumn({
  name,
  members,
  level,
}: {
  name: string;
  members: string[];
  level?: number;
}) {
  const { dye } = crest(name);
  return (
    <section
      className="team"
      style={
        { "--cloth": dye.cloth, "--mark": dye.mark } as React.CSSProperties
      }
    >
      <h3>{name}</h3>
      <ul>
        {members.map((member) => (
          <li key={member}>{member}</li>
        ))}
      </ul>
      {level !== undefined && level > 0 && <small>Nivel total {level}</small>}
    </section>
  );
}
