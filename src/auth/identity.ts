import type { Identity } from "./ports";

// Firebase pesa más que el resto de la web. Se carga aparte para que las
// páginas públicas aparezcan sin esperarlo.
const source: () => Promise<Identity> =
  import.meta.env.MODE === "invitado"
    ? async () => (await import("./local")).local
    : async () => (await import("./firebase")).firebase;
let loaded: Promise<Identity> | undefined;
const load = () => (loaded ??= source());

export const identity: Identity = {
  observe(listener) {
    let active = true;
    let stop = () => {};
    load().then(
      (real) => {
        if (active) stop = real.observe(listener);
      },
      () => {
        loaded = undefined;
        if (active) listener(null);
      },
    );
    return () => {
      active = false;
      stop();
    };
  },
  google: async () => (await load()).google(),
  login: async (email, password) => (await load()).login(email, password),
  register: async (email, password) => (await load()).register(email, password),
  recover: async (email) => (await load()).recover(email),
  logout: async () => (await load()).logout(),
};
