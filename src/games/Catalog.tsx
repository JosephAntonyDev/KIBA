import { EmptyState } from "../shared/EmptyState";
import { useRef, useState } from "react";
import { Star, Search, ChevronsUpDown, Check, X, Plus } from "lucide-react";
import { games, gameFor, searchGames, type Game } from "./library";
import type { Account } from "../community/account";
function SearchBox({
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
export function Catalog({ user, update }: Account) {
  const [query, change] = useState("");
  const [favorites, filter] = useState(location.hash === "#juegos/favoritos");
  const list = searchGames(query).filter(
    (g) => !favorites || user.favorites.includes(g.id),
  );
  return (
    <>
      <div className="catalogHead">
        <h2>Juegos</h2>
        <SearchBox query={query} change={change} />
        <button aria-pressed={favorites} onClick={() => filter(!favorites)}>
          <Star />
          Favoritos
        </button>
      </div>
      <div className="library">
        {list.map((g) => {
          const marked = user.favorites.includes(g.id);
          return (
            <article key={g.id}>
              <a href={"#crear/" + g.id}>
                <img src={g.image} loading="lazy" decoding="async" alt="" />
                <div>
                  <small>{g.genre}</small>
                  <h3>{g.name}</h3>
                </div>
                <span>
                  <Plus />
                  Crear evento
                </span>
              </a>
              <button
                aria-label={"Favorito · " + g.name}
                aria-pressed={marked}
                onClick={() =>
                  update({
                    ...user,
                    favorites: marked
                      ? user.favorites.filter((id) => id !== g.id)
                      : [...user.favorites, g.id],
                  })
                }
              >
                <Star fill={marked ? "currentColor" : "none"} />
              </button>
            </article>
          );
        })}
      </div>
      {!list.length && (
        <EmptyState
          icon={query ? Search : Star}
          title={
            query
              ? "No encontramos ese juego"
              : "Aún no tienes juegos favoritos"
          }
          description={
            query
              ? "Busca otro juego o prueba con su género."
              : "Marca la estrella de tus juegos preferidos para verlos aquí."
          }
        >
          <button
            onClick={() => {
              filter(false);
              change("");
            }}
          >
            Ver catálogo completo
          </button>
        </EmptyState>
      )}
    </>
  );
}
export function GamePicker({ initial }: { initial?: string }) {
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
