import { useEffect } from "react";
import { Swords } from "lucide-react";
import { useInbox } from "../community/Notifications";
import { useSession } from "../app/session";
import { Action, Back } from "../shared/Action";
import { EmptyState } from "../shared/EmptyState";
import { Loader } from "../shared/Feedback";
import { HeroDuel, HeroPlayer } from "./heroes/Duel";

export function MyDuel({ id, matchId }: { id: string; matchId: string }) {
  const { turns, checking, turnError, refreshTurns } = useInbox();
  const { account } = useSession();
  const t = turns.find((turn) => turn.id === id && turn.game.id === matchId);
  useEffect(() => {
    void refreshTurns();
    const timer = setInterval(refreshTurns, 5000);
    return () => clearInterval(timer);
  }, [refreshTurns]);
  const competitors = t && (
    <div className="turnPlayers">
      {(["a", "b"] as const).map((key, i) => (
        <div key={key}>
          <small>{t.side === key ? "Tú" : "Rival"}</small>
          {t.duel?.picks ? (
            <HeroPlayer name={t.game[key]} id={t.duel.picks[i]} />
          ) : (
            <strong>{t.game[key]}</strong>
          )}
        </div>
      ))}
    </div>
  );
  return (
    <main className="wrap narrow myDuel">
      <Back />
      {turnError ? (
        <button onClick={refreshTurns}>Reintentar carga del duelo</button>
      ) : !t ? (
        checking ? (
          <Loader label="Buscando tu duelo…" />
        ) : (
          <EmptyState
            icon={Swords}
            title="Este duelo ya no está pendiente"
            description="Revisa la campanita para ver tus próximos enfrentamientos."
          />
        )
      ) : (
        <section className="panel">
          <small>{t.stage}</small>
          <h1>{t.title}</h1>
          {t.heroBans ? (
            <>
              <p role="status">
                {t.duel?.picks
                  ? "Héroes asignados. ¡A jugar!"
                  : t.duel?.[t.side]
                    ? t.owned
                      ? "Tus bloqueos están listos. También puedes registrar los de tu rival."
                      : "Tus bloqueos están listos. Falta que confirme tu rival."
                    : "Elige hasta 3 héroes para excluirlos de este duelo. Al confirmar ambos, se asignarán los héroes."}
              </p>
              <HeroDuel
                key={t.game.a + "|" + t.game.b}
                participant={t.side}
                event={{
                  id,
                  heroBans: t.heroBans,
                  heroDuels: t.duel ? { [matchId]: t.duel } : undefined,
                }}
                game={t.game}
                save={
                  t.owned && account
                    ? (command) => account.save(id, command)
                    : undefined
                }
                onConfirmed={refreshTurns}
              >
                {competitors}
              </HeroDuel>
            </>
          ) : (
            competitors
          )}
          {(t.owned || t.public) && (
            <Action
              variant="secondary"
              href={(t.owned ? "#evento/" : "#ver/") + id}
            >
              Ver torneo
            </Action>
          )}
        </section>
      )}
    </main>
  );
}
