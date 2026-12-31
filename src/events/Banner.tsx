import { CalendarDays, Users } from "lucide-react";
import { Action } from "../shared/Action";
import { dateTime, plural } from "../shared/dates";
import { Meta, Status } from "../shared/ui";
import { coverUrl } from "./manage";
import type { Competition } from "./model";
import "./home.css";

export function Banner({
  event: e,
  participants,
}: {
  event: Competition;
  participants: string;
}) {
  return (
    <section className="featured eventBanner">
      <div>
        <Status event={e} />
        <h1>{e.title}</h1>
        <Meta event={e} hideCount />
        {e.startsAt && (
          <p className="eventDate">
            <CalendarDays />
            {dateTime(e.startsAt)}
          </p>
        )}
        <Action href={participants} variant="secondary">
          <Users />
          {plural(e.players.length, "participante")}
        </Action>
      </div>
      <img src={coverUrl(e.cover)} alt="" />
    </section>
  );
}
