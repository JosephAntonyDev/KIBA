import { pages, type Http } from "../shared/http";
import type { Events } from "./repository";
import type { Competition } from "./model";

export function eventApi(http: Http): Events {
  return {
    list: () => pages<Competition>(http, "/events"),
    create: ({ clan, ...draft }) => http("/events", "POST", draft),
    remove: (id, revision) => http("/events/" + id, "DELETE", { revision }),
    change(id, revision, command) {
      const url = "/events/" + id;
      switch (command.kind) {
        case "edit": {
          const { title, prizes, game, cover, visibility, plan } = command.event;
          return http(url, "PUT", {
            title,
            prizes,
            game,
            cover,
            visibility,
            plan,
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
        case "results":
          return http(url + "/results", "POST", {
            revision,
            matchId: command.matchId,
            winner: command.winner,
          });
        default:
          return http(url + "/" + command.kind, "POST", { revision });
      }
    },
  };
}
