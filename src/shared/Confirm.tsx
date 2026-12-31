import { useEffect, useRef, useState } from "react";
import { Action } from "./Action";

export type Question = {
  title: string;
  detail: string;
  label: string;
  danger?: boolean;
  apply: () => Promise<unknown>;
};
/** Confirmación única para acciones que no se pueden deshacer. */
export function Confirm({
  question,
  close,
}: {
  question?: Question;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, wait] = useState(false);
  const [error, warn] = useState("");
  useEffect(() => {
    if (!question) return;
    warn("");
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, [question]);
  async function apply() {
    wait(true);
    warn("");
    try {
      await question!.apply();
      close();
    } catch (e) {
      warn(e instanceof Error ? e.message : "No se pudo completar la acción.");
    } finally {
      wait(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      className="confirm"
      aria-label={question?.title}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      {question && (
        <>
          <h3>{question.title}</h3>
          <p>{question.detail}</p>
          {error && <p role="alert">{error}</p>}
          <div className="line">
            <button type="button" disabled={busy} onClick={close}>
              Cancelar
            </button>
            <Action
              variant={question.danger ? "danger" : "primary"}
              disabled={busy}
              onClick={apply}
            >
              {busy ? "Un momento…" : question.label}
            </Action>
          </div>
        </>
      )}
    </dialog>
  );
}
