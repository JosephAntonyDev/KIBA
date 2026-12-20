const classics = {
  ronin: "Rōnin",
  shadow: "Sombras",
  dragon: "Dragón",
  gold: "Diamantes",
};
const emblems = {
  "avatars/tiger": "Tigre de fuego",
  "avatars/wolf": "Lobo polar",
  "avatars/cobra": "Cobra neón",
  "avatars/raven": "Cuervo violeta",
  "avatars/lion": "León solar",
  "avatars/jade": "Dragón de jade",
  "avatars/fox": "Kitsune",
  "avatars/shark": "Tiburón",
  "avatars/beetle": "Escarabajo",
  "avatars/mage": "Mago",
  "avatars/skull": "Calavera",
  "avatars/helmet": "Casco",
};
function heroes(names: string[]) {
  return Object.fromEntries(
    names.map((name) => [
      "avatars/" + name.toLowerCase().replaceAll(" ", ""),
      name,
    ]),
  );
}
const characters = {
  "Mobile Legends": heroes([
    "Nolan",
    "Alpha",
    "Sun",
    "Miya",
    "Hayabusa",
    "Kagura",
    "Ling",
    "Layla",
    "Gusion",
    "Fanny",
    "Alucard",
    "Lancelot",
  ]),
  "Brawl Stars": heroes([
    "Shelly",
    "Colt",
    "El Primo",
    "Spike",
    "Crow",
    "Leon",
    "Piper",
    "Mortis",
  ]),
  Valorant: heroes([
    "Jett",
    "Omen",
    "Reyna",
    "Phoenix",
    "Sage",
    "Viper",
    "Raze",
    "Yoru",
  ]),
  "League of Legends": heroes([
    "Ahri",
    "Jinx",
    "Yasuo",
    "Akali",
    "Zed",
    "Lux",
    "Ekko",
    "Vi",
  ]),
};
export type Collections = Record<string, Record<string, string>>;
export const portraitGroups = {
  ...characters,
  KIBA: classics,
  Emblemas: emblems,
};
export const logoGroups = {
  ...characters,
  Emblemas: { kiba: "KIBA", ...emblems },
};
export const coverGroups = {
  "Mobile Legends": {
    "covers/nolan": "Nolan",
    "covers/alpha": "Alpha",
    "covers/sun": "Sun",
    "covers/hayabusa": "Hayabusa",
    "covers/kagura": "Kagura",
    "covers/miya": "Miya",
    "covers/ling": "Ling",
  },
  "Anime y fantasía": {
    "covers/shogun": "Samurái del ocaso",
    "covers/frost": "Dragón de hielo",
    "covers/sakura": "Katana neón",
    ...classics,
  },
  Espacio: {
    "covers/carina_nebula": "Carina",
    "covers/PIA12348": "Centro galáctico",
    "covers/PIA03653": "Nebulosa roja",
    "covers/PIA15416": "Galaxia espiral",
  },
};
function flatten(groups: Collections): Record<string, string> {
  return Object.assign({}, ...Object.values(groups));
}
export const portraits = flatten(portraitGroups);
export const logos = flatten(logoGroups);
export const covers = flatten(coverGroups);
export function preset(
  list: Record<string, string>,
  key: unknown,
  fallback: string,
) {
  return typeof key === "string" && Object.hasOwn(list, key) ? key : fallback;
}
