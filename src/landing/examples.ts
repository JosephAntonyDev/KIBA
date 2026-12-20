import { demo } from "../events/demo";
import type { Competition } from "../events/model";
import { tournament } from "../tournament/application";

// Keep examples independent of private events and of the organizer's workspace.
export function buildExamples(): Competition[] {
  const cup = {
    ...demo[1],
    owned: false,
    results: {
      "k8-0": "Akira",
      "k8-2": "Blaze",
      "k8-4": "Yuki",
      "k8-6": "Sora",
      "k4-0": "Blaze",
    },
  };
  const league = { ...demo[3], owned: false };
  const played = tournament(league).league!.games.slice(0, 8);
  league.results = Object.fromEntries(
    played.map((game, i) => [game.id, i % 3 ? game.a : game.b]),
  );
  const raffle = {
    ...demo[2],
    owned: false,
    awards: [{ name: "Akira", prize: demo[2].prizes[0], at: 0 }],
  };
  return [cup, league, raffle];
}
export const examples = buildExamples();
export function exampleFor(id: string) {
  return examples.find((e) => e.id === id);
}
