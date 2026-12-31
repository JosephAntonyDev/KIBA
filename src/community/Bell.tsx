import { useRef, useState } from "react";
import { Bell, X, Swords, ChevronRight } from "lucide-react";
import { useInbox } from "./Notifications";
import { Inbox } from "./Inbox";
import "./bell.css";

export function NotificationBell() {
  const [open, toggle] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const { items, reload, clear, turns, refreshTurns, turnError } = useInbox();
  const count = items.length + turns.length;
  return (
    <>
      <button
        className="bell"
        aria-label={
          "Notificaciones" + (count ? ", " + count + " pendientes" : "")
        }
        aria-haspopup="dialog"
        onClick={() => {
          clear();
          toggle(true);
          dialog.current?.showModal();
          void reload();
          void refreshTurns();
        }}
      >
        <Bell />
        {count > 0 && <span>{count > 99 ? "99+" : count}</span>}
      </button>
      <dialog
        className="notifications"
        aria-label="Notificaciones"
        ref={dialog}
        onClose={() => toggle(false)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div>
          <div className="spread">
            <h3>Notificaciones</h3>
            <button
              aria-label="Cerrar notificaciones"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          {open && (
            <>
              {turnError && (
                <button onClick={refreshTurns}>
                  Reintentar carga de duelos
                </button>
              )}
              {turns.map((t) => (
                <a
                  className="turnNotice"
                  key={t.id}
                  href={"#duelo/" + t.id + "/" + t.game.id}
                  onClick={() => dialog.current?.close()}
                >
                  <Swords />
                  <span>
                    <strong>
                      Te toca contra {t.game[t.side === "a" ? "b" : "a"]}
                    </strong>
                    <small>
                      {t.title} · {t.stage}
                    </small>
                    {t.heroBans && (
                      <b>
                        {t.duel?.picks
                          ? "Héroes asignados"
                          : t.duel?.[t.side]
                            ? "Esperando al rival"
                            : "Bloquear héroes"}
                      </b>
                    )}
                  </span>
                  <ChevronRight />
                </a>
              ))}
              <Inbox compact />
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
