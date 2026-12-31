import type { WheelStyle } from "../../events/model";
import { teethPath } from "../../brand/pattern";
import type { Slice } from "../motion";

export const designs = {
  classic: {
    name: "Clásico",
    accent: "#ff6428",
    base: "#0f1428",
    colors: ["#c9431a", "#f3e9d6", "#2f55b8", "#f0b429", "#1d6b57", "#9c1f33"],
  },
  forge: {
    name: "Forja",
    accent: "#ffad53",
    base: "#15182e",
    colors: ["#a3351e", "#272641", "#63332c", "#34304a"],
  },
  sakura: {
    name: "Sakura",
    accent: "#ffb6c5",
    base: "#361e36",
    colors: ["#ffb7be", "#ffe9d4", "#f79eb3", "#fff1db"],
  },
  orbit: {
    name: "Órbita",
    accent: "#6ef6e4",
    base: "#07172b",
    colors: ["#14616a", "#182544", "#303c70", "#183e54"],
  },
} satisfies Record<
  WheelStyle,
  { name: string; accent: string; base: string; colors: string[] }
>;
const repeat = (n: number, path: string, fill: string) =>
  Array.from({ length: n }, (_, i) => (
    <path key={i} transform={`rotate(${(i * 360) / n})`} d={path} fill={fill} />
  ));
export function Rim({ design }: { design: WheelStyle }) {
  const { base, accent } = designs[design];
  return (
    <>
      <circle r="262" fill={base} />
      {design === "forge" && (
        <>
          <circle r="258" fill="none" stroke={accent} strokeWidth="3" />
          <circle r="246" fill="none" stroke="#a86535" strokeWidth="10" />
          {repeat(48, "M-3 -237L0 -254L3 -237Z", "#ffe3ac")}
        </>
      )}
      {design === "sakura" && (
        <>
          {repeat(16, "M0 -268Q38 -232 0 -207Q-38 -232 0 -268", accent)}
          <g transform="rotate(11.25)">
            {repeat(16, "M0 -262Q28 -231 0 -208Q-28 -231 0 -262", "#c85d80")}
          </g>
          <circle r="225" fill={base} />
        </>
      )}
      {design === "orbit" && (
        <>
          <circle r="260" fill="none" stroke="#619bd2" strokeWidth="2" />
          <circle
            r="250"
            fill="none"
            stroke={accent}
            strokeWidth="6"
            strokeDasharray="85 13.175"
          />
          {repeat(120, "M-1 -242H1V-233H-1Z", accent)}
        </>
      )}
    </>
  );
}
export function Hub({ design }: { design: WheelStyle }) {
  const { base, accent } = designs[design];
  return (
    <>
      {design === "classic" &&
        Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d={teethPath}
            transform={`rotate(${i * 30}) translate(-13 -66) scale(.95)`}
            fill={base}
          />
        ))}
      <circle
        r="59"
        fill={base}
        stroke={design === "classic" ? base : accent}
        strokeWidth="3"
      />
      {design !== "classic" && (
        <circle r="52" fill="none" stroke={accent} opacity=".55" />
      )}
      <image href="/kiba.svg" x="-33" y="-30" width="66" height="60" />
    </>
  );
}
function point(angle: number, r: number) {
  const a = (angle * Math.PI) / 180;
  return [r * Math.sin(a), -r * Math.cos(a)];
}
export function Sector({
  design,
  part,
  index,
  count,
  preview = false,
}: {
  design: WheelStyle;
  part: Slice;
  index: number;
  count: number;
  preview?: boolean;
}) {
  const { colors, base } = designs[design];
  const classic = design === "classic";
  const k =
    index === count - 1 && index > 0 && index % colors.length === 0
      ? 2
      : index % colors.length;
  const ink =
    design === "sakura" || (classic && (k === 1 || k === 3))
      ? "#28162e"
      : "#fff3e2";
  const span = part.to - part.from,
    mid = (part.from + part.to) / 2;
  const radius = classic ? 244 : design === "sakura" ? 220 : 228;
  const xy = (angle: number, r: number) => point(angle, r).join(" ");
  const [x, y] = point(mid, 145);
  const horizontal = count <= 6 && span >= 52;
  const width = horizontal
    ? Math.min(124, span * 1.95)
    : Math.min(radius - 88, radius - 18 - 1100 / span);
  const size = horizontal ? 29 : Math.min(25, span * 2);
  const radial = mid - 90 + (mid > 180 ? 180 : 0);
  const chars = Array.from(part.name);
  const limit = Math.floor(width / (size * 0.39));
  const label =
    chars.length > limit ? chars.slice(0, limit - 1).join("") + "…" : part.name;
  const numbered = horizontal && !classic && count <= 4;
  const arc = (r: number, pad: number) =>
    `M${xy(part.from + pad, r)}A${r} ${r} 0 ${span - pad * 2 > 180 ? 1 : 0} 1 ${xy(part.to - pad, r)}`;
  return (
    <g>
      {!preview && <title>{part.name}</title>}
      {count === 1 ? (
        <circle r={radius} fill={colors[k]} />
      ) : (
        <path
          d={arc(radius, 0) + "L0 0Z"}
          fill={colors[k]}
          stroke={classic ? "none" : base}
          strokeWidth={Math.min(4, span * 0.16)}
        />
      )}
      {!classic && count > 1 && span > 28 && (
        <path
          d={arc(radius - 10, 3)}
          fill="none"
          stroke={ink}
          strokeWidth="2"
          opacity=".35"
        />
      )}
      {!preview && span >= 9 && (
        <g
          transform={
            horizontal
              ? `translate(${x} ${y})`
              : `rotate(${radial}) translate(${(mid > 180 ? -1 : 1) * (radius - 18 - width / 2)} 0)`
          }
        >
          <g className={horizontal ? "upright" : undefined}>
            {numbered && (
              <text
                textAnchor="middle"
                y="-14"
                fill={design === "sakura" ? "#912a4d" : designs[design].accent}
                fontSize="16"
                letterSpacing="2"
              >
                {String(index + 1).padStart(2, "0")}
              </text>
            )}
            <text
              y={numbered ? 10 : 0}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={size}
              textLength={Math.min(
                width,
                Array.from(label).length * size * 0.47,
              )}
              lengthAdjust="spacingAndGlyphs"
              fill={ink}
            >
              {label}
            </text>
          </g>
        </g>
      )}
    </g>
  );
}
