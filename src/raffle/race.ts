import { randomFrom } from "../brand/crest";
import type { Outcome } from "./outcome";

// Each stretch has an independent pace. The final stretch respects the saved draw.
export function racePaths({ pool, key, winner }: Outcome) {
  const random = randomFrom(key);
  return pool.map(({ name }) => [
    0,
    ...Array.from({ length: 7 }, (_, i) => (i + 0.08 + random() * 0.94) / 8.3),
    name === winner ? 1 : 0.85 + random() * 0.045,
  ]);
}
export function position(path: number[], t: number) {
  const part = t * (path.length - 1);
  const i = Math.min(path.length - 2, Math.floor(part));
  const f = part - i;
  return path[i] + (path[i + 1] - path[i]) * f;
}
