import type { Http } from "../shared/http";
import type { Listing } from "../landing/directory";
import type { Season, Standing } from "../ranking/application";

export type Role = "leader" | "coleader" | "captain" | "member" | "visitor";
export const roleNames: Record<Role, string> = {
  leader: "Líder",
  coleader: "Colíder",
  captain: "Capitán",
  member: "Integrante",
  visitor: "Visitante",
};
export type Seat = {
  username?: string;
  name: string;
  role: Role;
  /** Solo para quien administra, y solo si la persona tiene cuenta. */
  id?: string;
  avatar?: string | null;
  self?: boolean;
  wins: number;
  titles: number;
  podiums: number;
  tournaments: number;
};
export type ClanPage = {
  id: string;
  revision: number;
  name: string;
  logo?: string;
  cover?: string;
  listed: boolean;
  viewer: {
    role: Role;
    requested: boolean;
    can: Record<
      | "edit"
      | "manage"
      | "organize"
      | "invite"
      | "review"
      | "leave"
      | "request",
      boolean
    >;
  };
  roster: Seat[];
  season: Season;
  standing: Omit<Standing, "clan"> | null;
  positions: { at: number; position: number }[];
  totals: {
    tournaments: number;
    duels: number;
    players: number;
    raffles: number;
  };
  live: Listing[];
  upcoming: Listing[];
  history: Listing[];
  requests?: {
    id: string;
    created: number;
    username: string;
    avatar: string;
  }[];
};
export function clanApi(http: Http) {
  const path = (id: string) => "/clans/" + id;
  return {
    page: (id: string) => http<ClanPage>(path(id) + "/page"),
    request: (id: string) => http(path(id) + "/requests", "POST"),
    withdraw: (id: string) => http(path(id) + "/requests", "DELETE"),
    accept: (id: string, request: string) =>
      http(path(id) + "/requests/" + request + "/accept", "POST"),
    reject: (id: string, request: string) =>
      http(path(id) + "/requests/" + request, "DELETE"),
    setRole: (
      id: string,
      member: string,
      role: "captain" | "member" | "coleader",
    ) => http(path(id) + "/members/" + member + "/role", "PUT", { role }),
    transfer: (id: string, member: string) =>
      http(path(id) + "/transfer", "POST", { member }),
  };
}
