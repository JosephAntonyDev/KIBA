import { ImagePreview } from "../shared/ImagePreview";
import { EventClan } from "./EventClan";
import { useContext, useEffect, useState } from "react";
import { ImageIcon, Download, Share2 } from "lucide-react";
import { Action } from "../shared/Action";
import type { Competition } from "./model";
import { perPage, poster, posterItems } from "./poster";
export function ExportResults({ event: e }: { event: Competition }) {
  const [open, show] = useState(false);
  const [page, choose] = useState(0);
  return (
    <div className="export">
      <Action
        variant="secondary"
        onClick={() => {
          choose(0);
          show(true);
        }}
      >
        <ImageIcon />
        Crear imagen
      </Action>
      {open && (
        <PosterPreview
          event={e}
          page={page}
          choose={choose}
          close={() => show(false)}
        />
      )}
    </div>
  );
}
function PosterPreview({
  event: e,
  page,
  choose,
  close,
}: {
  event: Competition;
  page: number;
  choose: (page: number) => void;
  close: () => void;
}) {
  const clan = useContext(EventClan);
  const [output, set] = useState<{ url: string; file: File }>();
  const [error, warn] = useState("");
  const total = posterItems(e).length;
  const pages = Math.ceil(total / perPage);
  useEffect(() => {
    let live = true,
      url = "";
    set(undefined);
    warn("");
    poster(e, page, clan)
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
  }, [e, page, clan]);
  return (
    <ImagePreview
      title="Vista previa de resultados"
      src={output?.url}
      onClose={close}
      error={error}
    >
      {pages > 1 && (
        <select
          aria-label="Imagen de resultados"
          value={page}
          onChange={(ev) => {
            set(undefined);
            choose(Number(ev.target.value));
          }}
        >
          {Array.from({ length: pages }, (_, i) => (
            <option key={i} value={i}>
              Imagen {i + 1} de {pages}, lugares {i * perPage + 1} a{" "}
              {Math.min(total, (i + 1) * perPage)}
            </option>
          ))}
        </select>
      )}
      {output && (
        <div className="previewActions">
          <Action href={output.url} download={output.file.name}>
            <Download />
            Descargar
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
        </div>
      )}
      {output && !navigator.canShare?.({ files: [output.file] }) && (
        <small>Descarga el PNG para enviarlo por WhatsApp.</small>
      )}
    </ImagePreview>
  );
}
