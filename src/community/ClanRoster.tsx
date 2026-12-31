import { useRef, useState } from "react";
import {
  ChevronsUp,
  Crown,
  Settings2,
  Shield,
  UserMinus,
  X,
} from "lucide-react";
import type { Loaded, Stores } from "../app/session";
import { teethPath } from "../brand/pattern";
import { Confirm, type Question } from "../shared/Confirm";
import { plural } from "../shared/dates";
import { roleNames, type ClanPage, type Seat } from "./clanApi";
import { Portrait } from "./Portrait";

/** Rango en colmillos: tres para quien lidera, dos para capitanes, uno para el resto. */
function Rank({ role }: { role: Seat["role"] }) {
  const count = role === "leader" ? 3 : role === "captain" ? 2 : 1;
  return (
    <span className={"rank " + role}>
      <svg
        viewBox={"0 0 " + count * 28 + " 20"}
        width={count * 12}
        aria-hidden="true"
      >
        {Array.from({ length: count }, (_, i) => (
          <path
            key={i}
            d={teethPath}
            transform={"translate(" + i * 28 + " 0)"}
            fill="currentColor"
          />
        ))}
      </svg>
      {roleNames[role]}
    </span>
  );
}
function record({ tournaments, wins, titles, podiums }: Seat) {
  if (!tournaments) return "Aún sin torneos públicos";
  return [
    plural(tournaments, "torneo"),
    plural(wins, "victoria"),
    titles ? plural(titles, "título") : podiums ? plural(podiums, "podio") : "",
  ]
    .filter(Boolean)
    .join(", ");
}
export function ClanRoster({
  clan,
  stores,
  account,
  reload,
}: {
  clan: ClanPage;
  stores?: Stores;
  account?: Loaded;
  reload: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [seat, choose] = useState<Seat>();
  const [question, ask] = useState<Question>();
  const manage = clan.viewer.can.manage && stores && account;
  const done = async (change: Promise<unknown>) => {
    await change;
    dialog.current?.close();
    reload();
    await account?.refreshClans();
  };
  /** Quien se agregó a mano no tiene cuenta: se quita de la lista del clan. */
  async function drop(name: string) {
    const own = account?.user.clans.find((c) => c.id === clan.id);
    if (!own) throw Error("Actualiza la página y vuelve a intentarlo.");
    const saved = await account!.saveClan({
      id: own.id,
      name: own.name,
      logo: own.logo,
      cover: own.cover,
      members: own.members.filter(
        (n) => !own.linked?.includes(n) && n !== name,
      ),
    });
    if (!saved) throw Error("No se pudo guardar. Vuelve a intentarlo.");
  }
  return (
    <>
      <ul className="seats">
        {clan.roster.map((s) => (
          <li key={s.name} className={s.self ? "seat self" : "seat"}>
            <Portrait name={s.name} avatar={s.avatar} size={52} />
            <div>
              <strong>
                {s.name}
                {s.self && <span> (tú)</span>}
              </strong>
              <small>{record(s)}</small>
            </div>
            <Rank role={s.role} />
            {manage && s.role !== "leader" && (
              <button
                aria-label={"Administrar a " + s.name}
                onClick={() => {
                  choose(s);
                  dialog.current?.showModal();
                }}
              >
                <Settings2 />
              </button>
            )}
          </li>
        ))}
      </ul>
      {manage && (
        <dialog ref={dialog} aria-label={"Administrar a " + (seat?.name ?? "")}>
          {seat && (
            <div className="seatActions">
              <div className="spread">
                <h3>{seat.name}</h3>
                <button
                  aria-label="Cerrar"
                  onClick={() => dialog.current?.close()}
                >
                  <X />
                </button>
              </div>
              {!seat.id && (
                <p>
                  Lo agregaste a mano y no tiene cuenta vinculada. Invítalo para
                  que pueda tener un rol.
                </p>
              )}
              {seat.id && (
                <>
                  <button
                    onClick={() =>
                      ask({
                        title:
                          seat.role === "captain"
                            ? "¿Quitar la capitanía a " + seat.name + "?"
                            : "¿Hacer capitán a " + seat.name + "?",
                        detail:
                          seat.role === "captain"
                            ? "Seguirá en el clan como integrante."
                            : "Podrá invitar personas y aceptar solicitudes. No podrá editar ni eliminar nada.",
                        label:
                          seat.role === "captain"
                            ? "Quitar capitanía"
                            : "Hacer capitán",
                        apply: () =>
                          done(
                            stores.clans.setRole(
                              clan.id,
                              seat.id!,
                              seat.role === "captain" ? "member" : "captain",
                            ),
                          ),
                      })
                    }
                  >
                    {seat.role === "captain" ? <Shield /> : <ChevronsUp />}
                    {seat.role === "captain"
                      ? "Quitar capitanía"
                      : "Hacer capitán"}
                  </button>
                  <button
                    onClick={() =>
                      ask({
                        title: "¿Traspasar el clan a " + seat.name + "?",
                        detail:
                          "Tendrá el control completo de " +
                          clan.name +
                          " y tú quedarás como integrante. Solo esa persona podrá devolvértelo.",
                        label: "Traspasar liderazgo",
                        danger: true,
                        apply: () =>
                          done(stores.clans.transfer(clan.id, seat.id!)),
                      })
                    }
                  >
                    <Crown />
                    Traspasar liderazgo
                  </button>
                </>
              )}
              <button
                className="removeSeat"
                onClick={() =>
                  ask({
                    title: "¿Quitar a " + seat.name + " del clan?",
                    detail: seat.id
                      ? "Podrá volver si le envías otra invitación personal. Los eventos existentes conservan sus participantes."
                      : "Se quitará de la lista. Los eventos existentes conservan sus participantes.",
                    label: "Quitar del clan",
                    danger: true,
                    apply: () =>
                      done(
                        seat.id
                          ? stores.invites.kick(clan.id, seat.id)
                          : drop(seat.name),
                      ),
                  })
                }
              >
                <UserMinus />
                Quitar del clan
              </button>
            </div>
          )}
        </dialog>
      )}
      <Confirm question={question} close={() => ask(undefined)} />
    </>
  );
}
