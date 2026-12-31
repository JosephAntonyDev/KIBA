import { useEffect, useMemo, useRef, useState } from "react";
import { FastForward, ListRestart, Pause, Play, RotateCw } from "lucide-react";
import { Cloth } from "../brand/Cloth";
import { ExportResults } from "../events/ExportResults";
import type { Competition, Editor } from "../events/model";
import { Action } from "../shared/Action";
import { sound } from "../shared/audio";
import { complete } from "../shared/ui";
import {
  eligible,
  entries,
  modes,
  raffleOf,
  splits,
  teamIssue,
} from "./application";
import { DrawLog } from "./DrawLog";
import { Odds } from "./Odds";
import { steps, type Outcome } from "./outcome";
import { Redraw } from "./Redraw";
import { scenes } from "./stages";
import { TeamColumn } from "./stages/TeamsStage";
import type { DrawEntry } from "./verify";
import "./raffle.css";

/** Pausa para leer al ganador cuando los sorteos van seguidos. */
const pause = 3200;

/**
 * Muestra un sorteo. El resultado siempre llega guardado desde el servidor:
 * aquí solo se compara con lo que ya se vio y se anima la diferencia. Por eso
 * quien organiza y quien mira en vivo usan el mismo componente.
 */
export function Raffle({
  event,
  save,
  log,
  audible,
}: {
  event: Competition;
  save?: Editor["save"];
  log?: () => Promise<DrawEntry[]>;
  audible: boolean;
}) {
  const [shown, show] = useState(event);
  const [playing, play] = useState<Outcome>();
  const [revealed, reveal] = useState<Outcome>();
  const [deciding, decide] = useState(false);
  const [all, chain] = useState(false);
  const [repeat, ask] = useState<number>();
  const stage = useRef<HTMLElement>(null);
  const queue = useMemo(() => steps(shown, event), [shown, event]);
  const next = queue[0];
  const { mode } = raffleOf(event);
  const { Stage, start, busy } = scenes[mode];
  const split = splits(event);
  const finished = complete(shown);
  const issue =
    split && !finished && teamIssue(shown.players.length, shown.prizes.length);

  useEffect(() => {
    if (next) return;
    // Cambios sin sorteo de por medio: lista, premios, reinicio.
    if (shown === event) return;
    show(event);
    if (!event.awards.length) reveal(undefined);
  }, [next, event, shown]);
  useEffect(() => {
    if (!next || playing) return;
    // Si hay un ganador en pantalla y vienen más, se deja leer primero.
    const timer = window.setTimeout(
      () => {
        decide(false);
        reveal(undefined);
        play(next.outcome);
      },
      revealed && !deciding ? pause : 0,
    );
    return () => clearTimeout(timer);
  }, [next, playing, revealed]);
  function done() {
    if (!next) return;
    show(next.after);
    play(undefined);
    reveal(next.outcome);
    if (audible) sound("win");
  }
  async function draw() {
    if (!save || deciding || playing) return;
    if (audible) sound("prepare");
    decide(true);
    reveal(undefined);
    stage.current?.scrollIntoView({ block: "nearest" });
    if (!(await save({ kind: "draw" }))) {
      decide(false);
      chain(false);
    }
  }
  // «Sortear todos»: cada uno se decide cuando el anterior ya se reveló.
  useEffect(() => {
    if (!all || playing || deciding || next || !save) return;
    if (complete(event)) return chain(false);
    const timer = window.setTimeout(() => void draw(), revealed ? pause : 0);
    return () => clearTimeout(timer);
  }, [all, playing, deciding, next, revealed, event]);
  useEffect(() => () => sound("mute"), []);

  const pool = playing ? playing.pool : entries(shown);
  const left = shown.prizes.length - shown.awards.length;
  const place = playing?.place ?? shown.awards.length;
  const active = deciding || !!playing;
  const last = split && finished && !playing;
  return (
    <div className={"raffle" + (split ? " split" : "")}>
      <section
        ref={stage}
        data-wheel={mode === "wheel" ? event.wheelStyle : undefined}
        className={"drawStage" + (revealed && !split ? " revealed" : "")}
        aria-label={modes[mode].name}
        aria-busy={active}
      >
        {!split && !revealed && !(finished && !active) && (
          <p className="turn">
            {playing && playing.place < shown.awards.length
              ? "Se repite el premio " + (place + 1)
              : shown.prizes.length > 1
                ? "Sorteo " + (place + 1) + " de " + shown.prizes.length
                : "Un solo sorteo"}
            {shown.prizes[place] && <strong>{shown.prizes[place]}</strong>}
          </p>
        )}
        {revealed && !split ? (
          <Reveal key={revealed.key} outcome={revealed} />
        ) : last ? (
          <Teams event={shown} />
        ) : finished && !active ? (
          <Reveal still outcome={outcomeOf(shown)} />
        ) : (
          <Stage
            rule={event.raffle?.rule}
            spirit={event.raffle?.spirit}
            palette={event.raffle?.palette}
            wheelStyle={event.wheelStyle}
            key={shown.awards.length + (shown.voided?.length ?? 0) + mode}
            pool={pool}
            prizes={shown.prizes}
            outcome={playing}
            audible={audible}
            done={done}
          />
        )}
        <div className="drawControls">
          {playing ? (
            <button onClick={done}>
              <FastForward />
              Saltar animación
            </button>
          ) : (
            save &&
            !finished && (
              <>
                {!all && (
                  <Action disabled={active || !!issue} onClick={draw}>
                    <RotateCw />
                    {deciding
                      ? "Sorteando…"
                      : revealed
                        ? "Siguiente sorteo"
                        : start}
                  </Action>
                )}
                {!split && left > 1 && (
                  <button onClick={() => chain(!all)}>
                    {all ? <Pause /> : <Play />}
                    {all ? "Detener" : "Sortear los " + left + " seguidos"}
                  </button>
                )}
              </>
            )
          )}
          {finished && !active && <ExportResults event={shown} />}
        </div>
        <p
          className={revealed && !playing ? "visuallyHidden" : "drawStatus"}
          role="status"
        >
          {playing
            ? busy + "."
            : revealed
              ? split
                ? "Equipos listos."
                : "Ganó " +
                  revealed.winner +
                  (revealed.prize ? ": " + revealed.prize : "") +
                  "."
              : !save && !finished
                ? "Esperando a que quien organiza empiece."
                : ""}
        </p>
      </section>
      <div className="drawSide">
        {split ? (
          <p>
            {issue ||
              (event.raffle?.teamMethod === "random"
                ? "Reparto aleatorio. Todos tienen la misma oportunidad de quedar en cada equipo."
                : "Reparto equilibrado. Se comparan las victorias en los torneos del organizador" +
                  (event.clanId ? " de este clan" : "") +
                  " para formar equipos de nivel similar.")}
          </p>
        ) : (
          <Prizes
            event={shown}
            repeat={
              save && !active && !all && eligible(shown).length > 0
                ? ask
                : undefined
            }
          />
        )}
        {!finished && !split && <Odds pool={entries(shown)} />}
      </div>
      {log && !active && (
        <DrawLog
          read={log}
          version={[
            event.awards.at(-1)?.at,
            event.voided?.length,
            event.awards.length,
          ].join()}
        />
      )}
      {repeat !== undefined && shown.awards[repeat] && save && (
        <Redraw
          name={shown.awards[repeat].name}
          prize={shown.awards[repeat].prize}
          close={() => ask(undefined)}
          apply={async (reason) => {
            decide(true);
            const saved = await save({ kind: "redraw", place: repeat, reason });
            if (!saved) decide(false);
            return !!saved;
          }}
        />
      )}
    </div>
  );
}
/** El último premio de un sorteo que ya terminó. */
function outcomeOf(e: Competition): Outcome {
  const place = e.awards.length - 1;
  const { name, prize } = e.awards[place];
  return { key: "last", place, prize, pool: [], winner: name };
}
/** El ganador recibe su propio estandarte. */
function Reveal({
  outcome: { winner, prize },
  still = false,
}: {
  outcome: Outcome;
  still?: boolean;
}) {
  return (
    <div className="winnerReveal">
      <Cloth name={winner} delay={still ? undefined : 0} />
      <div>
        <p>{still ? "Último ganador" : "Ganó"}</p>
        <h2>{winner}</h2>
        {prize && <strong>{prize}</strong>}
      </div>
    </div>
  );
}
function Teams({ event: e }: { event: Competition }) {
  const { strength = {} } = raffleOf(e);
  const names = [...new Set(e.prizes)];
  return (
    <div className="deal">
      <div className="teams">
        {names.map((team) => {
          const members = e.awards
            .filter((a) => a.prize === team)
            .map((a) => a.name);
          return (
            <TeamColumn
              key={team}
              name={team}
              members={members}
              level={members.reduce((sum, n) => sum + (strength[n] ?? 0), 0)}
            />
          );
        })}
      </div>
    </div>
  );
}
function Prizes({
  event: e,
  repeat,
}: {
  event: Competition;
  repeat?: (place: number) => void;
}) {
  return (
    <section aria-labelledby="prizesTitle">
      <h2 id="prizesTitle">
        {e.prizes.length > 1 ? "Premios y ganadores" : "Premio"}
      </h2>
      <ol className="prizes">
        {e.prizes.map((prize, i) => {
          const award = e.awards[i];
          const old = (e.voided ?? []).filter(
            (v) => v.prize === prize && award && v.at <= award.at,
          );
          return (
            <li key={i} className={award ? "won" : ""}>
              <span className="ticket">{i + 1}</span>
              <div>
                <strong>{award?.name ?? "Por sortear"}</strong>
                <small>{prize || "Sin premio"}</small>
                {i === e.prizes.indexOf(prize) &&
                  old.map((v) => (
                    <small key={v.at} className="voided">
                      Antes salió {v.name}. Se repitió: {v.reason}
                    </small>
                  ))}
              </div>
              {award && repeat && (
                <button
                  aria-label={"Repetir el premio de " + award.name}
                  title="Repetir con motivo"
                  onClick={() => repeat(i)}
                >
                  <ListRestart />
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
