import { useCallback, useEffect, useState } from "react";
import { BadgeCheck, ShieldAlert, ShieldCheck } from "lucide-react";
import { Action } from "../shared/Action";
import { dateTime } from "../shared/dates";
import type { DrawEntry } from "./verify";
import { verify } from "./verify";

function summary({ body }: DrawEntry) {
  const names = body.winners.map((w) => w.name);
  if (body.kind === "reset") return "Se reinició el sorteo";
  if (body.teams) return "Se repartieron " + body.teams.length + " equipos";
  if (body.kind === "redraw") return names[0] + " en lugar de " + body.replaced;
  return "Ganó " + names[0];
}
function detail({ body }: DrawEntry) {
  if (body.kind === "redraw") return "Motivo: " + body.reason;
  if (body.kind === "reset")
    return body.winners.length
      ? "Se anularon los resultados anteriores"
      : "Sin resultados anteriores";
  if (body.teams)
    return (
      body.entries.length +
      " participantes · " +
      (body.teamMethod === "random" ? "Aleatorio" : "Equilibrado")
    );
  return body.winners[0].prize || "Sin premio";
}
/** Registro del servidor. Cada línea se puede volver a calcular en este navegador. */
export function DrawLog({
  read,
  version,
}: {
  read: () => Promise<DrawEntry[]>;
  /** Cambia cuando hay un sorteo nuevo que leer. */
  version: string;
}) {
  const [log, set] = useState<DrawEntry[]>();
  const [failed, fail] = useState(false);
  const [checked, mark] = useState<Record<number, boolean>>();
  const [busy, wait] = useState(false);
  const load = useCallback(() => {
    fail(false);
    read().then(
      (rows) => {
        set(rows);
        mark(undefined);
      },
      () => fail(true),
    );
    // `read` cambia en cada render y lee siempre lo mismo.
  }, [version]);
  useEffect(load, [load]);
  async function check() {
    if (!log) return;
    wait(true);
    const results = await Promise.all(
      log.map(async (entry) => [entry.seq, await verify(entry, log)] as const),
    );
    mark(Object.fromEntries(results));
    wait(false);
  }
  if (failed)
    return (
      <section className="drawLog" aria-labelledby="logTitle">
        <h2 id="logTitle">Registro del sorteo</h2>
        <p role="alert">No se pudo leer el registro.</p>
        <button onClick={load}>Reintentar</button>
      </section>
    );
  if (!log?.length) return null;
  const good = checked && Object.values(checked).every(Boolean);
  return (
    <section className="drawLog" aria-labelledby="logTitle">
      <h2 id="logTitle">Registro del sorteo</h2>
      <p>
        El servidor decide cada resultado y lo guarda aquí antes de animarlo.
        Nadie puede editar ni borrar estas líneas, y puedes comprobar las
        cuentas en tu propio dispositivo.
      </p>
      <Action variant="secondary" disabled={busy} onClick={check}>
        <BadgeCheck />
        {busy ? "Comprobando…" : "Comprobar resultados"}
      </Action>
      <p role="status" className={good ? "verified" : "tampered"}>
        {checked &&
          (good
            ? "Todo coincide: los resultados salen de los números publicados."
            : "Hay líneas que no coinciden. Pide a quien organiza una explicación.")}
      </p>
      <ol>
        {log
          .slice()
          .sort((a, b) => b.seq - a.seq)
          .map((entry) => (
            <li key={entry.seq}>
              <div>
                <strong>{summary(entry)}</strong>
                <small>
                  {detail(entry)}. {dateTime(entry.at)}
                </small>
              </div>
              {checked &&
                (checked[entry.seq] ? (
                  <span className="verified">
                    <ShieldCheck />
                    Coincide
                  </span>
                ) : (
                  <span className="tampered">
                    <ShieldAlert />
                    No coincide
                  </span>
                ))}
              {entry.body.seed && (
                <details>
                  <summary>Números usados</summary>
                  <dl>
                    <dt>Huella publicada antes del sorteo</dt>
                    <dd>{entry.body.commitment}</dd>
                    <dt>Semilla revelada después</dt>
                    <dd>{entry.body.seed}</dd>
                    <dt>Número que puso el navegador</dt>
                    <dd>{entry.nonce}</dd>
                  </dl>
                </details>
              )}
            </li>
          ))}
      </ol>
    </section>
  );
}
