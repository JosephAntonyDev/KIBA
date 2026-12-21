import { useRef, useState } from "react";
import { Users, LogOut, X } from "lucide-react";
import { Action } from "../shared/Action";
import type { Invitations, AccessEntry } from "./invitations";
import type { Clan } from "./account";
import "./clanActions.css";

type Props = {
  api: Invitations;
  clan: Clan;
  refresh: () => Promise<unknown>;
  saveClan: (c: Clan) => Promise<boolean | undefined>;
};
type Confirmation = {
  title: string;
  detail: string;
  label: string;
  apply: () => Promise<unknown>;
};

export function ClanActions({ api, clan, refresh, saveClan }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [rows, set] = useState<AccessEntry[]>([]);
  const [busy, wait] = useState(false);
  const [error, warn] = useState("");
  const [confirm, ask] = useState<Confirmation>();
  const pending = rows.filter((row) => row.kind !== "member");
  const linked = rows.filter((row) => row.kind === "member");
  const manual = clan.members.filter((n) => !clan.linked?.includes(n));
  async function run(task: () => Promise<void>) {
    wait(true);
    warn("");
    try {
      await task();
    } catch (e) {
      warn(e instanceof Error ? e.message : "No se pudo actualizar el clan.");
    } finally {
      wait(false);
    }
  }
  function open() {
    warn("");
    set([]);
    ask(undefined);
    if (clan.joined)
      ask({
        title: "¿Salir de " + clan.name + "?",
        detail:
          "El clan desaparecerá de Mis clanes. Para volver necesitarás una invitación.",
        label: "Salir del clan",
        apply: () => api.leave(clan.id),
      });
    else
      void run(async () => {
        await refresh();
        set(await api.access(clan.id));
      });
    dialog.current?.showModal();
  }
  async function submit() {
    if (!confirm) return;
    await run(async () => {
      const result = await confirm.apply();
      if (result === false)
        throw Error(
          "No se pudo guardar. Actualiza la lista y vuelve a intentarlo.",
        );
      ask(undefined);
      if (clan.joined) {
        dialog.current?.close();
        await refresh();
        return;
      }
      await refresh();
      set(await api.access(clan.id));
    });
  }
  return (
    <>
      <div className="clanAdmin">
        {clan.joined ? (
          <>
            <strong>Integrante</strong>
            <Action variant="danger" onClick={open}>
              <LogOut />
              Salir del clan
            </Action>
          </>
        ) : (
          <Action variant="secondary" onClick={open}>
            <Users />
            Integrantes e invitaciones
          </Action>
        )}
      </div>
      <dialog
        className="clanDialog"
        ref={dialog}
        aria-label={clan.joined ? "Salir del clan" : "Administrar integrantes"}
      >
        <div className="spread">
          <h3>{clan.name}</h3>
          <button aria-label="Cerrar" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        {confirm ? (
          <div className="confirmClan">
            <h3>{confirm.title}</h3>
            <p>{confirm.detail}</p>
            <div className="line">
              <button
                disabled={busy}
                onClick={() =>
                  clan.joined ? dialog.current?.close() : ask(undefined)
                }
              >
                Cancelar
              </button>
              <Action variant="danger" disabled={busy} onClick={submit}>
                {confirm.label}
              </Action>
            </div>
          </div>
        ) : busy ? (
          <p role="status">Actualizando…</p>
        ) : (
          <>
            <h4>Invitaciones pendientes · {pending.length}</h4>
            {!pending.length && <p>No hay invitaciones pendientes.</p>}
            {pending.map((row) => {
              const name =
                row.kind === "link" ? "Enlace de WhatsApp" : "@" + row.username;
              return (
                <div className="accessRow" key={row.id}>
                  <div>
                    <strong>{name}</strong>
                    <small>
                      Vence el{" "}
                      {new Date(row.expires).toLocaleDateString("es-MX")}
                    </small>
                  </div>
                  <button
                    onClick={() =>
                      ask({
                        title: "¿Cancelar la invitación?",
                        detail:
                          name +
                          " dejará de estar disponible. Los integrantes actuales conservarán su acceso.",
                        label: "Sí, cancelar",
                        apply: () => api.cancel(clan.id, row.id),
                      })
                    }
                  >
                    Cancelar
                  </button>
                </div>
              );
            })}
            <h4>Integrantes · {manual.length + linked.length}</h4>
            {linked.map((row) => (
              <div className="accessRow" key={row.id}>
                <span>@{row.username}</span>
                <button
                  onClick={() =>
                    ask({
                      title: "¿Expulsar a @" + row.username + "?",
                      detail:
                        "Podrá volver si le envías una nueva invitación personal. El enlace del grupo seguirá funcionando para los demás.",
                      label: "Expulsar",
                      apply: () => api.kick(clan.id, row.id),
                    })
                  }
                >
                  Expulsar
                </button>
              </div>
            ))}
            {manual.map((name) => (
              <div className="accessRow" key={name}>
                <div>
                  {name}
                  <small>Agregado a mano</small>
                </div>
                <button
                  onClick={() =>
                    ask({
                      title: "¿Quitar a " + name + "?",
                      detail:
                        "Se quitará de la lista del clan. Los eventos existentes conservarán sus participantes.",
                      label: "Quitar",
                      apply: async () =>
                        !!(await saveClan({
                          id: clan.id,
                          name: clan.name,
                          logo: clan.logo,
                          cover: clan.cover,
                          members: manual.filter((n) => n !== name),
                        })),
                    })
                  }
                >
                  Quitar
                </button>
              </div>
            ))}
          </>
        )}
      </dialog>
    </>
  );
}
