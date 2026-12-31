import { useRef, useState } from "react";
import { Search, ChevronsUpDown, Check, X } from "lucide-react";
import "./picker.css";
import { games, gameFor, searchGames, type Game } from "./library";
export function SearchBox({
  query,
  change,
}: {
  query: string;
  change: (q: string) => void;
}) {
  return (
    <label className="gameSearch">
      <Search />
      <input
        type="search"
        aria-label="Buscar juego"
        placeholder="Buscar juego o género"
        value={query}
        onChange={(e) => change(e.target.value)}
      />
    </label>
  );
}
export function GamePicker({
  initial,
  onChange,
  locked,
}: {
  initial?: string;
  onChange?: (id: string) => void;
  locked?: boolean;
}) {
  const [game, setGame] = useState<Game>(gameFor(initial ?? "") ?? games[0]);
  const [query, change] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const list = searchGames(query);
  return (
    <div className="picker">
      Juego
      <input type="hidden" name="game" value={game.name} />
      <button
        type="button"
        disabled={locked}
        aria-haspopup="dialog"
        onClick={() => {
          change("");
          dialog.current?.showModal();
          dialog.current?.querySelector(".choices")?.scrollTo(0, 0);
        }}
      >
        <img src={game.image} alt="" />
        {game.name}
        <ChevronsUpDown />
      </button>
      <dialog
        ref={dialog}
        aria-label="Elegir juego"
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
            e.preventDefault();
            if (list.length) {
              setGame(list[0]);
              onChange?.(list[0].id);
              dialog.current?.close();
            }
          }
        }}
      >
        <div className="spread">
          <h3>Elegir juego</h3>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <SearchBox query={query} change={change} />
        <div className="choices">
          {list.map((g) => (
            <button
              type="button"
              key={g.id}
              aria-pressed={game.id === g.id}
              onClick={() => {
                setGame(g);
                onChange?.(g.id);
                dialog.current?.close();
              }}
            >
              <img src={g.image} alt="" />
              {g.name}
              {game.id === g.id && <Check />}
            </button>
          ))}
          {!list.length && <p>Sin coincidencias. Prueba otro nombre.</p>}
        </div>
      </dialog>
    </div>
  );
}
