import { Expand } from "lucide-react";
import { ImagePreview } from "../shared/ImagePreview";
import { useState } from "react";
import { coverUrl } from "./manage";
const covers = {
  ronin: "Rōnin",
  shadow: "Sombras",
  dragon: "Dragón",
  gold: "Diamantes",
};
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
}: {
  initial: string;
  label?: string;
  logo?: boolean;
}) {
  const [preview, show] = useState(false);
  const [value, pick] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, warn] = useState(false);
  return (
    <fieldset className={logo ? "covers logoPicker" : "covers"} disabled={busy}>
      <legend>{label}</legend>
      <input type="hidden" name={logo ? "logo" : "cover"} value={value} />
      <button
        type="button"
        className="expandSample"
        aria-label={"Ampliar " + label}
        onClick={() => show(true)}
      >
        <img
          className="sample"
          src={coverUrl(value)}
          alt={"Vista previa · " + label}
        />
        <Expand />
      </button>
      {preview && (
        <ImagePreview
          title={label}
          src={coverUrl(value)}
          onClose={() => show(false)}
        />
      )}
      <div>
        {Object.entries(
          logo
            ? {
                kiba: "KIBA",
                "games/chess": "Mago",
                "games/brawl": "Calavera",
                "games/r6": "Casco",
              }
            : covers,
        ).map(([key, title]) => (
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
              pick(await compress(file, logo));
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
