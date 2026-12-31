// Reglas del ranking. Cambiar los puntos aquí basta: todo se calcula desde los resultados.
export const points = { duel: 3, tournament: 10 };

export type Finished = {
  clan: string;
  game: string;
  at: number;
  duels: number;
  players: string[];
};
export type Standing = {
  clan: string;
  position: number;
  /** Posición de hace siete días. Null si aún no figuraba. */
  previous: number | null;
  points: number;
  duels: number;
  tournaments: number;
  players: number;
  /** Semanas seguidas con al menos un torneo terminado. */
  streak: number;
  last: number;
};

const day = 86400000;
export const week = 7 * day;
// Centro de México, sin horario de verano desde 2022.
const offset = -6 * 3600000;

export type Season = { id: string; from: number; to: number };
export function season(at: number): Season {
  const date = new Date(at + offset);
  const year = date.getUTCFullYear(),
    quarter = Math.floor(date.getUTCMonth() / 3);
  return seasonOf(year, quarter);
}
function seasonOf(year: number, quarter: number): Season {
  return {
    id: year + "-T" + (quarter + 1),
    from: Date.UTC(year, quarter * 3) - offset,
    to: Date.UTC(year, quarter * 3 + 3) - offset,
  };
}
export function parseSeason(id: string) {
  const match = /^(20\d\d)-T([1-4])$/.exec(id);
  return match ? seasonOf(+match[1], +match[2] - 1) : undefined;
}

// Los lunes abren semana. 1970-01-05 fue lunes.
export const weekIndex = (at: number) =>
  Math.floor((at + offset - 4 * day) / week);

function table(rows: Finished[], until: number) {
  const clans = new Map<
    string,
    {
      points: number;
      duels: number;
      tournaments: number;
      names: Set<string>;
      last: number;
    }
  >();
  for (const row of rows) {
    if (row.at > until) continue;
    const entry = clans.get(row.clan) ?? {
      points: 0,
      duels: 0,
      tournaments: 0,
      names: new Set<string>(),
      last: 0,
    };
    entry.points += row.duels * points.duel + points.tournament;
    entry.duels += row.duels;
    entry.tournaments++;
    for (const name of row.players) entry.names.add(name.toLowerCase());
    entry.last = Math.max(entry.last, row.at);
    clans.set(row.clan, entry);
  }
  return [...clans].sort(
    ([idA, a], [idB, b]) =>
      b.points - a.points ||
      b.tournaments - a.tournaments ||
      b.names.size - a.names.size ||
      a.last - b.last ||
      (idA < idB ? -1 : 1),
  );
}

function streak(weeks: Set<number>, now: number) {
  let current = weekIndex(now);
  // La semana en curso todavía puede sumar: no corta la racha.
  if (!weeks.has(current)) current--;
  let count = 0;
  while (weeks.has(current - count)) count++;
  return count;
}

/** `rows` ya filtradas por temporada y juego. `now` se limita al cierre de la temporada. */
export function ranking(rows: Finished[], now: number): Standing[] {
  const before = new Map(
    table(rows, now - week).map(([clan], i) => [clan, i + 1]),
  );
  const weeks = new Map<string, Set<number>>();
  for (const { clan, at } of rows)
    if (at <= now)
      weeks.set(clan, (weeks.get(clan) ?? new Set()).add(weekIndex(at)));
  return table(rows, now).map(([clan, entry], i) => ({
    clan,
    position: i + 1,
    previous: before.get(clan) ?? null,
    points: entry.points,
    duels: entry.duels,
    tournaments: entry.tournaments,
    players: entry.names.size,
    streak: streak(weeks.get(clan)!, now),
    last: entry.last,
  }));
}

/** Posición del clan al cierre de cada semana, desde su primer resultado. */
export function positions(rows: Finished[], clan: string, now: number) {
  const first = Math.min(
    ...rows.filter((r) => r.clan === clan).map((r) => r.at),
  );
  if (!Number.isFinite(first)) return [];
  const history: { at: number; position: number }[] = [];
  const start = weekIndex(first);
  for (let w = start; w <= weekIndex(now); w++) {
    const close = Math.min((w + 1) * week + 4 * day - offset - 1, now);
    const position = table(rows, close).findIndex(([id]) => id === clan) + 1;
    if (position) history.push({ at: close, position });
  }
  return history;
}

export type Played = {
  players: string[];
  results: Record<string, string>;
  awards: { name: string }[];
};
export type PlayerStats = {
  name: string;
  wins: number;
  titles: number;
  podiums: number;
  tournaments: number;
};
/** Suma por nombre, sin distinguir mayúsculas. Conserva la última forma escrita. */
export function playerStats(events: Played[]): PlayerStats[] {
  const stats = new Map<string, PlayerStats>();
  for (const { players, results, awards } of events) {
    for (const name of players) {
      const key = name.toLowerCase();
      const entry = stats.get(key) ?? {
        name,
        wins: 0,
        titles: 0,
        podiums: 0,
        tournaments: 0,
      };
      entry.name = name;
      entry.tournaments++;
      entry.wins += Object.values(results).filter((n) => n === name).length;
      const place = awards.findIndex((a) => a.name === name);
      if (place === 0) entry.titles++;
      if (place >= 0 && place < 3) entry.podiums++;
      stats.set(key, entry);
    }
  }
  return [...stats.values()].sort(
    (a, b) =>
      b.titles - a.titles ||
      b.wins - a.wins ||
      b.podiums - a.podiums ||
      a.tournaments - b.tournaments ||
      a.name.localeCompare(b.name, "es"),
  );
}
