import { useEffect, useState } from "react";
import { Loader } from "../shared/Feedback";
import { Pencil, SearchX } from "lucide-react";
import { ClanForm } from "../community/ClanForm";
import { MyClans } from "../community/MyClans";
import { Profile } from "../community/Profile";
import type { Member } from "../auth/Gate";
import { Banner } from "../events/Banner";
import { Create } from "../events/Create";
import { Edit } from "../events/Edit";
import { EventClan } from "../events/EventClan";
import { History } from "../events/History";
import { Home } from "../events/Home";
import { Participants } from "../events/Participants";
import type { Command } from "../events/repository";
import { Raffle } from "../raffle/Raffle";
import { Action, Back } from "../shared/Action";
import { EmptyState } from "../shared/EmptyState";
import { SoundButton } from "../shared/SoundButton";
import { Share } from "../sharing/Share";
import { MyDuel } from "../tournament/MyDuel";
import { Board } from "../tournament/Board";
import { useSession } from "./session";

export const personalPages = [
  "duelo",
  "inicio",
  "torneos",
  "sorteos",
  "historial",
  "perfil",
  "ajustes",
  "clanes",
  "nuevo-clan",
  "editar-clan",
  "crear",
  "editar",
  "participantes",
  "evento",
];
function Missing({ what }: { what: string }) {
  return (
    <main className="wrap">
      <EmptyState
        icon={SearchX}
        title={"No encontramos " + what}
        description="Puede que se haya eliminado o que pertenezca a otra cuenta."
      >
        <Action href="#inicio" variant="secondary">
          Ir a mis eventos
        </Action>
      </EmptyState>
    </main>
  );
}
function NewEvent({
  account,
  initial,
  clanId,
}: {
  account: Member["account"];
  initial: string;
  clanId: string;
}) {
  const [ready, setReady] = useState(false);
  const refresh = account.refreshClans;
  useEffect(() => {
    let active = true;
    refresh().finally(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);
  const clans = account.user.clans.filter((c) => !c.joined || c.coleader);
  if (!ready) return <Loader label="Cargando clanes…" />;
  if (clanId && !clans.some((c) => c.id === clanId))
    return <Missing what="ese clan entre los que puedes organizar eventos" />;
  return (
    <Create
      save={account.create}
      clans={clans}
      initial={initial}
      clanId={clanId}
    />
  );
}
function Settings({ session, account }: Member) {
  const { logout } = useSession();
  return (
    <main className="wrap narrow">
      <Back />
      <h1>Ajustes</h1>
      <section className="panel spread">
        <div>
          <h2>Sonido</h2>
          <p>Suena en los sorteos, los duelos y al revelar ganadores.</p>
        </div>
        <SoundButton user={account.user} update={account.update} />
      </section>
      <section className="panel">
        <h2>Mi cuenta</h2>
        <p>{session.email}</p>
        <Action variant="secondary" onClick={logout}>
          Cerrar sesión
        </Action>
      </section>
    </main>
  );
}
/** Páginas de la cuenta. */
export function Personal({
  page,
  id,
  extra,
  ...member
}: Member & { page: string; id: string; extra: string }) {
  const { stores, account } = member;
  const { user, events } = account;
  switch (page) {
    case "duelo":
      return <MyDuel key={id + extra} id={id} matchId={extra} />;
    case "ajustes":
      return <Settings {...member} />;
    case "clanes":
      return <MyClans clans={user.clans} />;
    case "nuevo-clan":
      return <ClanForm clans={user.clans} saveClan={account.saveClan} />;
    case "editar-clan": {
      const clan = user.clans.find((c) => c.id === id && !c.joined);
      return clan ? (
        <ClanForm
          key={id}
          clan={clan}
          clans={user.clans}
          saveClan={account.saveClan}
        />
      ) : (
        <Missing what="ese clan entre los que lideras" />
      );
    }
    case "perfil":
      return <Profile user={user} update={account.update} events={events} />;
    case "crear":
      return (
        <NewEvent
          key={id + extra}
          account={account}
          initial={id}
          clanId={extra}
        />
      );
    case "historial":
      return <History events={events} />;
    case "editar":
    case "participantes":
    case "evento": {
      const e = events.find((x) => x.id === id);
      if (!e) return <Missing what="ese evento" />;
      const clan = user.clans.find((c) =>
        e.clanId ? c.id === e.clanId : c.name === e.clan,
      );
      const save = (command: Command) => account.save(id, command);
      if (page === "editar")
        return <Edit event={e} save={save} remove={() => account.remove(id)} />;
      if (page === "participantes")
        return <Participants event={e} save={save} />;
      return (
        <main className="wrap arena">
          <div className="spread eventControls">
            <Back />
            {e.owned && (
              <div className="shareControls">
                <Action variant="secondary" href={"#editar/" + e.id}>
                  <Pencil />
                  Editar
                </Action>
                <Share
                  listed={e.visibility === "public"}
                  links={stores.links(e.id)}
                  title={e.title}
                />
              </div>
            )}
          </div>
          <Banner
            event={clan ? { ...e, clan: clan.name } : e}
            participants={"#participantes/" + e.id}
          />
          <EventClan.Provider value={clan}>
            {e.format === "wheel" ? (
              <Raffle
                key={e.id}
                audible={user.sound}
                event={e}
                save={save}
                log={() => stores.events.draws(e.id)}
              />
            ) : (
              <Board audible={user.sound} event={e} save={save} />
            )}
          </EventClan.Provider>
        </main>
      );
    }
    default:
      return <Home key={page} events={events} page={page} />;
  }
}
