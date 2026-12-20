export type Clan = {
  cover?: string;
  logo?: string;
  id: string;
  name: string;
  members: string[];
};
export type Profile = {
  alias: string;
  bio: string;
  avatar: string;
  banner?: string;
  clans: Clan[];
  favorites: string[];
  sound: boolean;
};
export type Account = { user: Profile; update: (next: Profile) => boolean };
export const initial: Profile = {
  alias: "Rōnin",
  bio: "Organizador de torneos y sorteos",
  avatar: "ronin",
  sound: true,
  favorites: [],
  clans: [
    {
      id: "oni",
      name: "Oni Squad",
      members: [
        "Akira",
        "Kuro",
        "Neko",
        "Blaze",
        "Yuki",
        "Raiden",
        "Sora",
        "Zen",
      ],
    },
  ],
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
export function loadProfile(): Profile {
  return (
    JSON.parse(
      localStorage.getItem(import.meta.env.VITE_KIBA_BUILD + ".profile") ??
        "null",
    ) ?? initial
  );
}
export function storeProfile(data: Profile) {
  localStorage.setItem(
    import.meta.env.VITE_KIBA_BUILD + ".profile",
    JSON.stringify(data),
  );
}
