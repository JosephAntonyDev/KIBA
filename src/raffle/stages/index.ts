import type { ComponentType } from "react";
import type { Mode } from "../application";
import { EliminationStage } from "./EliminationStage";
import type { StageProps } from "./stage";
import { TeamsStage } from "./TeamsStage";
import { WheelStage } from "./WheelStage";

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
    hint: "Gira y se detiene en una persona.",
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
    hint: "Reparte a todos en equipos con niveles parecidos.",
  },
};
