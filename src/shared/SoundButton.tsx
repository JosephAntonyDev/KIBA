import { Volume2, VolumeX } from "lucide-react";
import { sound } from "./audio";
import type { Account } from "../community/account";
export function SoundButton({ user, update }: Account) {
  return (
    <button
      className="sound"
      aria-label="Sonido"
      aria-pressed={user.sound}
      title={user.sound ? "Silenciar" : "Activar sonido"}
      onClick={async () => {
        if (!user.sound) sound("prepare");
        if (await update({ ...user, sound: !user.sound }))
          sound(user.sound ? "mute" : "pick");
      }}
    >
      {user.sound ? <Volume2 /> : <VolumeX />}
      {user.sound ? "Activo" : "Apagado"}
    </button>
  );
}
