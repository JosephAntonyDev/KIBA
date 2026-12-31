import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Hourglass,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  Shield,
  Trophy,
  UserPlus,
} from "lucide-react";
import { rememberClan, useMyClan, useSession } from "../app/session";
import { Cloth } from "../brand/Cloth";
import { crest } from "../brand/crest";
import { Emblem } from "../brand/Emblem";
import { coverUrl } from "../events/manage";
import { EventRow } from "../landing/EventRow";
import { seasonName } from "../ranking/api";
import { Movement, Streak } from "../ranking/Marks";
import { Action } from "../shared/Action";
import { Confirm, type Question } from "../shared/Confirm";
import { plural } from "../shared/dates";
import { EmptyState } from "../shared/EmptyState";
import { Failure, Loader } from "../shared/Feedback";
import { publicGet, useResource } from "../shared/resource";
import type { ClanPage } from "./clanApi";
import { ClanDoor } from "./ClanDoor";
import { ClanRoster } from "./ClanRoster";
import { InviteClan } from "./InviteClan";
import { Positions } from "./Positions";
import "./clan.css";

/** Página del clan. El servidor dice qué puede hacer quien la mira. */
export function ClanView({ id }: { id: string }) {
  const { session, stores, account } = useSession();
  const { clans } = useMyClan();
  const read = useMemo(
    () =>
      stores
        ? async <T,>() => (await stores.clans.page(id)) as T
        : <T,>(path: string, signal: AbortSignal) => publicGet<T>(path, signal),
    [stores, id],
  );
  const { data, error, reload } = useResource<ClanPage>(
    session === undefined ? null : "/clans/" + id + "/page",
    read,
    session?.uid ?? "",
  );
  const mine = clans.some((c) => c.id === id);
  useEffect(() => {
    if (mine) rememberClan(id);
  }, [mine, id]);
  if (!data)
    return (
      <main className="wrap">
        {error?.status === 404 ? (
          <EmptyState
            icon={Shield}
            title="Este clan no está disponible"
            description="Puede ser privado o ya no existir. Un clan se vuelve visible cuando publica su primer evento."
          >
            <Action href="#ranking" variant="secondary">
              Ver el ranking de clanes
            </Action>
          </EmptyState>
        ) : error ? (
          <Failure
            title="No pudimos abrir el clan"
            error={error}
            retry={reload}
          />
        ) : (
          <Loader label="Izando el estandarte…" />
        )}
      </main>
    );
  const { viewer, standing, totals } = data;
  const { dye } = crest(data.name);
  const agenda = [...data.live, ...data.upcoming];
  return (
    <main
      className="clanPage"
      style={
        {
          "--cloth": dye.cloth,
          "--mark": dye.mark,
          "--deep": dye.deep,
        } as React.CSSProperties
      }
    >
      <section className="clanHero">
        <img
          className="clanCover"
          src={coverUrl(data.cover ?? "dragon")}
          alt=""
        />
        <div className="wrap">
          <Cloth
            className="clanBanner"
            name={data.name}
            logo={data.logo}
            delay={0}
          />
          <div className="clanTitle">
            {mine && clans.length > 1 && (
              <nav className="clanSwitch" aria-label="Mis clanes">
                {clans.map((c) => (
                  <a
                    key={c.id}
                    href={"#clan/" + c.id}
                    title={c.name}
                    aria-current={c.id === id ? "page" : undefined}
                  >
                    <Emblem
                      name={c.name}
                      logo={c.logo}
                      size={38}
                      label={c.name}
                    />
                  </a>
                ))}
              </nav>
            )}
            <h1>{data.name}</h1>
            <p className="standing">
              {standing ? (
                <>
                  <strong>{standing.position}.º lugar</strong>
                  <Movement
                    position={standing.position}
                    previous={standing.previous}
                  />
                  <span>{plural(standing.points, "punto")}</span>
                  <Streak weeks={standing.streak} />
                </>
              ) : (
                "Sin puntos en la " +
                seasonName(data.season.id).toLowerCase() +
                "."
              )}
            </p>
            <Actions
              key={viewer.role + viewer.requested}
              clan={data}
              reload={reload}
            />
          </div>
        </div>
      </section>
      <div className="wrap clanBody">
        {!data.listed && viewer.role !== "visitor" && (
          <p className="notice">
            Solo tu clan ve esta página. Se hará pública cuando publiquen un
            evento.
          </p>
        )}
        {viewer.can.review && stores && account && (
          <ClanDoor
            clan={data}
            stores={stores}
            account={account}
            reload={reload}
          />
        )}
        <section aria-labelledby="agendaTitle">
          <h2 id="agendaTitle">Próximos eventos</h2>
          {agenda.length ? (
            <div className="eventList">
              {agenda.map((item) => (
                <EventRow key={item.id} item={item} showClan={false} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={CalendarDays}
              title="Nada en la agenda"
              description={
                viewer.can.organize
                  ? "Publica un torneo con fecha para que tu clan lo vea aquí."
                  : "Cuando el clan publique un torneo, aparecerá aquí."
              }
            />
          )}
        </section>
        <section aria-labelledby="rosterTitle">
          <h2 id="rosterTitle">{plural(data.roster.length, "integrante")}</h2>
          <ClanRoster
            clan={data}
            stores={stores}
            account={account}
            reload={reload}
          />
        </section>
        <section className="clanRecord" aria-labelledby="recordTitle">
          <h2 id="recordTitle">Lo que ha hecho el clan</h2>
          {totals.tournaments || totals.raffles ? (
            <div className="recordGrid">
              <dl>
                <div>
                  <dt>Torneos terminados</dt>
                  <dd>{totals.tournaments}</dd>
                </div>
                <div>
                  <dt>Duelos jugados</dt>
                  <dd>{totals.duels}</dd>
                </div>
                <div>
                  <dt>Personas distintas</dt>
                  <dd>{totals.players}</dd>
                </div>
                <div>
                  <dt>Sorteos completados</dt>
                  <dd>{totals.raffles}</dd>
                </div>
              </dl>
              {data.positions.length > 1 && (
                <div>
                  <h3>
                    Lugar en la {seasonName(data.season.id).toLowerCase()}
                  </h3>
                  <Positions points={data.positions} />
                </div>
              )}
            </div>
          ) : (
            <EmptyState
              icon={Trophy}
              title="Su historia empieza con el primer torneo"
              description="Las cifras salen de los eventos públicos que el clan termina. Los privados no se cuentan."
            >
              {viewer.can.organize && (
                <Action href={"#crear/clan/" + id} variant="secondary">
                  <Plus />
                  Crear evento
                </Action>
              )}
            </EmptyState>
          )}
        </section>
        {data.history.length > 0 && (
          <section aria-labelledby="historyTitle">
            <h2 id="historyTitle">Historial</h2>
            <div className="eventList">
              {data.history.map((item) => (
                <EventRow key={item.id} item={item} showClan={false} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
/** Acciones según el rol. */
function Actions({ clan, reload }: { clan: ClanPage; reload: () => void }) {
  const { session, stores, account } = useSession();
  const [busy, wait] = useState(false);
  const [error, warn] = useState("");
  const [question, ask] = useState<Question>();
  const { can, role, requested } = clan.viewer;
  async function request(send: Promise<unknown>) {
    wait(true);
    warn("");
    try {
      await send;
      reload();
    } catch (e) {
      warn(e instanceof Error ? e.message : "No se pudo enviar.");
    } finally {
      wait(false);
    }
  }
  if (!session || !stores)
    return (
      <div className="clanActions">
        <Action href={"#entrar/clan/" + clan.id}>
          <LogIn />
          Entrar para pedir unirme
        </Action>
      </div>
    );
  return (
    <>
      <div className="clanActions">
        {can.request &&
          (requested ? (
            <>
              <span className="waiting">
                <Hourglass />
                Solicitud enviada. Falta que el clan responda.
              </span>
              <button
                disabled={busy}
                onClick={() => request(stores.clans.withdraw(clan.id))}
              >
                Retirar solicitud
              </button>
            </>
          ) : (
            <Action
              disabled={busy}
              onClick={() => request(stores.clans.request(clan.id))}
            >
              <UserPlus />
              Pedir unirme
            </Action>
          ))}
        {can.organize && (
          <Action href={"#crear/clan/" + clan.id}>
            <Plus />
            Crear evento
          </Action>
        )}
        {can.invite && <InviteClan clan={clan} api={stores.invites} />}
        {can.edit && (
          <Action variant="secondary" href={"#editar-clan/" + clan.id}>
            <Pencil />
            Editar clan
          </Action>
        )}
        {can.leave && (
          <Action
            variant="danger"
            onClick={() =>
              ask({
                title: "¿Salir de " + clan.name + "?",
                detail:
                  "Dejarás de aparecer entre sus integrantes. Para volver necesitarás una invitación o que acepten tu solicitud.",
                label: "Salir del clan",
                danger: true,
                apply: async () => {
                  await stores.invites.leave(clan.id);
                  await account?.refreshClans();
                  location.hash = "clanes";
                },
              })
            }
          >
            <LogOut />
            Salir del clan
          </Action>
        )}
      </div>
      {role === "coleader" && (
        <p className="roleNote">
          Como colíder puedes crear torneos y sorteos del clan, invitar personas
          y responder solicitudes.
        </p>
      )}
      {role === "captain" && (
        <p className="roleNote">
          Como capitán puedes invitar personas y responder solicitudes.
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      <Confirm question={question} close={() => ask(undefined)} />
    </>
  );
}
