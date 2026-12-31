import { useState, useRef, useEffect } from "react";
import { X, Check, ShieldBan } from "lucide-react";
import { heroes } from "./catalog";
import "./heroes.css";
const roles: Record<string, string> = {
  Tank: "Tanques",
  Support: "Apoyos",
  Mage: "Magos",
  Assassin: "Asesinos",
  Fighter: "Combatientes",
  Marksman: "Tiradores",
};
export function readBans(form: FormData): string[] | undefined {
  const raw = form.get("heroBans");
  return raw ? JSON.parse(String(raw)) : undefined;
}
export function HeroOptions({ initial }: { initial?: string[] | null }) {
  const [on, toggle] = useState(!!initial);
  const [ids, set] = useState(initial ?? []);
  const [open, show] = useState(false);
  return (
    <div className="heroOptions">
      <label>
        <input
          type="checkbox"
          checked={on}
          onChange={(ev) => toggle(ev.target.checked)}
        />{" "}
        Héroes aleatorios
      </label>
      {on && (
        <>
          <input type="hidden" name="heroBans" value={JSON.stringify(ids)} />
          <p>
            En cada duelo, ambos jugadores pueden bloquear hasta 3 héroes antes
            de recibir uno al azar. Inscríbelos con @usuario para que bloqueen
            desde la campanita. También puedes registrar sus bloqueos por ellos.
          </p>
          <button type="button" onClick={() => show(true)}>
            <ShieldBan />
            Bloqueos del torneo · {ids.length}
          </button>
          {open && (
            <Picker
              title="Bloqueos del torneo"
              initial={ids}
              close={() => show(false)}
              apply={set}
            />
          )}
        </>
      )}
    </div>
  );
}
export function Picker({
  title,
  initial = [],
  excluded,
  close,
  apply,
}: {
  title: string;
  initial?: string[];
  excluded?: string[];
  close: () => void;
  apply: (ids: string[]) => void | Promise<void>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [ids, set] = useState(initial);
  const [query, search] = useState("");
  const [role, filter] = useState("");
  const [busy, wait] = useState(false);
  const [error, warn] = useState("");
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const max = excluded ? 3 : heroes.length - 8;
  const list = heroes.filter(
    (h) =>
      !excluded?.includes(h.id) &&
      (!role || h.roles.includes(role)) &&
      h.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const group = [...new Set([...ids, ...list.map((h) => h.id)])];
  const change = (id: string) =>
    set(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
  return (
    <dialog
      ref={dialog}
      className="heroPicker"
      aria-label={title}
      onCancel={close}
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.target instanceof HTMLInputElement)
          e.preventDefault();
      }}
    >
      <div className="spread">
        <h3>{title}</h3>
        <button type="button" aria-label="Cerrar" onClick={close}>
          <X />
        </button>
      </div>
      <small>
        {excluded
          ? "Al confirmar, tus bloqueos quedan fijos para este duelo."
          : "Se excluyen de todas las partidas. Deja al menos 8 disponibles."}
      </small>
      <div className="heroFilters">
        <input
          type="search"
          aria-label="Buscar héroe"
          placeholder="Buscar héroe"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Rol"
          value={role}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">Todos los roles</option>
          {Object.entries(roles).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="heroGrid" key={role + ":" + query}>
        {list.map((h) => {
          const checked = ids.includes(h.id);
          return (
            <button
              type="button"
              key={h.id}
              aria-pressed={checked}
              disabled={!checked && ids.length >= max}
              onClick={() => change(h.id)}
            >
              <img
                loading="lazy"
                width="112"
                height="112"
                alt=""
                src={"/heroes/" + h.id + ".webp"}
              />
              {checked && <Check />}
              <span>{h.name}</span>
            </button>
          );
        })}
        {!list.length && <p>Sin coincidencias</p>}
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="heroControls">
        <b>
          {ids.length} / {max}
        </b>
        {!excluded && role && !query && (
          <button
            type="button"
            disabled={group.length > max}
            onClick={() => set(group)}
          >
            Bloquear rol
          </button>
        )}
        {ids.length > 0 && (
          <button type="button" onClick={() => set([])}>
            Limpiar
          </button>
        )}
        <button
          className="heroApply"
          type="button"
          disabled={busy}
          onClick={async () => {
            wait(true);
            try {
              await apply(ids);
              close();
            } catch (err) {
              warn((err as Error).message);
              wait(false);
            }
          }}
        >
          {excluded ? (ids.length ? "Confirmar" : "Sin bloqueos") : "Aplicar"}
        </button>
      </div>
    </dialog>
  );
}
