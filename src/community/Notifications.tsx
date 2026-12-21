import {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import type { Invitation, Invitations } from "./invitations";

function useInvitations(
  api: Invitations,
  token?: string,
  refresh?: () => Promise<unknown>,
) {
  const [items, set] = useState<Invitation[]>([]);
  const [message, say] = useState("");
  const [error, warn] = useState("");
  const [loading, load] = useState(true);
  const [busy, wait] = useState(false);
  const version = useRef(0);
  const lock = useRef(false);
  const reload = useCallback(async () => {
    if (lock.current || document.hidden) return;
    const request = ++version.current;
    try {
      const rows = await api.list(token);
      if (request !== version.current) return;
      set(rows);
      warn("");
    } catch {
      if (request === version.current)
        warn("No se pudieron actualizar las invitaciones.");
    } finally {
      if (request === version.current) load(false);
    }
  }, [api, token]);
  useEffect(() => {
    say("");
    set([]);
    load(true);
    void reload();
    const interval = window.setInterval(reload, 30000);
    document.addEventListener("visibilitychange", reload);
    return () => {
      version.current++;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", reload);
    };
  }, [reload]);
  async function respond(item: Invitation, join: boolean) {
    if (lock.current) return;
    lock.current = true;
    ++version.current;
    wait(true);
    try {
      if (join) await api.accept(item.token);
      else await api.decline(item.token);
      set((rows) =>
        rows.filter((row) =>
          join ? row.clan !== item.clan : row.token !== item.token,
        ),
      );
      say(
        join
          ? "Ya formas parte de " + item.name + "."
          : "Invitación rechazada.",
      );
      if (join) await refresh?.();
    } catch (e) {
      say(e instanceof Error ? e.message : "Intenta de nuevo.");
    } finally {
      lock.current = false;
      wait(false);
      void reload();
    }
  }
  return {
    items,
    token,
    loading,
    busy,
    message,
    error,
    respond,
    reload,
    clear: () => say(""),
  };
}
const Context = createContext<ReturnType<typeof useInvitations> | null>(null);
export function useInbox() {
  const value = useContext(Context);
  if (!value) throw Error("Falta el proveedor de invitaciones");
  return value;
}
export function Notifications({
  api,
  token,
  refresh,
  children,
}: {
  api: Invitations;
  token?: string;
  refresh?: () => Promise<unknown>;
  children: ReactNode;
}) {
  const value = useInvitations(api, token, refresh);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
