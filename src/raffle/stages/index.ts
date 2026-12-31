import type { ComponentType } from "react";
import type { Mode } from "../application";
import { EliminationStage } from "./EliminationStage";
import type { StageProps } from "./stage";
import { TeamsStage } from "./TeamsStage";
import { WheelStage } from "./WheelStage";
import { RaceStage } from "./RaceStage";

type Scene = {
  Stage: ComponentType<StageProps>;
  start: string;
  busy: string;
  hint: string;
};
/** Para agregar un modo: declararlo en `modes` y poner aquí su escena. */
export const scenes: Record<Mode, Scene> = {
  wheel: {
    Stage: WheelStage,
    start: "Girar ruleta",
    busy: "La ruleta está girando",
    hint: "Al primer giro, al tercero o hasta que quede uno.",
  },
  race: {
    Stage: RaceStage,
    start: "Iniciar carrera",
    busy: "Carrera en curso",
    hint: "Cada persona tiene un espíritu. Gana quien cruce primero la meta.",
  },
  elimination: {
    Stage: EliminationStage,
    start: "Empezar eliminación",
    busy: "Van cayendo nombres",
    hint: "Los nombres caen uno a uno hasta que queda quien gana.",
  },
  teams: {
    Stage: TeamsStage,
    start: "Repartir equipos",
    busy: "Repartiendo equipos",
    hint: "Forma equipos del mismo tamaño, al azar o por nivel.",
  },
};
