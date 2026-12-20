import { ZoomImage } from "../shared/ZoomImage";
import { useState } from "react";
import { coverUrl } from "./manage";
import { covers, logos } from "../shared/artwork";
async function compress(file: File, logo: boolean) {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = logo ? 320 : 1200;
    canvas.height = logo ? 320 : 450;
    const scale = (logo ? Math.min : Math.max)(
      canvas.width / bitmap.width,
      canvas.height / bitmap.height,
    );
    const w = bitmap.width * scale,
      h = bitmap.height * scale;
    canvas
      .getContext("2d")!
      .drawImage(bitmap, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    return canvas.toDataURL(logo ? "image/webp" : "image/jpeg", 0.82);
  } finally {
    bitmap.close();
  }
}
export function CoverPicker({
  initial,
  label = "Portada",
  logo = false,
  presetsOnly = false,
}: {
  initial: string;
  label?: string;
  logo?: boolean;
  presetsOnly?: boolean;
}) {
  const [value, pick] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, warn] = useState(false);
  return (
    <fieldset className={logo ? "covers logoPicker" : "covers"} disabled={busy}>
      <legend>{label}</legend>
      <input type="hidden" name={logo ? "logo" : "cover"} value={value} />
      <ZoomImage className="sample" src={coverUrl(value)} title={label} />
      <div>
        {Object.entries(logo ? logos : covers).map(([key, title]) => (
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
      {!presetsOnly && (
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
                pick(await compress(file, logo));
              } catch {
                warn(true);
              } finally {
                setBusy(false);
              }
            }}
          />
        </label>
      )}
      {error && (
        <small role="alert">
          No se pudo leer la imagen. Prueba con JPG, PNG o WebP.
        </small>
      )}
    </fieldset>
  );
}
