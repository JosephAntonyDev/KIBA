import { ArtGallery } from "../shared/ArtGallery";
import { coverGroups } from "../shared/artwork";
import { ZoomImage } from "../shared/ZoomImage";
import { useState } from "react";
import { coverUrl } from "./manage";
import { covers, preset } from "../shared/artwork";
export function CoverPicker({
  initial,
  label = "Portada",
}: {
  initial: string;
  label?: string;
}) {
  const choices: Record<string, string> = covers;
  const [selected, pick] = useState<string>();
  const value = selected ?? preset(choices, initial, "ronin");
  return (
    <fieldset className="covers">
      <legend>
        {label}: <span>{choices[value]}</span>
      </legend>
      <input type="hidden" name="cover" value={value} />
      <ZoomImage className="sample" src={coverUrl(value)} title={label} />
      <ArtGallery
        label={label}
        kind="cover"
        groups={coverGroups}
        value={value}
        pick={pick}
      />
    </fieldset>
  );
}
