import { useState } from "react";
import { ArrowRight, Eye, EyeOff, MailCheck } from "lucide-react";
import { Action } from "../shared/Action";
import type { Identity } from "./ports";
import "./access.css";

const modes = {
  login: "Iniciar sesión",
  register: "Crear cuenta",
  recover: "Recuperar contraseña",
};
type Mode = keyof typeof modes;
const errors: Record<string, string> = {
  "auth/email-already-in-use":
    "Este correo ya está registrado. Inicia sesión o recupera tu contraseña.",
  "auth/account-exists-with-different-credential":
    "Ya hay una cuenta con ese correo. Usa tu método de inicio de sesión original.",
  "auth/invalid-email": "Revisa tu correo electrónico.",
  "auth/weak-password": "Usa una contraseña de al menos 6 caracteres.",
  "auth/popup-blocked": "Permite ventanas emergentes para entrar con Google.",
  "auth/popup-closed-by-user":
    "Se cerró la ventana de Google. Puedes volver a intentarlo.",
  "auth/too-many-requests": "Hay demasiados intentos. Espera unos minutos.",
  "auth/network-request-failed": "Revisa tu conexión y vuelve a intentarlo.",
  "auth/invalid-credential": "Revisa tu correo y contraseña.",
  "auth/user-disabled": "Esta cuenta está deshabilitada.",
};
export function Access({ identity }: { identity: Identity }) {
  const [mode, set] = useState<Mode>("login");
  const [email, write] = useState("");
  const [visible, show] = useState(false);
  const [busy, wait] = useState(false);
  const [error, warn] = useState("");
  const [sent, confirm] = useState(false);
  function change(next: Mode) {
    set(next);
    show(false);
    warn("");
    confirm(false);
  }
  async function run(start: () => Promise<void>) {
    if (busy) return;
    wait(true);
    warn("");
    try {
      await start();
      if (mode === "recover") confirm(true);
    } catch (e) {
      warn(
        errors[(e as { code: string }).code] ??
          "No pudimos completar la solicitud. Inténtalo de nuevo.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <main className="access">
      <div className="accessArt">
        <a
          className="brand"
          href="#portada"
          aria-label="Volver a la portada de KIBA"
        >
          <img src="/kiba.svg" alt="" />
          KIBA
        </a>
        <div>
          <span>Arena de clanes</span>
          <h1>
            Tu clan.
            <br />
            Tu torneo.
          </h1>
        </div>
      </div>
      <section>
        <div className="accessBody">
          <h2>{sent ? "Revisa tu correo" : modes[mode]}</h2>
          {sent ? (
            <p role="status">
              <MailCheck /> Si existe una cuenta con ese correo, recibirás un
              enlace para cambiar tu contraseña. Revisa también el spam.
            </p>
          ) : (
            <>
              {mode !== "recover" ? (
                <>
                  <Action
                    variant="secondary"
                    disabled={busy}
                    onClick={() => run(() => identity.google())}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.6 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.96a5.1 5.1 0 0 1-2.21 3.35v2.76h3.57c2.09-1.92 3.28-4.75 3.28-8.12Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.32-2.63l-3.57-2.76c-.98.66-2.23 1.05-3.75 1.05-2.86 0-5.28-1.93-6.15-4.53H2.16v2.85A11 11 0 0 0 12 23Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.85 14.13a6.55 6.55 0 0 1 0-4.26V7.02H2.16a11 11 0 0 0 0 9.96Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.34c1.62 0 3.06.56 4.2 1.64l3.14-3.14A10.55 10.55 0 0 0 12 1 11 11 0 0 0 2.16 7.02l3.69 2.85C6.72 7.27 9.14 5.34 12 5.34Z"
                      />
                    </svg>
                    Continuar con Google
                  </Action>
                  <small>o con tu correo</small>
                </>
              ) : (
                <p>Te enviaremos un enlace para restablecer tu contraseña.</p>
              )}
              <form
                key={mode}
                onSubmit={(ev) => {
                  ev.preventDefault();
                  const password = String(
                    new FormData(ev.currentTarget).get("password") ?? "",
                  );
                  void run(() =>
                    mode === "recover"
                      ? identity.recover(email.trim())
                      : identity[mode](email.trim(), password),
                  );
                }}
              >
                <label>
                  Correo electrónico
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={email}
                    placeholder="tu@correo.com"
                    onChange={(e) => write(e.target.value)}
                  />
                </label>
                {mode !== "recover" && (
                  <div className="secret">
                    <label>
                      Contraseña
                      <input
                        name="password"
                        required
                        minLength={mode === "register" ? 6 : 1}
                        type={visible ? "text" : "password"}
                        autoComplete={
                          mode === "login" ? "current-password" : "new-password"
                        }
                        placeholder={
                          mode === "register"
                            ? "Mínimo 6 caracteres"
                            : "Tu contraseña"
                        }
                      />
                    </label>
                    <button
                      type="button"
                      aria-label={
                        visible ? "Ocultar contraseña" : "Mostrar contraseña"
                      }
                      onClick={() => show(!visible)}
                    >
                      {visible ? <EyeOff /> : <Eye />}
                    </button>
                  </div>
                )}
                {mode === "login" && (
                  <button
                    type="button"
                    className="accessLink"
                    disabled={busy}
                    onClick={() => change("recover")}
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                )}
                {error && <div role="alert">{error}</div>}
                <Action disabled={busy}>
                  {busy
                    ? "Un momento…"
                    : mode === "recover"
                      ? "Enviar enlace"
                      : modes[mode]}{" "}
                  <ArrowRight />
                </Action>
              </form>
            </>
          )}
          <div className="switchMode">
            {mode === "login" ? "¿Primera vez en KIBA? " : ""}
            <button
              className="accessLink"
              disabled={busy}
              onClick={() => change(mode === "login" ? "register" : "login")}
            >
              {mode === "login" ? "Crear cuenta" : "Volver al inicio de sesión"}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
