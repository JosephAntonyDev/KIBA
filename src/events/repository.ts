import type { Competition } from "./model";
import type { Draft } from "./application";
import type { Change } from "./changePlayer";
import type { Snapshot } from "../shared/snapshot";

export type Command =
  | { kind: "edit"; event: Competition }
  | { kind: "participants"; action: Change; input: string }
  | { kind: "results"; matchId: string; winner: string }
  | { kind: "draw" | "undo" | "reset" };
export interface Events {
  list(): Promise<Snapshot<Competition>[]>;
  create(draft: Draft): Promise<Snapshot<Competition>>;
  change(
    id: string,
    revision: number,
    command: Command,
  ): Promise<Snapshot<Competition>>;
  remove(id: string, revision: number): Promise<void>;
}
