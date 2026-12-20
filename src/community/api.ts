import type { Snapshot } from "../shared/snapshot";
import { pages, type Http } from "../shared/http";
import type { Community, Settings } from "./repository";
import type { Clan } from "./account";
type Remote = Omit<Settings, "alias" | "banner"> & {
  id: string;
  name: string;
  cover: string;
};
function profile({
  data: { name, cover, id, ...fields },
  revision,
}: Snapshot<Remote>) {
  return { revision, data: { ...fields, alias: name, banner: cover } };
}
export function communityApi(http: Http): Community {
  return {
    profile: async () => profile(await http("/me")),
    update: async (
      { username, alias, banner, avatar, bio, favorites, sound },
      revision,
    ) =>
      profile(
        await http("/me", "PUT", {
          revision,
          username,
          name: alias,
          cover: banner,
          avatar,
          bio,
          favorites,
          sound,
        }),
      ),
    clans: () => pages<Clan>(http, "/clans"),
    saveClan: ({ id, ...fields }, revision) =>
      revision
        ? http("/clans/" + id, "PUT", { ...fields, revision })
        : http("/clans", "POST", fields),
  };
}
