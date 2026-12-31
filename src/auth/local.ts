import type { Identity, Session } from "./ports";

// Solo para `npm run dev:local`: cada correo abre una sesión de invitado en la
// API local (AUTH_MODE=local). No llega a la compilación de producción.
type Stored = { email: string; token: string };
const key = "kiba-local";
const read = (): Record<string, string> =>
  JSON.parse(localStorage.getItem(key) ?? "{}");
const listeners = new Set<(session: Session | null) => void>();
function current(): Session | null {
  const email = localStorage.getItem(key + "-actual");
  const token = email && read()[email];
  return email && token
    ? { uid: "local:" + email, email, token: async () => token }
    : null;
}
function enter({ email, token }: Stored) {
  localStorage.setItem(key, JSON.stringify({ ...read(), [email]: token }));
  localStorage.setItem(key + "-actual", email);
  const session = current();
  listeners.forEach((notify) => notify(session));
}
async function open(email: string) {
  const known = read()[email];
  if (known) return enter({ email, token: known });
  const response = await fetch("/v1/sessions", { method: "POST" });
  if (!response.ok) throw Error("La API local no responde.");
  enter({ email, token: (await response.json()).token });
}
export const local: Identity = {
  observe(listener) {
    listeners.add(listener);
    queueMicrotask(() => listeners.has(listener) && listener(current()));
    return () => void listeners.delete(listener);
  },
  google: () => open("invitado@kiba.test"),
  login: open,
  register: open,
  recover: async () => {},
  async logout() {
    localStorage.removeItem(key + "-actual");
    listeners.forEach((notify) => notify(null));
  },
};
