/**
 * Patrón de KIBA: el colmillo del logo repetido en triángulos, como el uroko
 * de los estandartes. Las mismas piezas sirven para CSS, lienzos y portadas.
 */
// Una celda: dos colmillos, uno con filo recto y otro invertido.
export const uroko = { width: 48, height: 42 };
export const fang = "M2 0L24 0C21 14 15 28 4 42C7 27 6 13 2 0Z";
export const urokoPath =
  fang + "M26 42L48 42C45 28 39 14 28 0C31 15 30 29 26 42Z";
export const urokoSvg = (color = "#000") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="42"><path d="${urokoPath}" fill="${color}"/></svg>`;
/** Borde de colmillos. Se repite en horizontal. */
export const teeth = { width: 28, height: 20 };
export const teethPath = "M0 0H28C25 7 20 15 11 20C10 13 6 5 0 0Z";
export const teethSvg = (color = "#000") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="20"><path d="${teethPath}" fill="${color}"/></svg>`;
