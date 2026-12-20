import {
  ArrowUpRight,
  Users,
  Gamepad2,
  Trophy,
  ChartNoAxesColumn,
  Gift,
} from "lucide-react";
import { coverUrl } from "../events/manage";
import { formats } from "../events/model";
import { gameFor } from "../games/library";
import type { Listing } from "./directory";

export function EventTile({ item: e }: { item: Listing }) {
  const Icon =
    e.format === "wheel"
      ? Gift
      : e.format === "cup"
        ? Trophy
        : ChartNoAxesColumn;
  return (
    <article className="eventTile">
      <a
        className="eventTarget"
        aria-label={"Ver evento " + e.title}
        href={"#ver/" + e.id}
      />
      <img
        src={coverUrl(e.cover)}
        alt=""
        width="1100"
        height="238"
        loading="lazy"
        decoding="async"
      />
      <div className="formatLabel">
        <Icon />
        {formats[e.format]}
      </div>
      <div className="tileDetails">
        <div className="tileInfo">
          <strong data-status={e.status}>{e.status}</strong>
          <h3>{e.title}</h3>
          <span>
            <Gamepad2 />
            {gameFor(e.game)?.name ?? e.game}
          </span>
          <span>
            <Users />
            {e.playerCount}
          </span>
        </div>
        {e.clan && (
          <a
            href={"#clan/" + e.clan.id}
            className="tileClan"
            aria-label={"Ver clan " + e.clan.name}
          >
            <img
              width="32"
              height="32"
              loading="lazy"
              decoding="async"
              src={coverUrl(e.clan.logo)}
              alt=""
            />
            <span title={e.clan.name}>{e.clan.name}</span>
          </a>
        )}
      </div>
      <ArrowUpRight aria-hidden="true" />
    </article>
  );
}
