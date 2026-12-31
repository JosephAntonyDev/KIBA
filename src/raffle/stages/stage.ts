import type { Entry } from "../fair";
import type { Outcome } from "../outcome";

/**
 * Una animación de sorteo. Recibe el resultado ya decidido y avisa al terminar.
 * No puede elegir ni cambiar a nadie.
 */
export type StageProps = Pick<
  import("../application").Raffle,
  "rule" | "spirit" | "palette"
> & {
  wheelStyle?: import("../../events/model").WheelStyle;
  /** Participantes que se muestran en reposo. */
  pool: Entry[];
  /** Equipos o premios por repartir. */
  prizes: string[];
  /** Llega cuando el resultado ya está guardado. */
  outcome?: Outcome;
  audible: boolean;
  done: () => void;
};
