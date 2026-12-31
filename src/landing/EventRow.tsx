import { CalendarDays, Gamepad2, Trophy, Users } from "lucide-react";
import { Emblem } from "../brand/Emblem";
import { coverUrl } from "../events/manage";
import { formats } from "../events/model";
import { gameFor } from "../games/library";
import { modes } from "../raffle/application";
import { ago, dateTime } from "../shared/dates";
import type { Listing } from "./directory";
import "./eventRow.css";

/** Un evento público en una línea. La portada termina en colmillos, como una tela. */
export function EventRow({
  item: e,
  showClan = true,
  href = "#ver/" + e.id,
}: {
  item: Listing;
  showClan?: boolean;
  href?: string;
}) {
  const wheel = e.format === "wheel";
  return (
    <article className="eventRow">
      <a className="eventTarget" href={href}>
        <span className="visuallyHidden">Ver {e.title}</span>
      </a>
      <span className="slice" aria-hidden="true">
        <img
          src={coverUrl(e.cover)}
          alt=""
          width="240"
          height="96"
          loading="lazy"
          decoding="async"
        />
      </span>
      <div className="eventInfo">
        <h3>{e.title}</h3>
        <div className="meta">
          <span>
            <Gamepad2 />
            {gameFor(e.game)?.name ?? e.game}
          </span>
          <span>
            {wheel ? modes[e.mode ?? "wheel"].name : formats[e.format]}
          </span>
          <span>
            <Users />
            <span>
              {e.playerCount}
              <span className="visuallyHidden"> participantes</span>
            </span>
          </span>
        </div>
      </div>
      <div className="eventState">
        <strong data-status={e.status}>{e.status}</strong>
        {e.champion ? (
          <span>
            <Trophy />
            {e.champion}
          </span>
        ) : e.startsAt && e.status === "Pendiente" ? (
          <span>
            <CalendarDays />
            {dateTime(e.startsAt)}
          </span>
        ) : (
          e.finishedAt && <span>{ago(e.finishedAt)}</span>
        )}
      </div>
      {showClan && e.clan && (
        <a href={"#clan/" + e.clan.id} className="eventClan">
          <Emblem name={e.clan.name} logo={e.clan.logo} size={40} />
          <span>{e.clan.name}</span>
        </a>
      )}
    </article>
  );
}
