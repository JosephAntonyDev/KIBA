import { AtSign, ArrowRight, LogOut } from "lucide-react";
import { Action } from "../shared/Action";
import type { Account } from "./account";
import "./username.css";

export function UsernameField({ initial }: { initial?: string }) {
  return (
    <label>
      Nombre de usuario
      <span className="usernameInput">
        <AtSign />
        <input
          required
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          defaultValue={initial}
          minLength={4}
          maxLength={20}
          pattern="[a-zA-Z0-9_]{4,20}"
          placeholder="ej. akira_7"
          title="De 4 a 20 letras A-Z, números o guiones bajos, sin espacios"
        />
      </span>
      <small>
        De 4 a 20 caracteres. Usa letras de la A a la Z, números o guion bajo,
        sin espacios. Se guarda en minúsculas.
      </small>
    </label>
  );
}

export function ChooseUsername({
  user,
  update,
  logout,
  error,
  busy,
}: Account & { logout: () => void; error: string; busy: boolean }) {
  return (
    <main className="chooseUsername">
      <form
        className="panel"
        onSubmit={(ev) => {
          ev.preventDefault();
          const username = String(
            new FormData(ev.currentTarget).get("username"),
          );
          void update({ ...user, username });
        }}
      >
        <a href="#portada" className="brand">
          <img src="/kiba.svg" alt="" />
          KIBA
        </a>
        <h2>Elige tu usuario</h2>
        <p>
          Tu usuario es único en KIBA. Puedes cambiarlo después desde tu perfil.
        </p>
        <UsernameField />
        {error && <p role="alert">{error}</p>}
        <Action disabled={busy}>
          {busy ? "Guardando…" : "Continuar"}
          <ArrowRight />
        </Action>
        <button type="button" disabled={busy} onClick={logout}>
          <LogOut />
          Cerrar sesión
        </button>
      </form>
    </main>
  );
}
