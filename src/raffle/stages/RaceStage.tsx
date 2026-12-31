import { useRef, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Flag } from "lucide-react";
import { calm } from "../../brand/ticker";

import type { StageProps } from "./stage";
import { racePaths, position } from "../race";
import "./race.css";

export const spirits = {
  mix: "Mixtos",
  fox: "Zorros",
  flame: "Llamas",
  owl: "Búhos",
};
export const palettes = {
  aurora: {
    name: "Aurora",
    colors: ["#64f6dc", "#bda1ff", "#ff85b5", "#8dcaff", "#fff09a", "#99ff90"],
  },
  sunset: {
    name: "Ocaso",
    colors: ["#ff894f", "#ffd474", "#ff6c85", "#ffb8a1", "#f98be8", "#ffefaf"],
  },
  frost: {
    name: "Glaciar",
    colors: ["#a6f6ff", "#72afff", "#e6eeff", "#86ffd5", "#c6afff", "#79d7fc"],
  },
};
export function Spirit({
  kind = "mix",
  index,
  color,
}: {
  kind?: StageProps["spirit"];
  index: number;
  color: string;
}) {
  const animal = kind === "mix" ? ["fox", "flame", "owl"][index % 3] : kind;
  return (
    <svg
      className="spiritArt"
      viewBox="0 0 60 48"
      style={{ color }}
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        opacity=".45"
        d="M0 14Q20 30 35 12L36 37Q17 43 4 30L18 31Q5 26 0 14"
      />
      {animal === "fox" ? (
        <>
          <path d="M11 3L29 14L40 14L57 2L52 24L58 29L35 45L12 30L18 25Z" />
          <path
            fill="#19203d"
            d="M17 11L26 17L20 20ZM52 10L49 19L44 17ZM21 22L33 28L31 32L25 29ZM51 22L39 28L41 32L47 29Z"
          />
          <path
            fill="white"
            d="M16 30L30 34L36 31L42 34L55 29L36 43ZM36 16L39 21L36 26L33 21Z"
          />
          <path fill="#17192d" d="M33 35H39L36 39Z" />
        </>
      ) : animal === "owl" ? (
        <>
          <path d="M13 4L35 13L57 4L53 21Q60 42 35 45Q11 43 17 21Z" />
          <path fill="#161e37" d="M18 16L35 23L52 16Q56 36 35 32Q14 36 18 16" />
          <circle cx="26" cy="25" r="4" />
          <circle cx="44" cy="25" r="4" />
          <path fill="white" d="M31 30H39L35 36ZM27 37L35 40L43 37L35 43Z" />
        </>
      ) : (
        <>
          <path d="M40 2Q38 13 50 19L53 12Q67 43 36 45Q5 42 20 13L23 24Q25 9 40 2Z" />
          <path fill="#fff" d="M36 14Q38 21 47 24Q56 40 36 42Q15 39 28 24Z" />
          <path
            fill="#171d36"
            d="M28 28L35 31L34 35L29 33ZM46 28L39 31L40 35L45 33Z"
          />
        </>
      )}
    </svg>
  );
}

const lanes = 6;
export function RaceStage({
  pool,
  spirit,
  palette = "aurora",
  outcome,
  done,
}: StageProps) {
  const [page, go] = useState(0);
  const [time, tick] = useState(0);
  const end = useRef(done);
  end.current = done;
  const paths = useMemo(() => (outcome ? racePaths(outcome) : []), [outcome]);
  useEffect(() => {
    if (!outcome) return;
    if (calm()) return end.current();
    const start = performance.now();
    let raf = 0,
      last = 0;
    function frame(now: number) {
      const elapsed = now - start;
      if (now - last >= 32) {
        last = now;
        tick(Math.min(1, elapsed / 8200));
      }
      if (elapsed < 8200) raf = requestAnimationFrame(frame);
      else {
        tick(1);
        go(
          Math.floor(
            outcome!.pool.findIndex((p) => p.name === outcome!.winner) / lanes,
          ),
        );
      }
    }
    raf = requestAnimationFrame(frame);
    const timer = setTimeout(() => end.current(), 9600);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [outcome]);
  const positions = pool.map((_, i) =>
    paths[i] ? position(paths[i], time) : 0,
  );
  const leader = positions.indexOf(Math.max(...positions));
  const pages = Math.ceil(pool.length / lanes);
  const current = Math.max(0, Math.min(page, pages - 1));
  const first = current * lanes;
  const colors = palettes[palette].colors;
  return (
    <div className="raceTrack">
      <div className="raceSky">
        <svg
          viewBox="0 0 480 92"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
        >
          <circle cx="368" cy="54" r="42" fill={colors[0]} />
          <path
            fill="#303868"
            d="M0 44L65 15L120 62L210 23L252 54L300 36L370 70L450 24L480 46V92H0Z"
          />
          <path
            fill="#171d39"
            d="M0 82L104 40L158 72L225 48L340 77L420 49L480 68V92H0Z"
          />
          <path
            fill="#0e1329"
            d="M322 39Q368 47 414 39L408 49H328ZM331 56H405V61H331ZM340 46H346L344 88H337ZM390 46H396L399 88H392ZM366 47H370V58H366Z"
          />
        </svg>
        <span>
          {time === 1 ? "En la meta" : time > 0 ? "En cabeza" : "En la salida"}
        </span>
        <strong>
          {time > 0 ? pool[leader]?.name : pool.length + " espíritus"}
        </strong>
      </div>
      <div
        className="raceLanes"
        style={{
          minHeight: pages > 1 ? "calc(6 * var(--lane-height))" : undefined,
        }}
      >
        {pool.slice(first, first + lanes).map(({ name }, i) => {
          const n = first + i,
            color = colors[n % colors.length];
          return (
            <div
              className="raceLane"
              key={name}
              style={{ color }}
              data-won={time === 1 && n === leader}
            >
              <span title={name}>{name}</span>
              <div className="runway">
                <div
                  className="runner"
                  style={{
                    transform: "translateX(" + 100 * positions[n] + "%)",
                  }}
                >
                  <Spirit index={n} kind={spirit} color={color} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="raceFoot">
        {pages > 1 && (
          <button
            type="button"
            aria-label="Carriles anteriores"
            disabled={!current}
            onClick={() => go(current - 1)}
          >
            <ChevronLeft />
          </button>
        )}
        <span>
          {pages > 1 ? (
            "Carriles " +
            (first + 1) +
            "–" +
            Math.min(first + lanes, pool.length) +
            " de " +
            pool.length
          ) : (
            <>
              <Flag size={15} />{" "}
              {outcome
                ? time === 1
                  ? "Meta"
                  : "En carrera"
                : "Listos para correr"}
            </>
          )}
        </span>
        {pages > 1 && (
          <button
            type="button"
            aria-label="Carriles siguientes"
            disabled={current === pages - 1}
            onClick={() => go(current + 1)}
          >
            <ChevronRight />
          </button>
        )}
      </div>
    </div>
  );
}
