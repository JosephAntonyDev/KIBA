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

function Rank({ role }: { role: Seat["role"] }) {
  const count = role === "leader" ? 3 : role === "coleader" ? 2 : 1;
  return (
    <span className={"rank " + role}>
      {role === "captain" ? (
        <Shield />
      ) : (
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
      )}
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
function SeatPerson({ seat: s }: { seat: Seat }) {
  const info = (
    <>
      <Portrait name={s.name} avatar={s.avatar} size={52} />
      <span>
        <strong>
          {s.name}
          {s.self && <span> (tú)</span>}
        </strong>
        <small>{record(s)}</small>
      </span>
    </>
  );
  return s.username ? (
    <a
      className="seatPerson"
      aria-label={"Ver perfil de " + s.name}
      href={s.self ? "#perfil" : "#usuario/" + s.username}
    >
      {info}
    </a>
  ) : (
    <div className="seatPerson">{info}</div>
  );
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
            <SeatPerson seat={s} />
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
                  {(["coleader", "captain", "member"] as const)
                    .filter((role) => role !== seat.role)
                    .map((role) => {
                      const label =
                        role === "member"
                          ? "Volver a integrante"
                          : role === "coleader"
                            ? "Hacer colíder"
                            : "Hacer capitán";
                      return (
                        <button
                          key={role}
                          onClick={() =>
                            ask({
                              title:
                                "¿Cambiar el rol de " +
                                seat.name +
                                " a " +
                                roleNames[role].toLowerCase() +
                                "?",
                              detail:
                                role === "coleader"
                                  ? "Podrá crear torneos y sorteos para el clan, invitar personas y responder solicitudes."
                                  : role === "captain"
                                    ? "Podrá invitar personas y responder solicitudes. No podrá crear eventos para el clan."
                                    : "Perderá los permisos del rol actual. Conservará los eventos que creó.",
                              label,
                              apply: () =>
                                done(
                                  stores.clans.setRole(clan.id, seat.id!, role),
                                ),
                            })
                          }
                        >
                          {role === "coleader" ? <ChevronsUp /> : <Shield />}
                          {label}
                        </button>
                      );
                    })}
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
