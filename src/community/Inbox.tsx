import { useEffect, useState } from "react";
import { Action } from "../shared/Action";
import { coverUrl } from "../events/manage";
import type { Invitation, Invitations } from "./invitations";
export function Inbox({
  api,
  token,
  refresh,
}: {
  api: Invitations;
  token?: string;
  refresh: () => Promise<unknown>;
}) {
  const [items, set] = useState<Invitation[]>([]);
  const [message, say] = useState("");
  const [busy, wait] = useState(false);
  useEffect(() => {
    let ignore = false;
    api
      .list(token)
      .then((rows) => {
        if (ignore) return;
        set(rows);
        if (token && !rows.some((r) => r.token === token))
          say("El enlace ya no está disponible o ya perteneces a este clan.");
      })
      .catch(() => {
        if (!ignore)
          say("No se pudieron cargar las invitaciones. Actualiza la página.");
      });
    return () => {
      ignore = true;
    };
  }, [api, token]);
  async function respond(item: Invitation, join: boolean) {
    wait(true);
    try {
      if (join) {
        await api.accept(item.token);
        set(items.filter((i) => i.clan !== item.clan));
        await refresh();
        say("Ya formas parte de " + item.name + ".");
      } else {
        await api.decline(item.token);
        set(items.filter((i) => i.token !== item.token));
        say("Invitación rechazada.");
      }
    } catch (e) {
      say(e instanceof Error ? e.message : "Intenta de nuevo.");
    } finally {
      wait(false);
    }
  }
  if (!items.length && !message) return null;
  return (
    <section className="panel inbox">
      {message && <p role="status">{message}</p>}
      {items.length > 0 && (
        <>
          <h3>Invitaciones</h3>
          <small>
            Al aceptar, tu @usuario aparecerá en la lista de integrantes,
            también en el perfil público si el clan publica eventos.
          </small>
        </>
      )}
      {items.map((item) => (
        <div key={item.token} className="line">
          <img alt="" width="42" height="42" src={coverUrl(item.logo)} />
          <strong>{item.name}</strong>
          <Action disabled={busy} onClick={() => respond(item, true)}>
            Aceptar
          </Action>
          {item.token === token ? (
            <Action href="#clanes" variant="secondary">
              Ahora no
            </Action>
          ) : (
            <button disabled={busy} onClick={() => respond(item, false)}>
              Rechazar
            </button>
          )}
        </div>
      ))}
    </section>
  );
}
