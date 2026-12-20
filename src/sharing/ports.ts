import type { Competition } from "../events/model";
export type ShareLinks = {
  current(): Promise<string | null>;
  enable(): Promise<string>;
  revoke(): Promise<void>;
};
export type LiveState = "live" | "connecting" | "offline" | "unavailable";
export type Subscribe = (
  token: string,
  show: (event: Competition) => void,
  status: (state: LiveState) => void,
) => () => void;
