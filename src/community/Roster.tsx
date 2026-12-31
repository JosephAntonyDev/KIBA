import { useState } from "react";
import { Check } from "lucide-react";
import { parseNames, type Clan } from "./account";
export function Roster({
  clans,
  initial,
  names,
  edit,
  onClan,
}: {
  clans: Clan[];
  initial?: string;
  names: string;
  edit: (v: string) => void;
  onClan?: (id: string) => void;
}) {
  const [id, choose] = useState(initial ?? "");
  const clan = clans.find((c) => c.id === id);
  const players = parseNames(names);
  const all = clan?.members.every((n) => players.includes(n));
  function toggle(group: string[], remove: boolean) {
    edit(
      (remove
        ? players.filter((n) => !group.includes(n))
        : [...new Set([...players, ...group])]
      ).join("\n"),
    );
  }
  return (
    <>
      <label>
        Clan
        <select
          name="clan"
          value={id}
          onChange={(e) => {
            const next = clans.find((c) => c.id === e.target.value);
            choose(e.target.value);
            onClan?.(e.target.value);
            const manual = players.filter((n) => !clan?.members.includes(n));
            edit(
              [...new Set([...(next?.members ?? []), ...manual])].join("\n"),
            );
          }}
        >
          <option value="">Sin clan</option>
          {clans.map((c) => (
            <option value={c.id} key={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      {clan && (
        <div className="roster">
          <button type="button" onClick={() => toggle(clan.members, !!all)}>
            {all ? "Quitar a todos" : "Seleccionar a todos"}
          </button>
          <div>
            {clan.members.map((n) => (
              <button
                type="button"
                key={n}
                aria-pressed={players.includes(n)}
                onClick={() => toggle([n], players.includes(n))}
              >
                {players.includes(n) && <Check />}
                {n}
              </button>
            ))}
          </div>
          <small>
            Los cambios solo afectan a este evento. Abajo puedes agregar
            invitados.
          </small>
        </div>
      )}
      <label>
        Participantes ({players.length} de 50)
        <textarea
          required
          rows={5}
          placeholder="Uno por línea o separados por comas, en orden de inscripción"
          value={names}
          onChange={(e) => edit(e.target.value)}
        />
      </label>
    </>
  );
}
