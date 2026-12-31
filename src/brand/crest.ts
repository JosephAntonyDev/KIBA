/**
 * Emblema de clan. Sale solo del nombre: el mismo nombre da siempre el mismo
 * dibujo, sin guardar nada. Se construye como un kamon: un motivo repetido
 * alrededor de un centro, en dos tintas planas, dentro de un marco.
 */
export type Dye = { name: string; cloth: string; mark: string; deep: string };
// Tintes de estandarte. Cada pareja supera 4.5:1 de contraste.
export const dyes: Dye[] = [
  { name: "Caqui", cloth: "#ff6428", mark: "#1a1430", deep: "#c94312" },
  { name: "Cáñamo", cloth: "#f0e4cc", mark: "#b3261e", deep: "#cdbb97" },
  { name: "Granate", cloth: "#9c1f33", mark: "#ffe3c2", deep: "#6f1023" },
  { name: "Pino", cloth: "#1d6b57", mark: "#ffedc9", deep: "#0f4a3b" },
  { name: "Mostaza", cloth: "#f0b429", mark: "#2b1a3d", deep: "#bf8510" },
  { name: "Añil", cloth: "#2f55b8", mark: "#fff0d6", deep: "#1f3a86" },
  { name: "Ciruela", cloth: "#6b2f5c", mark: "#ffd9b8", deep: "#4a1c40" },
  { name: "Musgo", cloth: "#a9b84a", mark: "#1d2a1c", deep: "#7c8a2c" },
  { name: "Hielo", cloth: "#a8d4df", mark: "#1c2f55", deep: "#76aebd" },
  { name: "Tinta", cloth: "#1b1d33", mark: "#ff8a4c", deep: "#0f1022" },
  { name: "Coral", cloth: "#f3a08c", mark: "#4a1330", deep: "#cf7560" },
  { name: "Turquesa", cloth: "#1b8f97", mark: "#fff4dc", deep: "#0f666d" },
];

export const normalizeName = (name: string) =>
  name.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("es");

