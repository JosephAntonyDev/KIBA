import { useEffect, useRef } from "react";
import { randomFrom } from "../../brand/crest";
import { teethPath } from "../../brand/pattern";
import { calm } from "../../brand/ticker";
import { ticks } from "../../shared/audio";
import { crossings, pegs, slices, spinTo, travel } from "../motion";
import type { StageProps } from "./stage";

// Telas planas en orden fijo. Las vecinas nunca repiten color.
const tones = [
  ["#c9431a", "#fff3e2"],
  ["#f3e9d6", "#1a1430"],
  ["#2f55b8", "#fff3e2"],
  ["#f0b429", "#1a1430"],
  ["#1d6b57", "#fff3e2"],
  ["#9c1f33", "#fff3e2"],
];
const point = (angle: number, radius: number) => {
  const r = (angle * Math.PI) / 180;
  return (
    (radius * Math.sin(r)).toFixed(2) + " " + (-radius * Math.cos(r)).toFixed(2)
  );
};
export function WheelStage({ pool, outcome, audible, done }: StageProps) {
  const disc = useRef<SVGGElement>(null);
  const needle = useRef<SVGGElement>(null);
  const end = useRef(done);
  end.current = done;
  const sound = useRef(audible);
  sound.current = audible;
  const parts = slices(pool);
  const marks = pegs(parts);
  const tone = (i: number) => {
    // Con el círculo cerrado, la última porción no puede igualar a la primera.
    const last = i === parts.length - 1 && i % tones.length === 0 && i > 0;
    return tones[last ? 2 : i % tones.length];
  };
  useEffect(() => {
    if (!outcome) return;
    const wheel = slices(outcome.pool);
    const target = wheel.find((s) => s.name === outcome.winner);
    if (!target || calm()) return end.current();
    const random = randomFrom(outcome.key);
    const duration = 6200 + random() * 900;
    const rotation = spinTo(target, 6 + Math.floor(random() * 2), random());
    const frames = Array.from({ length: 73 }, (_, i) => ({
      transform: "rotate(" + rotation * travel(i / 72) + "deg)",
    }));
    const spin = disc.current!.animate(frames, { duration, fill: "forwards" });
    const times = crossings(pegs(wheel), rotation);
    // La aguja se dobla con cada clavo y vuelve. Al principio no alcanza a volver.
    const bend: Keyframe[] = [{ transform: "rotate(0deg)", offset: 0 }];
    let previous = 0;
    for (const at of times) {
      const gap = (at - previous) * duration;
      if (gap < 34) continue;
      const back = Math.min(1, at + Math.min(150, gap * 0.8) / duration);
      const angle = "rotate(" + (gap < 90 ? -13 : -20) + "deg)";
      if (at - 0.004 > previous && gap > 90)
        bend.push({ transform: "rotate(0deg)", offset: at - 0.004 });
      bend.push({ transform: angle, offset: at });
      if (back < 1) bend.push({ transform: "rotate(-2deg)", offset: back });
      previous = Math.max(at, back);
    }
    bend.push({ transform: "rotate(0deg)", offset: 1 });
    const flick = needle.current!.animate(
      bend
        .sort((a, b) => a.offset! - b.offset!)
        .map((frame) => ({ ...frame, easing: "ease-out" })),
      { duration },
    );
    const hush = sound.current
      ? ticks(times.map((at) => (at * duration) / 1000))
      : undefined;
    let settle = 0;
    // Un respiro para leer dónde quedó antes de revelar.
    spin.onfinish = () => {
      settle = window.setTimeout(() => end.current(), 900);
    };
    return () => {
      spin.onfinish = null;
      clearTimeout(settle);
      spin.cancel();
      flick.cancel();
      hush?.();
    };
  }, [outcome]);
  return (
    <svg
      className="wheel"
      viewBox="-270 -286 540 556"
      role="img"
      aria-label={"Ruleta con " + pool.length + " participantes"}
    >
      <circle r="262" fill="#0f1428" />
      <g ref={disc} className="disc">
        {parts.map((part, i) => {
          const [cloth, ink] = tone(i);
          const span = part.to - part.from;
          const size = Math.min(30, Math.max(11, span * 1.9));
          const limit = size > 20 ? 15 : 18;
          const label =
            part.name.length > limit
              ? part.name.slice(0, limit - 1) + "…"
              : part.name;
          return (
            <g key={part.name}>
              {parts.length === 1 ? (
                <circle r="244" fill={cloth} />
              ) : (
                <path
                  d={
                    "M0 0L" +
                    point(part.from, 244) +
                    "A244 244 0 " +
                    (span > 180 ? 1 : 0) +
                    " 1 " +
                    point(part.to, 244) +
                    "Z"
                  }
                  fill={cloth}
                />
              )}
              <text
                transform={
                  "rotate(" +
                  ((part.from + part.to) / 2 - 90) +
                  ") translate(228 0)"
                }
                textAnchor="end"
                dominantBaseline="central"
                fontSize={size}
                textLength={label.length * size * 0.44 > 150 ? 150 : undefined}
                lengthAdjust="spacingAndGlyphs"
                fill={ink}
              >
                {label}
              </text>
            </g>
          );
        })}
        {/* Aro de colmillos que gira con la rueda. */}
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d={teethPath}
            transform={"rotate(" + i * 30 + ") translate(-13 -66) scale(.95)"}
            fill="#0f1428"
          />
        ))}
        {marks.map((mark) => (
          <circle
            key={mark}
            r="4.6"
            fill="#f3e9d6"
            transform={"rotate(" + mark + ") translate(0 -251)"}
          />
        ))}
      </g>
      <circle r="54" fill="#0f1428" />
      <image href="/kiba.svg" x="-33" y="-30" width="66" height="60" />
      <g transform="translate(0 -272)">
        <g ref={needle} className="needle">
          <path
            d="M-19 -12H19C17 12 9 30 1 46C-1 26 -8 8 -19 -12Z"
            fill="#ff6428"
          />
          <circle cy="-3" r="5" fill="#0f1428" />
        </g>
      </g>
    </svg>
  );
}
