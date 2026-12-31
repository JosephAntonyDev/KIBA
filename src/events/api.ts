import { once, pages, type Http } from "../shared/http";
import type { Events } from "./repository";
import type { Competition } from "./model";

export function eventApi(http: Http): Events {
  return {
    list: () => pages<Competition>(http, "/events"),
    create: ({ clan, ...draft }) =>
      once("create" + JSON.stringify(draft), (key) =>
        http("/events", "POST", draft, key),
      ),
    draws: (id) => http("/events/" + id + "/draws"),
    remove: (id, revision) => http("/events/" + id, "DELETE", { revision }),
    change(id, revision, command) {
      const url = "/events/" + id;
      switch (command.kind) {
        case "edit": {
          const { title, prizes, game, cover, visibility, plan, startsAt } =
            command.event;
          return http(url, "PUT", {
            title,
            prizes,
            game,
            cover,
            visibility,
            plan,
            startsAt,
            raffle: command.raffle,
            heroBans: command.event.heroBans,
            wheelStyle: command.event.wheelStyle,
            revision,
          });
        }
        case "participants":
          return http(url + "/participants", "PATCH", {
            revision,
            ...command.action,
            input:
              command.action.kind === "remove"
                ? undefined
                : command.input.trim(),
          });
        case "hero-bans":
          return http(url + "/hero-bans", "POST", command.input);
        case "results":
          return http(url + "/results", "POST", {
            revision,
            matchId: command.matchId,
            winner: command.winner,
          });
        case "draw":
          return once("draw" + id + revision, (key) =>
            http(url + "/draw", "POST", { revision }, key),
          );
        case "redraw":
          return once("redraw" + id + revision, (key) =>
            http(
              url + "/redraw",
              "POST",
              { revision, place: command.place, reason: command.reason },
              key,
            ),
          );
        default:
          return http(url + "/" + command.kind, "POST", { revision });
      }
    },
  };
}
