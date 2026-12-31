import { Plus } from "lucide-react";
import { Action } from "../shared/Action";
const steps = [
  {
    title: "Elige el formato",
    text: "Duelos de eliminación directa, una liga por puntos o un sorteo que cualquiera puede verificar.",
  },
  {
    title: "Arma la lista",
    text: "Elige a los integrantes de tu clan o pega sus nombres. Define cuántos ganan y qué premio se lleva cada uno.",
  },
  {
    title: "Comparte en vivo",
    text: "Publica el evento o déjalo privado y pasa el enlace por WhatsApp. Tu clan lo sigue sin iniciar sesión.",
  },
];
export function Guide() {
  return (
    <section className="arenaGuide" id="guia" aria-labelledby="guideTitle">
      <h2 id="guideTitle" tabIndex={-1}>
        Cómo funciona
      </h2>
      <ol>
        {steps.map(({ title, text }) => (
          <li key={title}>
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
