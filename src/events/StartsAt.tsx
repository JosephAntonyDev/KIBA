import { toField } from "../shared/dates";
export function StartsAt({ initial }: { initial?: number | null }) {
  return (
    <label>
      Fecha y hora (opcional)
      <input
        type="datetime-local"
        name="startsAt"
        defaultValue={toField(initial)}
      />
      <small>Se muestra en tu hora local a quien abra el evento.</small>
    </label>
  );
}
export function readStart(data: FormData) {
  const at = new Date(String(data.get("startsAt"))).getTime();
  return Number.isFinite(at) ? at : null;
}
