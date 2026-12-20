import { demo } from "./demo";
import type { EventStore } from "./model";
export const browserStore: EventStore = {
  load: () =>
    JSON.parse(
      localStorage.getItem(import.meta.env.VITE_KIBA_BUILD + ".events") ??
        "null",
    ) ?? demo,
  save: (events) =>
    localStorage.setItem(
      import.meta.env.VITE_KIBA_BUILD + ".events",
      JSON.stringify(events),
    ),
};
export const random32 = () => crypto.getRandomValues(new Uint32Array(1))[0];
