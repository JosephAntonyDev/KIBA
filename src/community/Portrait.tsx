import { randomFrom } from "../brand/crest";
import { coverUrl } from "../events/manage";

// Tintes apagados del mismo juego que los estandartes, con texto claro.
const inks = ["#3a4a86", "#6b2f5c", "#1d6b57", "#8a2438", "#7a4a18", "#165f66"];
/** Foto de la cuenta o, si no tiene, sus iniciales sobre un tinte estable. */
export function Portrait({
  name,
  avatar,
  size = 44,
}: {
  name: string;
  avatar?: string | null;
  size?: number;
}) {
  const box = { width: size, height: size };
  if (avatar)
    return (
      <img
        className="avatar"
        src={coverUrl(avatar)}
        alt=""
        width={size}
        height={size}
        style={box}
        loading="lazy"
      />
    );
  const letters = Array.from(name.replace(/^@/, ""));
  const ink = inks[Math.floor(randomFrom(name)() * inks.length)];
  return (
    <span
      className="initials"
      aria-hidden="true"
      style={{ ...box, background: ink, fontSize: size * 0.4 }}
    >
      {letters.slice(0, 2).join("").toUpperCase()}
    </span>
  );
}
