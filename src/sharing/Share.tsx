import { useState, useRef } from "react";
import { Share2, Copy, Check, Link2Off, X, MessageCircle } from "lucide-react";
import { Action } from "../shared/Action";
import type { ShareLinks } from "./ports";
import { watchUrl, whatsAppUrl } from "./api";
import "./sharing.css";

export function Share({
  listed,
  links,
  title,
}: {
  listed: boolean;
  links: ShareLinks;
  title: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [url, set] = useState("");
  const [error, warn] = useState("");
  const [busy, wait] = useState(false);
  const [copied, mark] = useState(false);
  const [confirm, ask] = useState(false);
  async function run(action: () => Promise<string | null | void>) {
    wait(true);
    warn("");
    mark(false);
    ask(false);
    try {
      const token = await action();
      set(token ? watchUrl(token) : "");
    } catch {
      warn("No se pudo actualizar el enlace. Vuelve a intentarlo.");
    } finally {
      wait(false);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      mark(true);
    } catch {
      field.current?.select();
      warn("Copia el enlace seleccionado para compartirlo.");
    }
  }
  return (
    <>
      <Action
        variant="secondary"
        disabled={busy}
        onClick={() => {
          dialog.current?.showModal();
          void run(links.current);
        }}
      >
        <Share2 />
        Compartir
      </Action>
      <dialog
        className="shareDialog"
        ref={dialog}
        aria-label="Compartir evento"
      >
        <div className="spread">
          <h3>Compartir evento</h3>
          <button aria-label="Cerrar" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        <strong>{title}</strong>
        <p>
          {listed
            ? "Este evento es público. Para quitarlo de la lista de eventos, elige Privado en Editar evento. El enlace de Compartir seguirá activo hasta que lo desactives."
            : "Solo quienes tengan el enlace podrán ver participantes, premios y resultados en vivo sin iniciar sesión. Solo tú puedes hacer cambios."}
        </p>
        {error && <p role="alert">{error}</p>}
        {busy ? (
          <small role="status">Consultando enlace…</small>
        ) : url ? (
          <>
            <input
              ref={field}
              aria-label="Enlace de espectador"
              readOnly
              value={url}
              onFocus={(ev) => ev.target.select()}
            />
            <Action
              className="whatsapp"
              href={whatsAppUrl(title, url)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle />
              Compartir por WhatsApp
            </Action>
            <Action variant="secondary" onClick={copy}>
              {copied ? <Check /> : <Copy />}
              {copied ? "Enlace copiado" : "Copiar enlace"}
            </Action>
            {confirm ? (
              <>
                <p>
                  Este enlace dejará de funcionar.{" "}
                  {listed
                    ? "El evento seguirá visible en la lista de eventos."
                    : "Si vuelves a compartirlo, el enlace será distinto."}
                </p>
                <div className="spread">
                  <button onClick={() => ask(false)}>Cancelar</button>
                  <Action variant="danger" onClick={() => run(links.revoke)}>
                    Desactivar
                  </Action>
                </div>
              </>
            ) : (
              <button className="unlink" onClick={() => ask(true)}>
                <Link2Off />
                Desactivar enlace
              </button>
            )}
          </>
        ) : (
          <Action onClick={() => run(links.enable)}>
            Crear enlace de espectador
          </Action>
        )}
      </dialog>
    </>
  );
}
