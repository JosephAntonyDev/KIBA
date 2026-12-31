import { useEffect, type ReactNode } from "react";
import { Action } from "../shared/Action";
import { useSession, type Loaded, type Stores } from "../app/session";
import { ChooseUsername } from "../community/Username";
import type { Session } from "./ports";
import { identity } from "./identity";
import { Access } from "./Access";

export function Loading({
  error,
  logout,
}: {
  error?: string;
  logout?: () => void;
}) {
  return (
    <main className="syncState">
      {error ? (
        <>
          <img src="/kiba.svg" alt="KIBA" width="64" />
          <p role="alert">{error}</p>
          <Action onClick={() => location.reload()}>Reintentar</Action>
          {logout && (
            <Action variant="secondary" onClick={logout}>
              Cerrar sesión
            </Action>
          )}
        </>
      ) : (
        <>
          <span className="jaw" aria-hidden="true" />
          <p role="status">Cargando tu arena…</p>
        </>
      )}
    </main>
  );
}
export type Member = { session: Session; stores: Stores; account: Loaded };
/** Páginas personales: piden sesión, cuenta cargada y nombre de usuario. */
export function Gate({
  children,
}: {
  children: (member: Member) => ReactNode;
}) {
  const { session, stores, account, workspace, error, logout } = useSession();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [session]);
  if (session === null) return <Access identity={identity} />;
  if (!session || !stores || !account)
    return (
      <Loading error={workspace.error} logout={session ? logout : undefined} />
    );
  if (!account.user.username)
    return (
      <ChooseUsername
        user={account.user}
        update={account.update}
        logout={logout}
        busy={account.busy}
        error={error}
      />
    );
  return children({ session, stores, account });
}
