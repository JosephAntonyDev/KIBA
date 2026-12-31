import type { Entry } from "./fair";

/**
 * Giro que frena por roce. El ángulo recorrido es θ(t) = Θ·(1 − (1 − t/T)^p):
 * arranca rápido y pierde velocidad de forma continua, sin rebotes ni saltos.
 */
export const friction = 2.7;
export const travel = (progress: number) => 1 - (1 - progress) ** friction;
/** Momento, de 0 a 1, en que se ha recorrido esa parte del giro. */
export const arrival = (part: number) => 1 - (1 - part) ** (1 / friction);

export type Slice = Entry & { from: number; to: number };
/** Porciones en grados, proporcionales a los boletos de cada persona. */
export function slices(pool: Entry[]): Slice[] {
  const total = pool.reduce((sum, e) => sum + e.weight, 0);
  let from = 0;
  return pool.map((entry) => {
    const start = from;
    from += (entry.weight / total) * 360;
    return { ...entry, from: start, to: from };
  });
}
/** Clavos del borde: uno por división y más si hay pocas porciones. */
export function pegs(parts: Slice[]) {
  return parts.flatMap(({ from, to }) => {
    const count = Math.max(1, Math.round((to - from) / 30));
    return Array.from(
      { length: count },
      (_, i) => from + ((to - from) * i) / count,
    );
  });
}
/**
 * Giro que termina en la porción ya decidida. `chance` va de 0 a 1 y solo
 * elige en qué parte de esa porción se detiene.
 */
export function spinTo(part: Slice, turns: number, chance: number) {
  const stop = part.from + (part.to - part.from) * (0.12 + chance * 0.76);
  return 360 * turns - stop;
}
/** Instantes, de 0 a 1, en que un clavo pasa bajo la aguja. */
export function crossings(marks: number[], rotation: number) {
  const times: number[] = [];
  for (let turn = 0; turn * 360 <= rotation + 360; turn++)
    for (const mark of marks) {
      const angle = turn * 360 - mark;
      if (angle > 0 && angle < rotation) times.push(arrival(angle / rotation));
    }
  return times.sort((a, b) => a - b);
}
/** Pausas antes de cada caída: rápidas al principio y largas al final. */
export function eliminationTimes(count: number) {
  const gaps = Array.from({ length: count }, (_, i) =>
    Math.max(count > 24 ? 75 : 130, 1500 * 0.66 ** (count - 1 - i)),
  );
  let at = 500;
  return gaps.map((gap) => (at += gap));
}
