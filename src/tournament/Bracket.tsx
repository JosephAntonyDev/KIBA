import { useState, type ReactNode } from "react";
import type { Game } from "./domain";
import "./bracket.css";
type Round = { games: Game[]; label: string };
type Props = {
  players: string[];
  rounds: Round[];
  match: (game: Game) => ReactNode;
};
function columns({ players, rounds, match }: Props) {
  const size = 2 ** Math.ceil(Math.log2(players.length));
  const byes = size - players.length;
  const titles = [
    "Final",
    "Semifinales",
    "Cuartos de final",
    "Octavos de final",
    "Ronda de 32",
    "Ronda de 64",
  ];
  let pool = players.map((n) => n as string | undefined);
  return Array.from({ length: Math.log2(size) }, (_, i) => {
    const count = size / 2 ** (i + 1);
    const round = rounds[i];
    const next: (string | undefined)[] = [];
    const nodes = Array.from({ length: count }, (_, j) => {
      const skip = i === 0 ? byes : 0;
      if (j < skip) {
        next.push(pool[j]);
        return (
          <div className="match waiting">
            {pool[j]}
            <small>Pase directo</small>
          </div>
        );
      }
      const game = round?.games[j - skip];
      next.push(game?.winner);
      if (game) return match(game);
      const first = j * 2 - skip;
      return (
        <div className="match waiting">
          <span>{pool[first] || "Por definir"}</span>
          <span>{pool[first + 1] || "Por definir"}</span>
        </div>
      );
    });
    pool = next;
    return { nodes, label: titles[Math.log2(count)] };
  });
}
export function Bracket(props: Props) {
  const [selected, select] = useState<number>();
  if (!props.rounds.length) return null;
  const stages = columns(props);
  const current = props.rounds.length - 1;
  const bronze = props.rounds[current].games.find((g) => g.id === "bronze");
  return (
    <>
      <div className="stagePicker">
        {stages.map(({ label }, i) => (
          <button
            key={label}
            aria-pressed={(selected ?? current) === i}
            onClick={() => select(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        className="tree"
        style={{ "--count": stages.length } as React.CSSProperties}
      >
        {stages.map(({ nodes, label }, i) => (
          <section
            key={label}
            className={(selected ?? current) === i ? "active" : ""}
          >
            <h3>{label}</h3>
            {nodes.map((node, j) => (
              <div key={j} className="slot">
                {node}
              </div>
            ))}
          </section>
        ))}
      </div>
      {bronze && <div className="bronze">{props.match(bronze)}</div>}
    </>
  );
}
