import type { WheelStyle } from "../events/model";
import { designs, Hub, Rim, Sector } from "./stages/wheelArt";
import { slices } from "./motion";
import "./wheelDesign.css";

const sample = slices(
  ["A", "B", "C", "D"].map((name) => ({ name, weight: 1 })),
);
const keys = Object.keys(designs) as WheelStyle[];
export function readWheelStyle(data: FormData) {
  return keys.find((key) => key === data.get("wheelStyle"));
}
export function WheelPicker({ initial = "classic" }: { initial?: WheelStyle }) {
  return (
    <fieldset className="modes wheelPicker">
      <legend>Diseño de la ruleta</legend>
      {keys.map((design) => (
        <label key={design} data-wheel={design}>
          <input
            type="radio"
            name="wheelStyle"
            value={design}
            defaultChecked={design === initial}
          />
          <svg
            className="sketch wheelSample"
            viewBox="-270 -286 540 556"
            aria-hidden="true"
          >
            <Rim design={design} />
            <g transform={design === "classic" ? undefined : "rotate(-45)"}>
              {sample.map((part, i) => (
                <Sector
                  key={i}
                  design={design}
                  part={part}
                  index={i}
                  count={4}
                  preview
                />
              ))}
            </g>
            <Hub design={design} />
            <path d="M-27 -280H27L0 -201Z" fill={designs[design].accent} />
          </svg>
          <strong>{designs[design].name}</strong>
        </label>
      ))}
    </fieldset>
  );
}
