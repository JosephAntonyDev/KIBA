import { Globe2, LockKeyhole } from "lucide-react";
import type { Competition } from "./model";

const choices = [
  {
    value: "private",
    label: "Privado",
    Icon: LockKeyhole,
    hint: "Solo lo ve quien tenga el enlace que generes en Compartir. No suma al ranking.",
  },
  {
    value: "public",
    label: "Público",
    Icon: Globe2,
    hint: "Aparece en Eventos y suma al ranking del clan. Cualquiera puede ver participantes, premios y resultados, además de la página del clan con sus integrantes.",
  },
] as const;

export function readVisibility(data: FormData) {
  return data.get("visibility") === "public"
    ? ("public" as const)
    : ("private" as const);
}

export function Visibility({
  initial = "private",
}: {
  initial?: Competition["visibility"];
}) {
  return (
    <fieldset className="visibility">
      <legend>Quién puede verlo</legend>
      {choices.map(({ value, label, Icon, hint }) => (
        <label key={value}>
          <input
            type="radio"
            name="visibility"
            value={value}
            defaultChecked={initial === value}
          />
          <Icon />
          <strong>{label}</strong>
          <small>{hint}</small>
        </label>
      ))}
    </fieldset>
  );
}
