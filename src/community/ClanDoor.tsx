import { useCallback, useEffect, useState } from "react";
import type { Loaded, Stores } from "../app/session";
import { Action } from "../shared/Action";
import { Confirm, type Question } from "../shared/Confirm";
import { ago, date } from "../shared/dates";
import type { ClanPage } from "./clanApi";
import type { AccessEntry } from "./invitations";
import { Portrait } from "./Portrait";

/** Solicitudes e invitaciones pendientes. Solo la ven líder y capitanes. */
export function ClanDoor({
  clan,
  stores,
  account,
  reload,
}: {
  clan: ClanPage;
  stores: Stores;
  account: Loaded;
  reload: () => void;
}) {
  const [busy, wait] = useState("");
  const [message, say] = useState("");
  const [pending, set] = useState<AccessEntry[]>([]);
  const [question, ask] = useState<Question>();
  const requests = clan.requests ?? [];
  const load = useCallback(
    () =>
      stores.invites
        .access(clan.id)
        .then((rows) => set(rows.filter((r) => r.kind !== "member")))
        .catch(() => {}),
    [stores, clan.id],
  );
  useEffect(() => {
    void load();
    // Al enviar o revocar una invitación, la lista cambia fuera de aquí.
    const update = () => void load();
    window.addEventListener("kiba-invites", update);
    return () => window.removeEventListener("kiba-invites", update);
  }, [load, clan.revision]);
  async function answer(id: string, name: string, join: boolean) {
    wait(id);
    say("");
    try {
      if (join) await stores.clans.accept(clan.id, id);
      else await stores.clans.reject(clan.id, id);
      say(
        join
          ? "@" + name + " ya forma parte del clan."
          : "Solicitud rechazada.",
      );
      reload();
      if (join) await account.refreshClans();
    } catch (e) {
      say(e instanceof Error ? e.message : "No se pudo responder.");
    } finally {
      wait("");
    }
  }
  if (!requests.length && !pending.length && !message) return null;
  return (
    <section className="door" aria-labelledby="doorTitle">
      <h2 id="doorTitle">En la puerta</h2>
      {message && <p role="status">{message}</p>}
      <ul>
        {requests.map((r) => (
          <li key={r.id}>
            <Portrait name={r.username} avatar={r.avatar} size={48} />
            <div>
              <strong>@{r.username}</strong>
              <small>Pidió entrar {ago(r.created)}</small>
            </div>
            <Action
              disabled={!!busy}
              onClick={() => answer(r.id, r.username, true)}
            >
              Aceptar
            </Action>
            <button
              disabled={!!busy}
              onClick={() => answer(r.id, r.username, false)}
            >
              Rechazar
            </button>
          </li>
        ))}
        {pending.map((row) => {
          const name =
            row.kind === "link" ? "Enlace de grupo" : "@" + row.username;
          return (
            <li key={row.id}>
              <span className="emblem blank" aria-hidden="true" />
              <div>
                <strong>{name}</strong>
                <small>
                  Invitación sin responder, vence el {date(row.expires)}
                </small>
              </div>
              <button
                aria-label={"Cancelar invitación: " + name}
                onClick={() =>
                  ask({
                    title: "¿Cancelar la invitación?",
                    detail:
                      name +
                      " dejará de estar disponible. Quienes ya entraron conservan su lugar.",
                    label: "Cancelar invitación",
                    danger: true,
                    apply: async () => {
                      await stores.invites.cancel(clan.id, row.id);
                      await load();
                    },
                  })
                }
              >
                Cancelar
              </button>
            </li>
          );
        })}
      </ul>
      <Confirm question={question} close={() => ask(undefined)} />
    </section>
  );
}
