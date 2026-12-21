import { useRef, useState } from "react";
import { Bell, X } from "lucide-react";
import { useInbox } from "./Notifications";
import { Inbox } from "./Inbox";
import "./bell.css";

export function NotificationBell() {
  const [open, toggle] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const { items, reload, clear } = useInbox();
  const count = items.length;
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
          {open && <Inbox compact />}
        </div>
      </dialog>
    </>
  );
}
