const day = 86400000;
const format = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("es-MX", options);
const full = format({
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});
const short = format({ day: "numeric", month: "short", year: "numeric" });
const month = format({ month: "short" });
const relative = new Intl.RelativeTimeFormat("es-MX", { numeric: "auto" });

export const dateTime = (at: number) => full.format(at);
export const date = (at: number) => short.format(at);
export const monthName = (at: number) => month.format(at).replace(".", "");
/** «hoy», «ayer», «hace 5 días» y, después de un mes, la fecha. */
export function ago(at: number, now = Date.now()) {
  const start = (time: number) => new Date(time).setHours(0, 0, 0, 0);
  const days = Math.round((start(at) - start(now)) / day);
  return Math.abs(days) > 30 ? date(at) : relative.format(days, "day");
}
/** Valor de un campo datetime-local en la hora de la persona. */
export function toField(at?: number | null) {
  if (!at) return "";
  const local = new Date(at - new Date(at).getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}
export const plural = (n: number, one: string, many = one + "s") =>
  n + " " + (n === 1 ? one : many);
