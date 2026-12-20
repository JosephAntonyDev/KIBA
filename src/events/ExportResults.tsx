import { useEffect, useState } from "react";
import { Download, Share2 } from "lucide-react";
import { Action } from "../shared/Action";
import type { Competition } from "./model";
import { perPage, poster } from "./poster";
export function ExportResults({ event: e }: { event: Competition }) {
  const [page, choose] = useState(0);
  const [output, set] = useState<{ url: string; file: File }>();
  const [error, warn] = useState("");
  const pages = Math.ceil(e.awards.length / perPage);
  useEffect(() => {
    let live = true,
      url = "";
    set(undefined);
    warn("");
    poster(e, page)
      .then((blob) => {
        if (!live) return;
        url = URL.createObjectURL(blob);
        const file = new File(
          [blob],
          "KIBA-" +
            e.title.replace(/[^\p{L}\d]+/gu, "-") +
            "-" +
            (page + 1) +
            ".png",
          { type: "image/png" },
        );
        set({ url, file });
      })
      .catch(() => {
        if (live)
          warn(
            "No se pudo generar la imagen. Recarga el evento para intentarlo de nuevo.",
          );
      });
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [e, page]);
  return (
    <div className="export">
      {pages > 1 && (
        <label>
          Imagen{" "}
          <select
            value={page}
            onChange={(ev) => choose(Number(ev.target.value))}
          >
            {Array.from({ length: pages }, (_, i) => (
              <option key={i} value={i}>
                {i + 1} de {pages} · Lugares {i * perPage + 1}–
                {Math.min(e.awards.length, (i + 1) * perPage)}
              </option>
            ))}
          </select>
        </label>
      )}
      {output ? (
        <>
          <Action href={output.url} download={output.file.name}>
            <Download />
            Descargar imagen
          </Action>
          {navigator.canShare?.({ files: [output.file] }) && (
            <Action
              variant="secondary"
              onClick={async () => {
                try {
                  await navigator.share({ files: [output.file] });
                } catch (err) {
                  if ((err as Error).name !== "AbortError")
                    warn(
                      "Descarga la imagen para compartirla desde tu galería.",
                    );
                }
              }}
            >
              <Share2 />
              Compartir
            </Action>
          )}
        </>
      ) : (
        !error && <small>Preparando imagen…</small>
      )}
      {error && <small role="alert">{error}</small>}
    </div>
  );
}
