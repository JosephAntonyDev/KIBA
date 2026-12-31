export type Clan = {
  coleader?: boolean;
  joined?: boolean;
  linked?: string[];
  cover?: string;
  logo?: string;
  id: string;
  name: string;
  members: string[];
};
export type Profile = {
  username?: string;
  alias: string;
  bio: string;
  avatar: string;
  banner?: string;
  clans: Clan[];
  favorites: string[];
  sound: boolean;
};
export type Account = {
  user: Profile;
  update: (next: Profile) => Promise<boolean | undefined>;
};
export function parseNames(input: string) {
  return input
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}
export function validNames(names: string[]) {
  return (
    names.every((n) => n && n.length <= 28) &&
    new Set(names.map((n) => n.normalize().toLowerCase())).size === names.length
  );
}
