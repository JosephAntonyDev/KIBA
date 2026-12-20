export type Game = { id: string; a: string; b: string; winner?: string };
type Results = Record<string, string>;
export function standings(players: string[], results: Results) {
  const rows = players.map((name, seed) => ({
    name,
    seed,
    played: 0,
    wins: 0,
    points: 0,
  }));
  const games: Game[] = [];
  rows.forEach((a, i) =>
    rows.slice(i + 1).forEach((b) => {
      const id = "l" + i + "-" + b.seed;
      const winner = results[id];
      games.push({ id, a: a.name, b: b.name, winner });
      if (winner) {
        a.played++;
        b.played++;
        const row = a.name === winner ? a : b;
        row.wins++;
        row.points += 3;
      }
    }),
  );
  rows.sort((a, b) => b.points - a.points || a.seed - b.seed);
  return { games, rows, done: games.every((g) => g.winner) };
}

const roundNames: Record<number, string> = {
  2: "Final",
  4: "Semifinales",
  8: "Cuartos de final",
  16: "Octavos de final",
};
export function playoff(players: string[], results: Results, places = 3) {
  const rounds: { label: string; games: Game[] }[] = [];
  let pool = players,
    losers: string[] = [];
  let podium: string[] = [];
  while (pool.length > 1) {
    const size = 2 ** Math.ceil(Math.log2(pool.length));
    const byes = size - pool.length;
    const next = pool.slice(0, byes);
    const games: Game[] = [];
    for (let i = byes; i < pool.length; i += 2) {
      const id = "k" + size + "-" + i;
      const a = pool[i],
        b = pool[i + 1],
        winner = results[id];
      games.push({ id, a, b, winner });
      if (winner) {
        next.push(winner);
        if (size === 4) losers.push(winner === a ? b : a);
      }
    }
    if (places >= 3 && size === 2 && losers.length === 2)
      games.push({
        id: "bronze",
        a: losers[0],
        b: losers[1],
        winner: results.bronze,
      });
    rounds.push({ label: roundNames[size] ?? "Ronda de " + size, games });
    if (games.some((g) => !g.winner)) break;
    if (size === 2)
      podium = [
        next[0],
        pool.find((n) => n !== next[0])!,
        ...(places < 3 ? [] : losers.length === 2 ? [results.bronze] : losers),
      ];
    pool = next;
  }
  return { rounds, podium: podium.slice(0, places) };
}
