import { useInbox } from "./Notifications";
import { Action } from "../shared/Action";
import { coverUrl } from "../events/manage";
export function Inbox({ compact = false }: { compact?: boolean }) {
  const { items, token, message, error, busy, respond, reload, loading } =
    useInbox();
  const expired =
    !compact &&
    token &&
    !loading &&
    !error &&
    !message &&
    !items.some((i) => i.token === token);
  if (!compact && !items.length && !message && !error && !expired) return null;
  return (
    <section className={compact ? "inbox" : "panel inbox"}>
      {error && (
        <div role="alert">
          {error}
          <button onClick={() => void reload()}>Reintentar</button>
        </div>
      )}
      {expired && (
        <p>El enlace ya no está disponible o ya perteneces a este clan.</p>
      )}
      {compact && !items.length && !message && !error && (
        <small role="status">
          {loading
            ? "Buscando invitaciones…"
            : "No tienes invitaciones pendientes."}
        </small>
      )}
      {message && <p role="status">{message}</p>}
      {items.length > 0 && (
        <>
          {!compact && <h3>Invitaciones</h3>}
          <small>
            Al aceptar, tu @usuario aparecerá en la lista de integrantes,
            también en el perfil público si el clan publica eventos.
          </small>
        </>
      )}
      {items.map((item) => (
        <div key={item.token} className="line">
          <img alt="" width="42" height="42" src={coverUrl(item.logo)} />
          <strong>
            {compact && <small>Invitación al clan</small>}
            {item.name}
          </strong>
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
