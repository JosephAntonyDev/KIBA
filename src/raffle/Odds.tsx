import type { Entry } from "./fair";
const percent = new Intl.NumberFormat("es-MX", {
  style: "percent",
  maximumFractionDigits: 1,
});
/** Probabilidades de cada persona, a la vista de cualquiera. */
export function Odds({ pool }: { pool: Entry[] }) {
  const total = pool.reduce((sum, e) => sum + e.weight, 0);
  const even = pool.every((e) => e.weight === pool[0]?.weight);
  if (!pool.length) return null;
  return (
    <details className="odds">
      <summary>
        {even
          ? "Todos tienen la misma probabilidad: " +
            percent.format(1 / pool.length)
          : "Ver la probabilidad de cada quien"}
      </summary>
      <table>
        <thead>
          <tr>
            <th scope="col">Participante</th>
            <th scope="col">Boletos</th>
            <th scope="col">Probabilidad</th>
          </tr>
        </thead>
        <tbody>
          {pool.map((e) => (
            <tr key={e.name}>
              <td>{e.name}</td>
              <td>{e.weight}</td>
              <td>{percent.format(e.weight / total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
