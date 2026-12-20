import type { Profile, Clan } from "./account";
import type { Snapshot } from "../shared/snapshot";
export type Settings = Omit<Profile, "clans">;
export interface Community {
  profile(): Promise<Snapshot<Settings>>;
  update(profile: Settings, revision: number): Promise<Snapshot<Settings>>;
  clans(): Promise<Snapshot<Clan>[]>;
  saveClan(clan: Clan, revision?: number): Promise<Snapshot<Clan>>;
}
