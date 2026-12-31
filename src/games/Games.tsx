import { useState } from "react";
import { Search, Star } from "lucide-react";
import { useSession } from "../app/session";
import { Emblem } from "../brand/Emblem";
import type { GameBoard, GamesSummary } from "../ranking/api";
import { plural } from "../shared/dates";
import { EmptyState } from "../shared/EmptyState";
import { useResource } from "../shared/resource";
import { ambienceStyle } from "./ambience";
import { searchGames, type Game } from "./library";
import { SearchBox } from "./Picker";
import "./games.css";

export function useFavorites() {
  const { account } = useSession();
  if (!account) return;
  const { user, update } = account;
  return {
    list: user.favorites,
    toggle: (id: string) =>
      void update({
        ...user,
        favorites: user.favorites.includes(id)
          ? user.favorites.filter((g) => g !== id)
          : [...user.favorites, id],
      }),
  };
}
export function Favorite({ game }: { game: Game }) {
  const favorites = useFavorites();
  if (!favorites) return null;
  const marked = favorites.list.includes(game.id);
  return (
    <button
      className="favorite"
      aria-label={"Favorito: " + game.name}
      aria-pressed={marked}
      onClick={() => favorites.toggle(game.id)}
    >
      <Star fill={marked ? "currentColor" : "none"} />
    </button>
  );
}
function count(board?: GameBoard) {
  if (!board?.tournaments) return "Sin torneos públicos";
  return (
    plural(board.tournaments, "torneo público", "torneos públicos") +
    (board.open ? ", " + plural(board.open, "abierto") : "")
  );
}
/** Una franja por juego. La que se mira se abre y las demás se pliegan. */
function Strip({
  game,
  board,
  open,
  focus,
}: {
  game: Game;
  board?: GameBoard;
  open: boolean;
  focus: () => void;
}) {
  return (
    <li
      className={"strip" + (open ? " open" : "")}
      style={ambienceStyle(game.id)}
      onPointerEnter={(e) => e.pointerType === "mouse" && focus()}
      onFocus={focus}
    >
      <a href={"#juego/" + game.id}>
        <img
          src={game.image}
          alt=""
          width="440"
          height="440"
          loading="lazy"
          decoding="async"
        />
        <span className="stripName">{game.name}</span>
        <span className="stripBody">
          <small>{game.genre}</small>
          <strong>{game.name}</strong>
          <span>{count(board)}</span>
          {!!board?.top.length && (
            <span className="stripTop">
              {board.top.map((row) => (
                <span key={row.clan.id}>
                  <Emblem name={row.clan.name} logo={row.clan.logo} size={30} />
                  {row.clan.name}
                </span>
              ))}
            </span>
          )}
        </span>
      </a>
      <Favorite game={game} />
    </li>
  );
}
export function Games({ favorites: initial = false }: { favorites?: boolean }) {
  const { data } = useResource<GamesSummary>("/games");
  const favorites = useFavorites();
  const [query, change] = useState("");
  const [only, filter] = useState(initial);
  const [active, set] = useState<string>();
  const list = searchGames(query).filter(
    (g) => !only || !favorites || favorites.list.includes(g.id),
  );
  const board = (id: string) => data?.games.find((g) => g.game === id);
  const busiest = list
    .slice()
    .sort(
      (a, b) =>
        (board(b.id)?.tournaments ?? 0) - (board(a.id)?.tournaments ?? 0),
    )[0]?.id;
  const open = list.some((g) => g.id === active) ? active : busiest;
  return (
    <main className="wrap gamesPage">
      <div className="gamesHead">
        <h1>Juegos</h1>
        <SearchBox query={query} change={change} />
        {favorites && (
          <button aria-pressed={only} onClick={() => filter(!only)}>
            <Star />
            Favoritos
          </button>
        )}
      </div>
      {list.length ? (
        <ul className="strips">
          {list.map((game) => (
            <Strip
              key={game.id}
              game={game}
              board={board(game.id)}
              open={game.id === open}
              focus={() => set(game.id)}
            />
          ))}
        </ul>
      ) : (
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
            Ver todos los juegos
          </button>
        </EmptyState>
      )}
    </main>
  );
}
