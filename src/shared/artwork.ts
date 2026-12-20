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
export const portraits = { ...classics, ...emblems };
export const logos = { kiba: "KIBA", ...emblems };
export const covers = {
  ...classics,
  "covers/carina_nebula": "Carina",
  "covers/PIA12348": "Centro galáctico",
  "covers/PIA03653": "Nebulosa roja",
  "covers/PIA15416": "Galaxia espiral",
};