function hash(text: string) {
  // cyrb53: 53 bits bien repartidos y sin dependencias.
  let a = 0xdeadbeef,
    b = 0x41c6ce57;
  for (const char of text) {
    const code = char.codePointAt(0)!;
    a = Math.imul(a ^ code, 2654435761);
    b = Math.imul(b ^ code, 1597334677);
  }
  a =
    Math.imul(a ^ (a >>> 16), 2246822507) ^
    Math.imul(b ^ (b >>> 13), 3266489909);
  b =
    Math.imul(b ^ (b >>> 16), 2246822507) ^
    Math.imul(a ^ (a >>> 13), 3266489909);
  return [a >>> 0, b >>> 0] as const;
}
export function randomFrom(text: string) {
  let [state, other] = hash(text);
  state ^= Math.imul(other, 0x9e3779b1);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

type Motif = (width: number, inner: number, outer: number) => string;
const n = (value: number) => Math.round(value * 100) / 100;
/** Motivos que apuntan hacia arriba desde el centro. `inner` y `outer` son radios. */
const motifs: Record<string, Motif> = {
  // Colmillo del logo: un filo recto y otro curvo.
  colmillo: (w, i, o) =>
    `M${n(-w * 0.55)} ${-i}L${n(w * 0.2)} ${-o}C${n(w * 0.75)} ${n(-(o + i) / 2 - 4)} ${n(w * 0.95)} ${n(-i - 6)} ${n(w * 0.55)} ${-i}Q0 ${n(-i + 4)} ${n(-w * 0.55)} ${-i}Z`,
  hoja: (w, i, o) =>
    `M0 ${-o}Q${w} ${n(-(o + i) / 2)} 0 ${-i}Q${-w} ${n(-(o + i) / 2)} 0 ${-o}Z`,
  garra: (w, i, o) =>
    `M${n(-w * 0.3)} ${-i}C${n(-w * 1.1)} ${n(-i - (o - i) * 0.55)} ${n(-w * 0.2)} ${n(-o + 2)} ${n(w * 0.9)} ${-o}C${n(w * 0.1)} ${n(-o + 9)} ${n(w * 0.2)} ${n(-i - 9)} ${n(w * 0.75)} ${-i}Z`,
  // Punta de naginata: hoja larga sobre un asta corta.
  lanza: (w, i, o) => {
    const neck = -i - (o - i) * 0.24;
    return `M0 ${-o}C${n(w * 0.55)} ${n(-o + 10)} ${n(w * 0.7)} ${n(neck - 5)} ${n(w * 0.62)} ${n(neck)}L${n(w * 0.2)} ${n(neck + 1.5)}V${-i}H${n(-w * 0.2)}V${n(neck + 1.5)}L${n(-w * 0.62)} ${n(neck)}C${n(-w * 0.7)} ${n(neck - 5)} ${n(-w * 0.55)} ${n(-o + 10)} 0 ${-o}Z`;
  },
  petalo: (w, i, o) =>
    `M0 ${-i}C${n(-w * 1.2)} ${n(-i - (o - i) * 0.5)} ${n(-w * 0.9)} ${-o} ${n(-w * 0.2)} ${-o}L0 ${n(-o + 4)}L${n(w * 0.2)} ${-o}C${n(w * 0.9)} ${-o} ${n(w * 1.2)} ${n(-i - (o - i) * 0.5)} 0 ${-i}Z`,
  rombo: (w, i, o) =>
    `M0 ${-o}L${n(w * 0.8)} ${n(-(o + i) / 2)}L0 ${-i}L${n(-w * 0.8)} ${n(-(o + i) / 2)}Z`,
  cuerno: (w, i, o) =>
    `M0 ${-i}Q${n(-w * 1.1)} ${n(-i - 5)} ${n(-w)} ${-o}Q${n(-w * 0.2)} ${n(-i - 9)} 0 ${n(-i - 8)}Q${n(w * 0.2)} ${n(-i - 9)} ${w} ${-o}Q${n(w * 1.1)} ${n(-i - 5)} 0 ${-i}Z`,
  abanico: (w, i, o) =>
    `M${n(-w * 0.35)} ${-i}L${n(-w)} ${n(-o + 3)}Q0 ${n(-o - 4)} ${w} ${n(-o + 3)}L${n(w * 0.35)} ${-i}Z`,
};
const ring = (radius: number, thick: number) =>
  `<circle r="${n(radius)}" fill="none" stroke="currentColor" stroke-width="${n(thick)}"/>`;
const polygon = (sides: number, radius: number, turn = 0) =>
  Array.from({ length: sides }, (_, i) => {
    const angle = ((i + turn) / sides) * Math.PI * 2 - Math.PI / 2;
    return n(Math.cos(angle) * radius) + " " + n(Math.sin(angle) * radius);
  }).join("L");
const frames: Record<string, () => string> = {
  aro: () => ring(43, 4),
  doble: () => ring(44.5, 2) + ring(39.5, 3.5),
  sol: () => `<circle r="46" fill="currentColor"/>`,
  caparazon: () =>
    `<path d="M${polygon(6, 45)}Z" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linejoin="round"/>`,
  octagono: () =>
    `<path d="M${polygon(8, 45, 0.5)}Z" fill="none" stroke="currentColor" stroke-width="4"/>`,
  // Aro de colmillos: el patrón de KIBA cerrado sobre sí mismo.
  dentado: () =>
    `<path d="M${Array.from({ length: 40 }, (_, i) => {
      const angle = (i / 40) * Math.PI * 2,
        radius = i % 2 ? 41 : 47;
      return n(Math.cos(angle) * radius) + " " + n(Math.sin(angle) * radius);
    }).join(
      "L",
    )}Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="miter"/>`,
  libre: () => "",
};
const centers: ((mark: string, cloth: string) => string)[] = [
  () => "",
  (mark) => `<circle r="6" fill="${mark}"/>`,
  (mark, cloth) =>
    `<circle r="8" fill="${mark}"/><circle r="4" fill="${cloth}"/>`,
  // Diamante del logo.
  (mark) => `<path d="M0 -10L6 0L0 10L-6 0Z" fill="${mark}"/>`,
  (mark, cloth) =>
    `<path d="M0 -11L8 6H-8Z" fill="${mark}"/><circle cy="0" r="2.4" fill="${cloth}"/>`,
];

export type Crest = {
  dye: Dye;
  motif: string;
  frame: string;
  order: number;
  /** Contenido del SVG en un lienzo de 100 × 100 centrado en el origen. */
  body: string;
};
const cache = new Map<string, Crest>();
export function crest(name: string): Crest {
  const key = normalizeName(name);
  const known = cache.get(key);
  if (known) return known;
  const random = randomFrom(key);
  const pick = <T>(list: T[]) => list[Math.floor(random() * list.length)];
  const between = (min: number, max: number) => min + random() * (max - min);

  const dye = pick(dyes);
  const names = Object.keys(motifs);
  const motif = pick(names);
  const frame = pick(Object.keys(frames));
  // Los motivos curvos no se repiten cuatro veces: formarían una cruz gamada.
  const order = pick(
    motif === "colmillo" || motif === "garra"
      ? [3, 5, 6, 8]
      : motif === "abanico"
        ? [5, 6, 8]
        : [3, 4, 5, 5, 6, 8],
  );
  const solid = frame === "sol";
  const [ink, ground] = solid ? [dye.cloth, dye.mark] : [dye.mark, dye.cloth];
  const outer = frame === "libre" ? 47 : solid ? 40 : 35;
  const inner = between(7, 12);
  // El ancho llena el sector sin pisar al vecino.
  const room = Math.sin(Math.PI / order) * (outer + inner) * 0.5;
  const width = Math.min(room * between(0.8, 0.98), 21);
  const turn = random() < 0.3 ? 180 / order : 0;
  const around = (path: string, count: number, offset: number, fill: string) =>
    Array.from(
      { length: count },
      (_, i) =>
        `<path transform="rotate(${n((360 / count) * i + offset)})" d="${path}" fill="${fill}"/>`,
    ).join("");

  let body = frames[frame]();
  // Un segundo motivo asoma entre los principales cuando sobra espacio.
  if (order <= 5 && random() < 0.75) {
    const second = pick(
      names.filter((m) => ![motif, "abanico", "garra", "colmillo"].includes(m)),
    );
    const reach = outer * between(0.74, 0.9);
    body += around(
      motifs[second](Math.min(room * 0.42, 9), n(reach * 0.55), n(reach)),
      order,
      turn + 180 / order,
      ink,
    );
  }
  body += around(motifs[motif](n(width), n(inner), outer), order, turn, ink);
  // Nervadura: recorta el motivo con el color de la tela, como un estarcido.
  if (random() < 0.55 && motif !== "cuerno")
    body += around(
      motifs.hoja(n(width * 0.24), n(inner + 5), n(outer - 7)),
      order,
      turn,
      ground,
    );
  body += pick(centers)(ink, ground);
  const result = { dye, motif, frame, order, body };
  if (cache.size > 400) cache.clear();
  cache.set(key, result);
  return result;
}
/** SVG completo, para lienzos y archivos. */
export function crestSvg(name: string, size = 200) {
  const { dye, body } = crest(name);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-50 -50 100 100" color="${dye.mark}">${body}</svg>`;
}
export const svgUrl = (svg: string) =>
  "data:image/svg+xml," + encodeURIComponent(svg);

/** El logo elegido manda. «kiba» es el valor inicial: significa que no hay logo propio. */
export const hasLogo = (logo?: string | null): logo is string =>
  !!logo && logo !== "kiba";
