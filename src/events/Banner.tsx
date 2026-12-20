import { Users, ChevronRight } from "lucide-react";
import { Meta, Status } from "../shared/ui";
import { coverUrl } from "./manage";
import type { Competition } from "./model";
export function Banner({
  event: e,
  participants,
}: {
  event: Competition;
  participants: string;
}) {
  return (
    <section
      className="eventBanner"
      style={
        {
          "--event-cover": "url(" + coverUrl(e.cover) + ")",
        } as React.CSSProperties
      }
    >
      <div>
        <Status event={e} />
        <h2>{e.title}</h2>
        <Meta event={e} hideCount />
      </div>
      <a href={participants}>
        <Users />
        {e.players.length} participantes
        <ChevronRight />
      </a>
    </section>
  );
}
