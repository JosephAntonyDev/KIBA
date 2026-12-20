import type { Competition } from "./model";
const players =
  "Akira Kuro Neko Blaze Yuki Raiden Zen Sora Ghost Natsu Ryu Zero Kael Shadow Oni Haru Jin Aiko Raze Drax Lobo Nova Viper Shin".split(
    " ",
  );
function sample(
  id: string,
  title: string,
  format: Competition["format"],
  n: number,
  game = "Mobile Legends",
): Competition {
  return {
    id,
    title,
    format,
    game,
    players: players.slice(0, n),
    cover: id,
    prizes:
      format === "wheel"
        ? ["500 diamantes", "250 diamantes", "100 diamantes"]
        : ["Pase Starlight", "200 diamantes", "100 diamantes"],
    qualifiers: 4,
    results: {},
    awards: [],
  };
}
export const demo = [
  {
    ...sample("ronin", "Copa Rōnin", "cup", 16),
    results: Object.fromEntries(
      players
        .slice(0, 16)
        .filter((_, i) => i % 2 === 0)
        .map((p, i) => ["k16-" + i * 2, p]),
    ),
  },
  {
    ...sample("shadow", "Duelo de sombras", "cup", 8),
    results: { "k8-0": "Akira" },
  },
  sample("gold", "Lluvia de diamantes", "wheel", 24),
  {
    ...sample("dragon", "Liga del dragón", "mixed", 12, "Free Fire"),
    results: { "l0-1": "Kuro" },
    prizes: ["Pase Booyah", "200 diamantes", "100 diamantes"],
  },
] as Competition[];
