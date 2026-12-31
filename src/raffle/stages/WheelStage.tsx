import { useEffect, useRef } from "react";
import { randomFrom } from "../../brand/crest";
import { designs, Rim, Sector, Hub } from "./wheelArt";
import "../wheelDesign.css";
import { calm } from "../../brand/ticker";
import { ticks } from "../../shared/audio";
import { crossings, pegs, slices, spinTo, travel } from "../motion";
import type { StageProps } from "./stage";

export function WheelStage({
  wheelStyle = "classic",
  pool,
  outcome,
  audible,
  done,
}: StageProps) {
  const disc = useRef<SVGGElement>(null);
  const needle = useRef<SVGGElement>(null);
  const end = useRef(done);
  end.current = done;
  const sound = useRef(audible);
  sound.current = audible;
  const parts = slices(pool);
  const offset =
    wheelStyle !== "classic" &&
    parts.length === 4 &&
    parts.every((p) => p.weight === parts[0].weight)
      ? 45
      : 0;
  const marks = pegs(parts);
  const { base, accent } = designs[wheelStyle];
  const readout = useRef<HTMLSpanElement>(null);
  const dense = parts.some((p) => p.to - p.from < 9);
  useEffect(() => {
    if (!outcome) return;
    const wheel = slices(outcome.pool);
    const target = wheel.find((s) => s.name === outcome.winner);
    if (!target || calm()) return end.current();
    const random = randomFrom(outcome.key);
    const duration = 6200 + random() * 900;
    const rotation =
      spinTo(target, 6 + Math.floor(random() * 2), random()) + offset;
    const frames = (direction: number) =>
      Array.from({ length: 73 }, (_, i) => ({
        transform: "rotate(" + direction * rotation * travel(i / 72) + "deg)",
      }));
    const spin = disc.current!.animate(frames(1), {
      duration,
      fill: "forwards",
    });
    const counters = Array.from(
      disc.current!.querySelectorAll(".upright"),
      (node) => node.animate(frames(-1), { duration, fill: "forwards" }),
    );
    let raf = 0,
      last = -100;
    const track = (now: number) => {
      if (!readout.current) return;
      if (now - last > 95) {
        const matrix = new DOMMatrix(getComputedStyle(disc.current!).transform);
        const at =
          (360 - (Math.atan2(matrix.b, matrix.a) * 180) / Math.PI) % 360;
        const current = wheel.find((p) => p.to > at);
        if (current) readout.current.textContent = current.name;
        last = now;
      }
      raf = requestAnimationFrame(track);
    };
    if (readout.current) raf = requestAnimationFrame(track);
    const times = crossings(
      pegs(wheel).map((angle) => (angle - offset + 360) % 360),
      rotation,
    );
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
      cancelAnimationFrame(raf);
      if (readout.current) readout.current.textContent = target.name;
      settle = window.setTimeout(() => end.current(), 900);
    };
    return () => {
      spin.onfinish = null;
      clearTimeout(settle);
      cancelAnimationFrame(raf);
      counters.forEach((animation) => animation.cancel());
      spin.cancel();
      flick.cancel();
      hush?.();
    };
  }, [outcome, offset]);
  return (
    <>
      <svg
        className="wheel"
        viewBox="-270 -286 540 556"
        role="img"
        aria-label={"Ruleta con " + pool.length + " participantes"}
      >
        <Rim design={wheelStyle} />
        <g ref={disc} className="disc">
          {parts.map((part, i) => (
            <Sector
              key={part.name}
              design={wheelStyle}
              part={
                offset
                  ? { ...part, from: part.from - offset, to: part.to - offset }
                  : part
              }
              index={i}
              count={parts.length}
            />
          ))}
          {wheelStyle === "classic" &&
            marks.map((mark) => (
              <circle
                key={mark}
                r="4.6"
                fill="#f3e9d6"
                transform={"rotate(" + mark + ") translate(0 -251)"}
              />
            ))}
        </g>
        <Hub design={wheelStyle} />
        <g transform="translate(0 -272)">
          <g ref={needle} className="needle">
            <path
              d="M-19 -12H19C17 12 9 30 1 46C-1 26 -8 8 -19 -12Z"
              fill={accent}
              stroke={base}
              strokeWidth={wheelStyle === "classic" ? 0 : 3}
            />
            <circle cy="-3" r="5" fill={base} />
          </g>
        </g>
      </svg>
      {dense && (
        <div className="wheelReadout">
          <small>
            {outcome ? "Bajo la aguja" : pool.length + " participantes"}
          </small>
          <span ref={readout}>
            {outcome
              ? pool[0]?.name
              : "Los nombres se muestran durante el giro"}
          </span>
        </div>
      )}
    </>
  );
}
