import {
  CircleCheck,
  Clock3,
  Gamepad2,
  Globe2,
  LockKeyhole,
  Radio,
  Users,
} from "lucide-react";
import { formats, type Competition } from "../events/model";
import { gameFor } from "../games/library";
import { modes, raffleOf } from "../raffle/application";
export { Back } from "./Action";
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
const icons = { Finalizado: CircleCheck, Pendiente: Clock3, "En curso": Radio };
const tones = { Finalizado: "done", Pendiente: "pending", "En curso": "" };
export function Status({ event: e }: { event: Competition }) {
  const state = status(e);
  const Icon = icons[state];
  return (
    <span className={"status " + tones[state]}>
      <Icon />
      {state}
    </span>
  );
}
export function Meta({
  event: e,
  hideCount,
}: {
  event: Competition;
  hideCount?: boolean;
}) {
  const shared = e.visibility === "public";
  return (
    <div className="meta">
      <span>
        <Gamepad2 />
        {gameFor(e.game)?.name ?? e.game}
      </span>
      {!hideCount && (
        <span>
          <Users />
          {e.players.length} participantes
        </span>
      )}
      <span>
        {e.format === "wheel"
          ? modes[raffleOf(e).mode].name
          : formats[e.format]}
      </span>
      {e.clan && <span>{e.clan}</span>}
      {e.owned && hideCount && (
        <span>
          {shared ? <Globe2 /> : <LockKeyhole />}
          {shared ? "Público" : "Privado"}
        </span>
      )}
    </div>
  );
}
