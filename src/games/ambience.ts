import { svgUrl } from "../brand/crest";

/**
 * Ambiente de cada juego: dos tonos sacados de su arte y un tejido propio.
 * El tejido es una figura de KIBA, no material del juego.
 */
export type Ambience = {
  cloth: string;
  mark: string;
  deep: string;
  weave: string;
};
const tile =
  (size: number, height: number, shape: (color: string) => string) =>
  (color: string) =>
    `url("${svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${height}">${shape(color)}</svg>`)}")`;
const path = (d: string) => (fill: string) => `<path d="${d}" fill="${fill}"/>`;
const stroke = (d: string, width: number) => (color: string) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;

const weaves = {
  // Plumas de flecha.
  plumas: tile(36, 44, path("M0 0L18 14V36L0 22ZM36 0L18 14V36L36 22Z")),
  // Esquirlas.
  esquirlas: tile(
    56,
    48,
    path("M0 0L30 0L10 20ZM56 8L34 26L56 40ZM8 48L26 28L36 48Z"),
  ),
  // Galones.
  galones: tile(48, 40, path("M0 26L24 6L48 26V40L24 20L0 40Z")),
  // Muro reforzado.
  muro: tile(60, 40, stroke("M0 1H60M0 21H60M15 1V21M45 21V41", 3)),
  // Anillos de tormenta.
  tormenta: tile(
    64,
    64,
    stroke("M32 6A26 26 0 1 1 31.9 6M32 19A13 13 0 1 1 31.9 19", 4),
  ),
  // Bloques.
  bloques: tile(
    48,
    48,
    path(
      "M0 0H12V12H0ZM24 0H36V24H24ZM12 24H24V36H12ZM36 36H48V48H36ZM0 36H12V48H0Z",
    ),
  ),
  // Almenas.
  almenas: tile(48, 48, path("M0 20H10V10H20V20H28V10H38V20H48V34H0Z")),
  // Estrellas de choque.
  choque: tile(
    60,
    60,
    path(
      "M30 4L35 22L52 14L40 28L56 36L37 37L38 56L28 40L12 50L21 34L4 28L22 24Z",
    ),
  ),
  // Cuadros girados.
  cuadros: tile(
    52,
    52,
    path("M14 4L44 12L36 42L6 34ZM22 18L20 28L29 31L31 21Z"),
  ),
  // Tablero.
  tablero: tile(48, 48, path("M0 0H24V24H0ZM24 24H48V48H24Z")),
  // Cortes en diagonal.
  cortes: tile(44, 60, path("M0 60L26 0H38L12 60Z")),
  // Red de portería.
  red: tile(
    44,
    38,
    stroke(
      "M11 0L22 19L11 38M33 0L22 19L33 38M22 19H0M44 0L33 0M22 19H44",
      2.6,
    ),
  ),
};
const palettes: Record<string, [string, string, string, keyof typeof weaves]> =
  {
    mlbb: ["#22348c", "#ffe27a", "#1a2870", "plumas"],
    ff: ["#175a86", "#eaf6ff", "#114769", "esquirlas"],
    cod: ["#8b1620", "#ffe9d9", "#6d0e17", "galones"],
    r6: ["#2c3946", "#ffb199", "#212c37", "muro"],
    fortnite: ["#6a3f86", "#ffe9b8", "#553070", "tormenta"],
    minecraft: ["#3f6f2a", "#fff3d6", "#315a1f", "bloques"],
    clash: ["#1f59ae", "#ffe08a", "#17468c", "almenas"],
    brawl: ["#0b6fa8", "#ffffff", "#085885", "choque"],
    roblox: ["#2b4fd6", "#ffffff", "#213fb0", "cuadros"],
    chess: ["#7a3a1c", "#ffe3c0", "#602b12", "tablero"],
    valorant: ["#7d1f58", "#ffe0ee", "#621444", "cortes"],
    rocket: ["#173a7a", "#ffc98a", "#112d61", "red"],
  };
export function ambience(id: string): Ambience {
  const [cloth, mark, deep, weave] = palettes[id] ?? palettes.mlbb;
  return { cloth, mark, deep, weave: weaves[weave](deep) };
}
export const ambienceStyle = (id: string) => {
  const { cloth, mark, deep, weave } = ambience(id);
  return {
    "--cloth": cloth,
    "--mark": mark,
    "--deep": deep,
    "--weave": weave,
  } as React.CSSProperties;
};
