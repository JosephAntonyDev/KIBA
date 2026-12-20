import { useState } from "react";
import { coverUrl } from "./manage";
const covers = {
  ronin: "Rōnin",
  shadow: "Sombras",
  dragon: "Dragón",
  gold: "Diamantes",
};
async function compress(file: File) {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 450;
    const scale = Math.max(
      canvas.width / bitmap.width,
      canvas.height / bitmap.height,
    );
    const w = bitmap.width * scale,
      h = bitmap.height * scale;
    canvas
      .getContext("2d")!
      .drawImage(bitmap, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    bitmap.close();
  }
}
export function CoverPicker({ initial }: { initial: string }) {
  const [value, pick] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, warn] = useState(false);
  return (
    <fieldset className="covers" disabled={busy}>
      <legend>Portada</legend>
      <input type="hidden" name="cover" value={value} />
      <img
        className="sample"
        src={coverUrl(value)}
        alt="Vista previa de la portada"
      />
      <div>
        {Object.entries(covers).map(([key, title]) => (
          <button
            type="button"
            key={key}
            aria-pressed={key === value}
            onClick={() => {
              pick(key);
              warn(false);
            }}
          >
            <img src={coverUrl(key)} alt={title} />
          </button>
        ))}
      </div>
      <label>
        Subir una imagen
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={async (ev) => {
            const file = ev.target.files?.[0];
            if (!file) return;
            ev.target.value = "";
            setBusy(true);
            warn(false);
            try {
              pick(await compress(file));
            } catch {
              warn(true);
            } finally {
              setBusy(false);
            }
          }}
        />
      </label>
      {error && (
        <small role="alert">
          No se pudo leer la imagen. Prueba con JPG, PNG o WebP.
        </small>
      )}
    </fieldset>
  );
}
