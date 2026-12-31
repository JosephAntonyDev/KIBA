import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RotateCw, X } from "lucide-react";
import { useSession } from "../app/session";
import type { WheelStyle } from "../events/model";
import { Action } from "../shared/Action";
import { pickWeighted, type Entry } from "./fair";
import type { Outcome } from "./outcome";
import { WheelStage } from "./stages/WheelStage";
import { designs } from "./stages/wheelArt";
import "./wheelPreview.css";

type Props = {
  rule: import("./application").Raffle["rule"];
  design: WheelStyle;
  select: (design: WheelStyle) => void;
  pool: Entry[];
  close: () => void;
};

// El ensayo usa una copia del formulario. No recibe comandos de guardado ni de sorteo.
export function WheelPreview({ design, select, pool, close, rule }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [trial, setTrial] = useState<Outcome>();
  const [finished, finish] = useState(false);
  const { account } = useSession();
  const spinning = !!trial && !finished;
  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);
  function spin() {
    const index = pickWeighted(
      pool,
      () => crypto.getRandomValues(new Uint32Array(1))[0],
    );
    finish(false);
    setTrial({
      key: crypto.randomUUID(),
      place: 0,
      prize: "",
      pool,
      winner: pool[index].name,
    });
  }
  return createPortal(
    <dialog
      ref={dialog}
      className="wheelPreview"
      aria-labelledby="trialTitle"
      onClose={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="spread">
        <div>
          <small>Vista previa · {pool.length} participantes</small>
          <h2 id="trialTitle">{designs[design].name}</h2>
        </div>
        <button type="button" aria-label="Cerrar vista previa" onClick={close}>
          <X />
        </button>
      </div>
      <div
        className="previewStyles"
        role="group"
        aria-label="Diseño de la ruleta"
      >
        {(Object.keys(designs) as WheelStyle[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={design === key}
            onClick={() => {
              if (key === design) return;
              setTrial(undefined);
              finish(false);
              select(key);
            }}
          >
            {designs[key].name}
          </button>
        ))}
      </div>
      <div className="drawStage" data-wheel={design}>
        <WheelStage
          rule={rule}
          key={trial?.key ?? "idle"}
          wheelStyle={design}
          pool={pool}
          prizes={[]}
          outcome={trial}
          audible={!!account?.user.sound}
          done={() => finish(true)}
        />
        <div role="status">
          {finished ? (
            <>
              <small>Resultado de prueba</small>
              <strong>{trial?.winner}</strong>
            </>
          ) : spinning ? (
            "Giro de prueba en curso…"
          ) : (
            "Prueba la ruleta con tu lista y sus boletos."
          )}
        </div>
        <Action type="button" onClick={spin} disabled={spinning}>
          <RotateCw />
          {trial ? "Probar de nuevo" : "Girar de prueba"}
        </Action>
        <small>Esta prueba no guarda resultados ni entrega premios.</small>
      </div>
    </dialog>,
    document.body,
  );
}
