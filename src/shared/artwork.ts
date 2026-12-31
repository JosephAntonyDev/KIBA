const classics = {
  ronin: "Rōnin",
  shadow: "Sombras",
  dragon: "Dragón",
  gold: "Tesoro",
  "covers/kitsune": "Kitsune",
  "covers/shogun": "Kabuto",
  "covers/frost": "Hielo",
  "covers/sakura": "Katana neón",
  "covers/banners": "Estandartes",
  "covers/fangs": "Fauces",
  "covers/duel": "Duelo",
  "covers/blossom": "Cerezos",
  "covers/castle": "Castillo",
  "covers/islands": "Torii",
  "covers/twilight": "Campamento",
  "covers/drift": "Velocidad",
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
/** Máscaras modeladas para KIBA con scripts/artwork.mjs. */
const masks = {
  "avatars/mask-tiger": "Máscara de tigre",
  "avatars/mask-wolf": "Máscara de lobo",
  "avatars/mask-cobra": "Máscara de cobra",
  "avatars/mask-raven": "Máscara de cuervo",
  "avatars/mask-lion": "Máscara de león",
  "avatars/mask-jade": "Máscara de dragón",
  "avatars/mask-fox": "Máscara de zorro",
  "avatars/mask-shark": "Máscara de tiburón",
  "avatars/mask-beetle": "Máscara de escarabajo",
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
  KIBA: {
    ronin: "Rōnin",
    shadow: "Sombras",
    dragon: "Dragón",
    gold: "Rombos",
    "avatars/cat": "Gato negro",
  },
  Emblemas: emblems,
  Máscaras: masks,
};
export const logoGroups = {
  ...characters,
  Emblemas: { kiba: "KIBA", ...emblems },
  Máscaras: masks,
};
export const coverGroups = {
  KIBA: classics,
  "Mobile Legends": {
    "covers/nolan": "Nolan",
    "covers/alpha": "Alpha",
    "covers/sun": "Sun",
    "covers/hayabusa": "Hayabusa",
    "covers/kagura": "Kagura",
    "covers/miya": "Miya",
    "covers/ling": "Ling",
    "covers/gusion": "Gusion",
    "covers/layla": "Layla",
    "covers/fanny": "Fanny",
    "covers/lancelot": "Lancelot",
    "covers/alucard": "Alucard",
  },
  "League of Legends": {
    "covers/ahri": "Ahri",
    "covers/jinx": "Jinx",
    "covers/yasuo": "Yasuo",
    "covers/akali": "Akali",
    "covers/zed": "Zed",
    "covers/lux": "Lux",
    "covers/ekko": "Ekko",
    "covers/vi": "Vi",
  },
  Valorant: {
    "covers/valorant0": "Dúo violeta",
    "covers/valorant1": "Portal",
    "covers/valorant2": "Costa tropical",
    "covers/valorant4": "En la mira",
  },
  "Rocket League": {
    "covers/rocket1": "Vuelo rosa",
    "covers/rocket2": "Impulso",
    "covers/rocket3": "Arena azul",
    "covers/rocket5": "Turbo neón",
  },
  "Fortnite y Rainbow Six": {
    "covers/fortnite0": "Fortnite, Winterfest",
    "covers/fortnite3": "Fortnite Festival, Kasane Teto",
    "covers/siege0": "Rainbow Six, Siege",
    "covers/siege4": "Rainbow Six, Asalto",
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
