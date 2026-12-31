import { useSyncExternalStore, useState, useRef, type ReactNode } from "react";
import { Trophy, X, ZoomIn, ZoomOut } from "lucide-react";
import type { Game } from "./domain";
import "./bracket.css";
type Props = {
  heroes?: boolean;
  readOnly?: boolean;
  players: string[];
  rounds: { label: string; games: Game[] }[];
  match: (g: Game) => ReactNode;
};
const narrow = window.matchMedia("(max-width:760px)");
function subscribe(callback: () => void) {
  narrow.addEventListener("change", callback);
  return () => narrow.removeEventListener("change", callback);
}
const labels = ["Final", "Semis", "Cuartos", "Octavos", "Ronda 32", "Ronda 64"];
function stages({ players, rounds }: Props) {
  const size = 2 ** Math.ceil(Math.log2(players.length));
  const byes = size - players.length;
  let pool: string[] = players;
  return Array.from({ length: Math.log2(size) }, (_, i) => {
    const count = size / 2 ** (i + 1);
    const skip = i ? 0 : byes;
    const slots = Array.from({ length: count }, (_, j) => {
      const game = j < skip ? undefined : rounds[i]?.games[j - skip];
      const a = j < skip ? pool[j] : pool[2 * j - skip];
      const b = j < skip ? "Pase" : pool[2 * j - skip + 1];
      return { game, names: [a, b], winner: j < skip ? a : game?.winner };
    });
    pool = slots.map((s) => s.winner ?? "");
    return { slots, label: labels[Math.log2(count)] };
  });
}
export function Bracket(props: Props) {
  const vertical = useSyncExternalStore(subscribe, () => narrow.matches);
  const [list, toggle] = useState(false);
  const [zoom, scale] = useState(false);
  const [chosen, pick] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  if (!props.rounds.length) return null;
  const tree = stages(props);
  const mid = tree.length - 1,
    cols = mid * 2 + 1;
  const games = props.rounds.flatMap((r) => r.games);
  const current = props.rounds.at(-1)!;
  const active = games.find((g) => g.id === chosen);
  const bronze = games.find((g) => g.id === "bronze");
  const branches = Math.max(1, tree[0].slots.length / 2);
  const height = vertical
    ? Math.max(240, cols * 118)
    : Math.max(310, branches * 130);
  const minWidth = vertical
    ? zoom
      ? Math.max(520, branches * 240)
      : branches * 84
    : zoom
      ? Math.max(1620, cols * 230)
      : cols * 105;
  return (
    <section className="cup">
      <div className="cupTabs">
        <button aria-pressed={!list} onClick={() => toggle(false)}>
          Llaves
        </button>
        <button aria-pressed={list} onClick={() => toggle(true)}>
          Partidos
        </button>
        {!list && cols > 1 && (
          <button
            aria-label={zoom ? "Reducir" : "Ampliar"}
            onClick={() => scale(!zoom)}
          >
            {zoom ? <ZoomOut /> : <ZoomIn />}
          </button>
        )}
      </div>
      <div className="spread phase">
        <strong>{current.label}</strong>
        <small>
          {current.games.filter((g) => g.winner).length} de{" "}
          {current.games.length} duelos
        </small>
      </div>
      <progress
        aria-label="Avance de la ronda"
        value={current.games.filter((g) => g.winner).length}
        max={current.games.length}
      />
      {list ? (
        <div>
          {props.rounds.map((r) => (
            <section key={r.label}>
              <h3>{r.label}</h3>
              <div className="duels">{r.games.map(props.match)}</div>
            </section>
          ))}
        </div>
      ) : (
        <>
          <div className={"pan " + (vertical ? "vertical" : "")}>
            <div className="map" style={{ height, minWidth }}>
              {tree.map(({ slots, label }, i) =>
                slots.map(({ game, names, winner }, j) => {
                  const final = i === mid;
                  const right = !final && j >= slots.length / 2;
                  const col = right ? cols - 1 - i : i;
                  const x = ((col + 0.5) * 100) / cols;
                  const y = final
                    ? 50
                    : (((j % (slots.length / 2)) + 0.5) * 200) / slots.length;
                  const nx = x + ((right ? -1 : 1) * 100) / cols;
                  const ny =
                    slots.length === 2
                      ? 50
                      : y + ((j % 2 ? -1 : 1) * 100) / slots.length;
                  return (
                    <div key={i + "-" + j}>
                      {!final && (
                        <svg
                          className="wire"
                          viewBox="0 0 100 100"
                          preserveAspectRatio="none"
                        >
                          <path
                            transform={
                              vertical ? "matrix(0 1 1 0 0 0)" : undefined
                            }
                            d={
                              "M" +
                              x +
                              " " +
                              y +
                              " H" +
                              (nx + x) / 2 +
                              " V" +
                              ny +
                              " H" +
                              nx
                            }
                            fill="none"
                            stroke={winner ? "#ff6428" : "#4a5890"}
                            strokeWidth="1.6"
                            vectorEffect="non-scaling-stroke"
                          />
                        </svg>
                      )}
                      <button
                        className={"tie " + (final ? "final" : "")}
                        style={{
                          left: (vertical ? y : x) + "%",
                          top: (vertical ? x : y) + "%",
                          width:
                            (vertical
                              ? Math.min(65, 88 / Math.max(1, slots.length / 2))
                              : cols === 1
                                ? 60
                                : 85 / cols) + "%",
                        }}
                        disabled={!game}
                        onClick={() => {
                          pick(game!.id);
                          dialog.current?.showModal();
                        }}
                      >
                        {(final || j % (slots.length / 2) === 0) && (
                          <b>
                            {final && <Trophy />}
                            {label}
                          </b>
                        )}
                        {names.map((n, k) => (
                          <span
                            key={k}
                            className={winner && n === winner ? "advanced" : ""}
                          >
                            {n || "Por definir"}
                          </span>
                        ))}
                      </button>
                    </div>
                  );
                }),
              )}
            </div>
          </div>
          {bronze && props.match(bronze)}
        </>
      )}
      <dialog className="duelDialog" ref={dialog}>
        <div className="spread">
          <h3>{props.rounds.find((r) => r.games.includes(active!))?.label}</h3>
          <button aria-label="Cerrar" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        <p>
          {active?.winner
            ? "Ganó " + active.winner
            : props.heroes
              ? "Héroes del duelo"
              : props.readOnly
                ? "Pendiente de resultado"
                : "Selecciona al ganador"}
        </p>
        <div
          onClick={(e) => {
            if ((e.target as Element).closest(".match > button"))
              dialog.current?.close();
          }}
        >
          {active && props.match(active)}
        </div>
      </dialog>
    </section>
  );
}
