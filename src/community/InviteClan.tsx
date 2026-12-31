import { useState, useRef } from "react";
import { UserPlus, Copy, MessageCircle, X, Link2 } from "lucide-react";
import { Action } from "../shared/Action";
import type { Invitations } from "./invitations";
import "./invites.css";
export function InviteClan({
  clan,
  api,
}: {
  clan: { id: string; name: string };
  api: Invitations;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [url, set] = useState("");
  const [message, say] = useState("");
  const [busy, wait] = useState(false);
  async function run(fn: () => Promise<void>) {
    wait(true);
    say("");
    try {
      await fn();
      window.dispatchEvent(new Event("kiba-invites"));
    } catch (e) {
      say(
        e instanceof Error ? e.message : "No se pudo completar la solicitud.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <Action
        variant="secondary"
        onClick={() => {
          say("");
          set("");
          dialog.current?.showModal();
        }}
      >
        <UserPlus />
        Invitar
      </Action>
      <dialog
        className="inviteDialog"
        ref={dialog}
        aria-label="Invitar al clan"
      >
        <div className="spread">
          <h3>Invitar a {clan.name}</h3>
          <button aria-label="Cerrar" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        <form
          onSubmit={(ev) => {
            ev.preventDefault();
            const username = String(
              new FormData(ev.currentTarget).get("username"),
            ).trim();
            void run(async () => {
              await api.send(clan.id, username);
              say(
                "Invitación enviada. Aparecerá en las notificaciones de @" +
                  username.replace(/^@/, "") +
                  ".",
              );
            });
          }}
        >
          <label>
            Nombre de usuario
            <input
              name="username"
              placeholder="@akira_7"
              required
              pattern="@?[a-zA-Z0-9_]{4,20}"
              title="Usuario de 4 a 20 letras, números o guiones bajos"
              autoCapitalize="none"
              autoComplete="off"
            />
          </label>
          <Action disabled={busy}>Enviar invitación</Action>
        </form>
        <strong>Enlace de invitación</strong>
        <small>
          Cualquiera con el enlace puede unirse con su cuenta durante 7 días.
          Puedes desactivarlo antes.
        </small>
        {url ? (
          <>
            <input
              aria-label="Enlace de invitación"
              ref={field}
              readOnly
              value={url}
              onFocus={(e) => e.target.select()}
            />
            <Action
              href={
                "https://wa.me/?text=" +
                encodeURIComponent("Únete a " + clan.name + " en KIBA\n" + url)
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle />
              Compartir por WhatsApp
            </Action>
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(url);
                  say("Enlace copiado.");
                } catch {
                  field.current?.select();
                  say("Copia el enlace seleccionado.");
                }
              }}
            >
              <Copy />
              Copiar enlace
            </button>
          </>
        ) : (
          <button
            disabled={busy}
            onClick={() => run(async () => set(await api.link(clan.id)))}
          >
            <Link2 />
            Generar enlace
          </button>
        )}
        <button
          className="unlink"
          disabled={busy}
          onClick={() =>
            run(async () => {
              await api.revoke(clan.id);
              set("");
              say("Enlace desactivado.");
            })
          }
        >
          Desactivar enlace
        </button>
        {message && <p role="status">{message}</p>}
      </dialog>
    </>
  );
}
