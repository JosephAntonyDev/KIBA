import type { Http } from "../shared/http";
export type Invitation = {
  token: string;
  clan: string;
  name: string;
  logo: string;
};
export function invitations(http: Http) {
  const path = "/invites";
  return {
    list: (token?: string) =>
      http<Invitation[]>(
        path + (token ? "?token=" + encodeURIComponent(token) : ""),
      ),
    send: (id: string, username: string) =>
      http(path + "/" + id, "POST", { username }),
    link: async (id: string) => {
      const { token } = await http<{ token: string }>(
        path + "/" + id,
        "POST",
        {},
      );
      return new URL("/#clanes/" + token, location.origin).href;
    },
    revoke: (id: string) => http(path + "/" + id + "/link", "DELETE"),
    accept: (token: string) => http(path + "/" + token + "/accept", "POST"),
    decline: (token: string) => http(path + "/" + token, "DELETE"),
  };
}
export type Invitations = ReturnType<typeof invitations>;
