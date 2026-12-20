import type { Ref } from "react";
const colors = [
  "#b8421c",
  "#51348d",
  "#243462",
  "#8c2a51",
  "#126066",
  "#35205b",
];
function endpoint(angle: number) {
  const r = (angle * Math.PI) / 180;
  return [250 + 244 * Math.sin(r), 250 - 244 * Math.cos(r)].join(" ");
}
export function Disc({
  pool,
  disk,
}: {
  pool: string[];
  disk: Ref<SVGSVGElement>;
}) {
  const step = 360 / pool.length;
  const labels = pool.length > 24;
  return (
    <div className="rim" aria-hidden="true">
      <svg className="disc" viewBox="0 0 500 500" ref={disk} key={pool.length}>
        <defs>
          <radialGradient id="shine">
            <stop offset="0" stopColor="#05011a" stopOpacity=".85" />
            <stop offset=".74" stopColor="white" stopOpacity=".03" />
            <stop offset="1" stopColor="#140713" stopOpacity=".5" />
          </radialGradient>
        </defs>
        {pool.map((n, i) => (
          <g key={n} transform={"rotate(" + i * step + " 250 250)"}>
            {pool.length === 1 ? (
              <circle cx="250" cy="250" r="244" fill={colors[0]} />
            ) : (
              <path
                d={"M250 250 L250 6 A244 244 0 0 1 " + endpoint(step) + "Z"}
                fill={
                  i === pool.length - 1 && i % 6 === 0
                    ? colors[3]
                    : colors[i % 6]
                }
                stroke="#fbc87e"
                strokeOpacity=".55"
                strokeWidth="1.6"
              />
            )}
          </g>
        ))}
        <circle cx="250" cy="250" r="244" fill="url(#shine)" />
        {pool.map((name, i) => (
          <text
            key={name}
            x="468"
            y="250"
            dominantBaseline="central"
            textAnchor="end"
            transform={"rotate(" + ((i + 0.5) * step - 90) + " 250 250)"}
            fill="white"
            fontSize={labels ? 19 : pool.length > 14 ? 20 : 24}
            fontWeight="750"
          >
            {labels ? i + 1 : name.length > 8 ? name.slice(0, 8) + "…" : name}
          </text>
        ))}
      </svg>
      <div className="hub">
        <img src="/kiba.svg" alt="" />
      </div>
      <svg viewBox="0 0 50 64" className="needle">
        <path
          d="M3 20 14 4H36L47 20 25 60Z"
          fill="#ff6d22"
          stroke="#fff0bb"
          strokeWidth="4"
        />
        <circle cx="25" cy="21" r="7" fill="#32101b" />
      </svg>
    </div>
  );
}
