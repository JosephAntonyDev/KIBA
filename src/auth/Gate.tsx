import { useEffect, useState, type ReactNode } from "react";
import type { Identity, Session } from "./ports";
import { Access } from "./Access";
import { Action } from "../shared/Action";
export function Loading({
  error,
  logout,
}: {
  error?: string;
  logout?: () => void;
}) {
  return (
    <main className="syncState">
      <img src="/kiba.svg" alt="KIBA" />
      {error ? (
        <>
          <p role="alert">{error}</p>
          <Action onClick={() => location.reload()}>Reintentar</Action>
          <Action variant="secondary" onClick={logout}>
            Cerrar sesión
          </Action>
        </>
      ) : (
        <p role="status">Cargando tu arena…</p>
      )}
    </main>
  );
}
export function Gate({
  identity,
  children,
}: {
  identity: Identity;
  children: (s: Session) => ReactNode;
}) {
  const [session, set] = useState<Session | null>();
  useEffect(() => {
    window.scrollTo(0, 0);
    return identity.observe(set);
  }, [identity]);
  if (session === undefined) return <Loading />;
  return session ? children(session) : <Access identity={identity} />;
}
