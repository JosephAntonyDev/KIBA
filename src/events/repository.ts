import type { Competition } from "./model";
import type { Draft } from "./application";
import type { Change } from "./changePlayer";
import type { Snapshot } from "../shared/snapshot";
import type { Raffle } from "../raffle/application";
import type { DrawEntry } from "../raffle/verify";

export type Command =
  | {
      kind: "hero-bans";
      input: {
        matchId: string;
        side: "a" | "b";
        bans: string[];
        a: string;
        b: string;
      };
    }
  | { kind: "edit"; event: Competition; raffle?: Options }
  | { kind: "participants"; action: Change; input: string }
  | { kind: "results"; matchId: string; winner: string }
  | { kind: "redraw"; place: number; reason: string }
  | { kind: "draw" | "undo" | "reset" };
/** Lo que se elige de un sorteo. El servidor completa el resto. */
export type Options = Pick<
  Raffle,
  "mode" | "exclude" | "weights" | "rule" | "spirit" | "palette" | "teamMethod"
>;
export interface Events {
  draws(id: string): Promise<DrawEntry[]>;
  list(): Promise<Snapshot<Competition>[]>;
  create(draft: Draft): Promise<Snapshot<Competition>>;
  change(
    id: string,
    revision: number,
    command: Command,
  ): Promise<Snapshot<Competition>>;
  remove(id: string, revision: number): Promise<void>;
}
