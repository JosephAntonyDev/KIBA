import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { identity } from "../auth/identity";
import type { Session } from "../auth/ports";
import { communityApi } from "../community/api";
import { clanApi } from "../community/clanApi";
import { invitations } from "../community/invitations";
import { eventApi } from "../events/api";
import { apiClient } from "../shared/http";
import { eventLinks } from "../sharing/api";
import { useWorkspace } from "../workspace/useWorkspace";

function connect(session: Session) {
  const http = apiClient(session);
  return {
    http,
    events: eventApi(http),
    community: communityApi(http),
    invites: invitations(http),
    clans: clanApi(http),
    links: (id: string) => eventLinks(http, id),
  };
}
export type Stores = ReturnType<typeof connect>;
type Workspace = ReturnType<typeof useWorkspace>;
export type Loaded = Extract<Workspace, { user: unknown }>;
type State = {
  /** undefined mientras se comprueba. null si no hay sesión. */
  session: Session | null | undefined;
  stores?: Stores;
  workspace: Workspace;
  account?: Loaded;
  logout: () => Promise<void>;
  error: string;
  dismiss: () => void;
};
const Context = createContext<State | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, set] = useState<Session | null>();
  const [failure, warn] = useState("");
  useEffect(() => identity.observe(set), []);
  const stores = useMemo(
    () => (session ? connect(session) : undefined),
    [session],
  );
  const workspace = useWorkspace(stores);
  const logout = useCallback(async () => {
    try {
      await identity.logout();
      location.hash = "portada";
    } catch {
      warn("No se pudo cerrar la sesión. Intenta de nuevo.");
    }
  }, []);
  const account = workspace.user ? (workspace as Loaded) : undefined;
  return (
    <Context.Provider
      value={{
        session,
        stores,
        workspace,
        account,
        logout,
        error: failure || workspace.error,
        dismiss: () => {
          warn("");
          account?.dismiss();
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useSession() {
  const value = useContext(Context);
  if (!value) throw Error("Falta el proveedor de sesión");
  return value;
}

// Último clan abierto, para que «Mi clan» lleve al que se usa.
const recent = "kiba-mi-clan";
export function rememberClan(id: string) {
  try {
    localStorage.setItem(recent, id);
  } catch {
    /* Sin almacenamiento, se usa el primero. */
  }
}
export function useMyClan() {
  const { account } = useSession();
  const clans = account?.user.clans ?? [];
  let last: string | null = null;
  try {
    last = localStorage.getItem(recent);
  } catch {
    /* Igual que arriba. */
  }
  const clan = clans.find((c) => c.id === last) ?? clans[0];
  return { clan, clans, href: clan ? "#clan/" + clan.id : "#clanes" };
}
