import { demo } from "./demo";
import type { EventStore } from "./model";
export const browserStore: EventStore = {
  load: () => JSON.parse(localStorage.getItem("kiba.v1") ?? "null") ?? demo,
  save: (events) => localStorage.setItem("kiba.v1", JSON.stringify(events)),
};
export const random32 = () => crypto.getRandomValues(new Uint32Array(1))[0];
