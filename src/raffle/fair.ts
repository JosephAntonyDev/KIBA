// Azar verificable. El servidor y el navegador ejecutan este mismo archivo.
export type Entry = { name: string; weight: number };
export type RandomSource = () => number;

const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (n) => n.toString(16).padStart(2, "0")).join("");
export async function sha256(text: string) {
  return new Uint8Array(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)),
  );
}
export const fingerprint = async (text: string) => hex(await sha256(text));

/** Enteros de 32 bits que dependen solo de la semilla, el número del navegador y el turno. */
export async function source(
  seed: string,
  nonce: string,
  turn: number,
  blocks = 64,
): Promise<RandomSource> {
  const chunks = await Promise.all(
    Array.from({ length: blocks }, (_, i) =>
      sha256([seed, nonce, turn, i].join(":")),
    ),
  );
  const words = chunks.flatMap((bytes) => {
    const view = new DataView(bytes.buffer);
    return Array.from({ length: 8 }, (_, i) => view.getUint32(i * 4));
  });
  let next = 0;
  return () => {
    if (next >= words.length) throw Error("Azar agotado");
    return words[next++];
  };
}

/** Entero uniforme en [0, max). Descarta el sobrante para no favorecer a nadie. */
export function uniform(random: RandomSource, max: number) {
  const range = 2 ** 32;
  const limit = range - (range % max);
  let value = random();
  while (value >= limit) value = random();
  return value % max;
}

export function pickWeighted(entries: Entry[], random: RandomSource) {
  const total = entries.reduce((sum, e) => sum + e.weight, 0);
  let point = uniform(random, total);
  for (const [index, entry] of entries.entries()) {
    point -= entry.weight;
    if (point < 0) return index;
  }
  throw Error("Sin participantes");
}

export function randomTeams(
  names: string[],
  count: number,
  random: RandomSource,
) {
  const order = shuffle(names, random);
  const size = order.length / count;
  return Array.from({ length: count }, (_, i) =>
    order.slice(i * size, (i + 1) * size),
  );
}

export function shuffle<T>(items: T[], random: RandomSource) {
  const next = items.slice();
  for (let i = next.length - 1; i > 0; i--) {
    const j = uniform(random, i + 1);
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

/**
 * Equipos equilibrados: ordena por nivel, forma bombos y reparte cada uno al azar.
 * De cuarenta repartos conserva el que deja los totales más parejos.
 */
export function balance(
  names: string[],
  strength: Record<string, number>,
  teams: number,
  random: RandomSource,
) {
  const power = (name: string) => strength[name] ?? 0;
  const order = shuffle(names, random).sort((a, b) => power(b) - power(a));
  let best: string[][] = [];
  let spread = Infinity;
  for (let attempt = 0; attempt < 40; attempt++) {
    const next = Array.from({ length: teams }, (): string[] => []);
    for (let i = 0; i < order.length; i += teams) {
      const seats = shuffle(
        next.map((_, team) => team),
        random,
      );
      order.slice(i, i + teams).forEach((name, j) => next[seats[j]].push(name));
    }
    const totals = next.map((team) =>
      team.reduce((sum, name) => sum + power(name), 0),
    );
    const gap = Math.max(...totals) - Math.min(...totals);
    if (gap < spread) [best, spread] = [next, gap];
  }
  return best;
}
