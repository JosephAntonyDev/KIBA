import { useEffect, useRef, useState } from "react";
import { Action } from "../shared/Action";

/** Repite un premio. El motivo es obligatorio y queda en el registro. */
export function Redraw({
  name,
  prize,
  close,
  apply,
}: {
  name: string;
  prize: string;
  close: () => void;
  apply: (reason: string) => Promise<boolean>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, wait] = useState(false);
  const [error, warn] = useState("");
  useEffect(() => {
    dialog.current!.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-label={"Repetir el premio de " + name}
      onClose={close}
    >
      <form
        className="redraw"
        onSubmit={async (e) => {
          e.preventDefault();
          const reason = String(
            new FormData(e.currentTarget).get("reason"),
          ).trim();
          if (reason.length < 3) return warn("Escribe el motivo.");
          wait(true);
          if (await apply(reason)) close();
          else {
            wait(false);
            warn("No se pudo repetir. Intenta de nuevo.");
          }
        }}
      >
        <h3>Repetir el premio de {name}</h3>
        <p>
          {name} dejará de tener {prize ? "«" + prize + "»" : "su premio"} y no
          volverá a entrar en este sorteo. El motivo quedará visible para todos.
        </p>
        <label>
          Motivo
          <textarea
            name="reason"
            rows={3}
            minLength={3}
            maxLength={140}
            required
            placeholder="No se presentó a recogerlo"
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <div className="line">
          <button
            type="button"
            disabled={busy}
            onClick={() => dialog.current?.close()}
          >
            Cancelar
          </button>
          <Action disabled={busy}>
            {busy ? "Repitiendo…" : "Repetir sorteo"}
          </Action>
        </div>
      </form>
    </dialog>
  );
}
