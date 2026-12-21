import type { Http } from "../shared/http";
export type AccessEntry = {
  id: string;
  username: string | null;
  kind: "member" | "invite" | "link";
  expires: number;
};
export type Invitation = {
  token: string;
  clan: string;
  name: string;
  logo: string;
};
export function invitations(http: Http) {
  const path = "/invites";
  return {
    access: (id: string) => http<AccessEntry[]>(path + "/" + id + "/access"),
    cancel: (id: string, key: string) =>
      http(path + "/" + id + "/pending/" + key, "DELETE"),
    kick: (id: string, key: string) =>
      http(path + "/" + id + "/members/" + key, "DELETE"),
    leave: (id: string) => http(path + "/" + id + "/leave", "DELETE"),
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
