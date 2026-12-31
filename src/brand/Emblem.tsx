import { coverUrl } from "../events/manage";
import { crest, hasLogo } from "./crest";

/** Marca de un clan: su logo si eligió uno, o el emblema que sale de su nombre. */
export function Emblem({
  name,
  logo,
  size = 48,
  label,
}: {
  name: string;
  logo?: string | null;
  size?: number;
  /** Solo cuando el nombre no aparece al lado. */
  label?: string;
}) {
  const { dye, body } = crest(name || "KIBA");
  const a11y = label
    ? ({ role: "img", "aria-label": label } as const)
    : ({ "aria-hidden": true } as const);
  const style = {
    width: size,
    height: size,
    background: dye.cloth,
    color: dye.mark,
  };
  if (hasLogo(logo))
    return (
      <span className="emblem" style={style} {...a11y}>
        <img src={coverUrl(logo)} alt="" width={size} height={size} />
      </span>
    );
  return (
    <span className="emblem" style={style} {...a11y}>
      <svg
        viewBox="-56 -56 112 112"
        // El dibujo sale de números y tintes fijos. El nombre nunca se inserta.
        dangerouslySetInnerHTML={{ __html: body }}
      />
    </span>
  );
}
