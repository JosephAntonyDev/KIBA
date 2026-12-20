import { ZoomImage } from "../shared/ZoomImage";
import { useState } from "react";
import { coverUrl } from "./manage";
import { covers, logos, preset } from "../shared/artwork";
export function CoverPicker({
  initial,
  label = "Portada",
  logo = false,
}: {
  initial: string;
  label?: string;
  logo?: boolean;
}) {
  const choices: Record<string, string> = logo ? logos : covers;
  const [selected, pick] = useState<string>();
  const value = selected ?? preset(choices, initial, logo ? "kiba" : "ronin");
  return (
    <fieldset className={logo ? "covers logoPicker" : "covers"}>
      <legend>
        {label} <span>· {choices[value]}</span>
      </legend>
      <input type="hidden" name={logo ? "logo" : "cover"} value={value} />
      <ZoomImage className="sample" src={coverUrl(value)} title={label} />
      <div>
        {Object.entries(choices).map(([key, title]) => (
          <button
            type="button"
            key={key}
            aria-pressed={key === value}
            onClick={() => pick(key)}
            title={title}
          >
            <img
              loading="lazy"
              decoding="async"
              src={coverUrl(key)}
              alt={title}
            />
          </button>
        ))}
      </div>
    </fieldset>
  );
}
