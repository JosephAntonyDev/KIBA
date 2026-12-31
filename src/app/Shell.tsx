import { useEffect, useRef, type ReactNode } from "react";
import { Notifications } from "../community/Notifications";
import { Footer } from "../landing/Footer";
import { useSession } from "./session";
import { Header } from "./Header";
import { TabBar } from "./TabBar";
import "./shell.css";

/** Marco común: barra superior, avisos, contenido, pie y pestañas en móvil. */
export function Shell({
  page,
  token,
  footer = false,
  children,
}: {
  page: string;
  /** Invitación abierta desde un enlace. */
  token?: string;
  footer?: boolean;
  children: ReactNode;
}) {
  const { stores, workspace, account, error, dismiss } = useSession();
  // Mientras se guarda, el contenido queda inerte y el navegador suelta el foco.
  // Al terminar vuelve a donde estaba, para no perder el lugar con el teclado.
  const busy = !!workspace.busy;
  const last = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (busy || document.activeElement !== document.body) return;
    if (last.current?.isConnected) last.current.focus({ preventScroll: true });
  }, [busy]);
  const body = (
    <div className="shell">
      <a
        className="skip"
        href="#contenido"
        onClick={(e) => {
          // El hash es la ruta: se enfoca sin cambiarlo.
          e.preventDefault();
          document.getElementById("contenido")?.focus();
        }}
      >
        Saltar al contenido
      </a>
      <Header page={page} />
      {error ? (
        <div className="syncNotice" role="alert">
          {error}
          <button onClick={() => location.reload()}>Actualizar</button>
          <button aria-label="Cerrar aviso" onClick={dismiss}>
            ×
          </button>
        </div>
      ) : (
        account?.busy && (
          <div className="syncNotice" role="status">
            Guardando…
          </div>
        )
      )}
      <div
        id="contenido"
        className="content"
        tabIndex={-1}
        inert={busy}
        onFocus={(e) => {
          last.current = e.target;
        }}
      >
        {children}
      </div>
      {footer && <Footer />}
      <TabBar page={page} />
    </div>
  );
  return stores ? (
    <Notifications
      api={stores.invites}
      token={token}
      refresh={account?.refreshClans}
    >
      {body}
    </Notifications>
  ) : (
    body
  );
}
