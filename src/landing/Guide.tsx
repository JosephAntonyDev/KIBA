import { Action } from "../shared/Action";
import { Gamepad2, Users, Radio, Plus } from "lucide-react";
const steps = [
  {
    icon: Gamepad2,
    title: "Elige el formato",
    text: "Organiza duelos de eliminación directa, una liga por puntos o un sorteo con ruleta.",
  },
  {
    icon: Users,
    title: "Arma la lista",
    text: "Elige jugadores de tu clan o pega sus nombres. Define cuántos ganan y qué premio se lleva cada uno.",
  },
  {
    icon: Radio,
    title: "Comparte en vivo",
    text: "Publica el evento en Explorar o déjalo privado y pasa el enlace por WhatsApp. Tu clan lo sigue sin iniciar sesión.",
  },
];
export function Guide() {
  return (
    <section
      className="wrap arenaGuide"
      tabIndex={-1}
      id="guia"
      aria-labelledby="guideTitle"
    >
      <h2 id="guideTitle">Cómo funciona</h2>
      <ol>
        {steps.map(({ title, icon: Icon, text }, i) => (
          <li key={title}>
            <div>
              <Icon />
              <span>0{i + 1}</span>
            </div>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
      <Action href="#crear">
        <Plus />
        Crear evento
      </Action>
    </section>
  );
}
