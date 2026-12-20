import { Globe2, LockKeyhole } from "lucide-react";
import type { Competition } from "./model";
import "./visibility.css";

const choices = [
  {
    value: "private",
    label: "Privado",
    Icon: LockKeyhole,
    hint: "Solo se puede ver con el enlace que generes en Compartir.",
  },
  {
    value: "public",
    label: "Público",
    Icon: Globe2,
    hint: "Aparece en Explorar. Cualquiera puede ver los participantes, premios y resultados. Si pertenece a un clan, también se verá su perfil con todos sus integrantes.",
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
      <legend>Visibilidad del evento</legend>
      <div>
        {choices.map(({ value, label, Icon, hint }) => (
          <label key={value}>
            <Icon />
            <strong>{label}</strong>
            <input
              type="radio"
              name="visibility"
              value={value}
              defaultChecked={initial === value}
            />
            <small>{hint}</small>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
