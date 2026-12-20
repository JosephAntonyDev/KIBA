import { ArrowLeft, Gift, Trophy, Users, Gamepad2 } from "lucide-react";
import { formats, type Competition } from "../events/model";
export function Back() {
  return (
    <a className="back" href="#inicio">
      <ArrowLeft /> Volver al inicio
    </a>
  );
}
export function complete(e: Competition) {
  return e.format === "wheel"
    ? e.awards.length === e.prizes.length
    : !!e.awards.length;
}
export function status(e: Competition) {
  return complete(e)
    ? "Finalizado"
    : Object.keys(e.results).length || e.awards.length
      ? "En curso"
      : "Pendiente";
}
export function Status({ event: e }: { event: Competition }) {
  return (
    <span
      className={
        "status " +
        (complete(e) ? "done" : status(e) === "Pendiente" ? "pending" : "")
      }
    >
      <i />
      {status(e)}
    </span>
  );
}
export function Type({ event: e }: { event: Competition }) {
  return (
    <span className="type">
      {e.format === "wheel" ? (
        <>
          <Gift /> Sorteo
        </>
      ) : (
        <>
          <Trophy /> Torneo
        </>
      )}
    </span>
  );
}
export function Meta({ event: e }: { event: Competition }) {
  return (
    <div className="meta">
      <span>
        <Gamepad2 />
        {e.game}
      </span>
      <span>
        <Users />
        {e.players.length} participantes
      </span>
      <span>{formats[e.format]}</span>
      {e.clan && <span>{e.clan}</span>}
    </div>
  );
}
