import { RefreshCw } from "lucide-react";
import { Action } from "./Action";
import type { Problem } from "./resource";

export function Loader({ label }: { label: string }) {
  return (
    <div className="loading" role="status">
      <span className="jaw" aria-hidden="true" />
      {label}
    </div>
  );
}
/** Lectura fallida: qué pasó y cómo seguir. */
export function Failure({
  title,
  error,
  retry,
}: {
  title: string;
  error?: Problem;
  retry: () => void;
}) {
  return (
    <section className="panel failure" role="alert">
      <h3>{title}</h3>
      <p>
        {error?.status === 429
          ? "Se hicieron muchas consultas seguidas. Espera un minuto y vuelve a intentar."
          : "Revisa tu conexión y vuelve a intentar."}
      </p>
      <Action variant="secondary" onClick={retry}>
        <RefreshCw />
        Reintentar
      </Action>
    </section>
  );
}
