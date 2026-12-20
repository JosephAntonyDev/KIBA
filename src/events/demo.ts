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
    owned: id === "gold",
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
  sample("ronin", "Copa Rōnin", "cup", 16),
  sample("shadow", "Duelo de sombras", "cup", 8),
  sample("gold", "Lluvia de diamantes", "wheel", 24),
  {
    ...sample("dragon", "Liga del dragón", "mixed", 12, "Free Fire"),

    owned: true,
    plan: { opponents: 2, target: 6, minutes: 10 },
    prizes: ["Pase Booyah", "200 diamantes", "100 diamantes"],
  },
] as Competition[];
