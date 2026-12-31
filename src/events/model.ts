export const formats = {
  cup: "Eliminación directa",
  league: "Liga",
  mixed: "Liga + eliminatorias",
  wheel: "Ruleta",
};
export type Format = keyof typeof formats;
export type Award = { name: string; prize: string; at: number };
export type Competition = {
  id: string;
  owned?: boolean;
  visibility?: "public" | "private";
  clan?: string;
  clanId?: string;
  title: string;
  game: string;
  cover: string;
  heroBans?: string[] | null;
  heroDuels?: Record<
    string,
    { a?: string[]; b?: string[]; picks?: [string, string] }
  >;
  wheelStyle?: WheelStyle;
  format: Format;
  players: string[];
  prizes: string[];
  qualifiers: number;
  plan?: import("../tournament/schedule").Plan;
  results: Record<string, string>;
  awards: Award[];
  /** Inicio previsto en milisegundos. */
  startsAt?: number | null;
  raffle?: import("../raffle/application").Raffle;
  voided?: import("../raffle/application").Voided[];
};
export type Editor = {
  event: Competition;
  save: (
    command: import("./repository").Command,
  ) => Promise<Competition | undefined>;
};
export type WheelStyle = "classic" | "forge" | "sakura" | "orbit";
