import { crest, crestSvg, dyes, hasLogo, svgUrl, type Dye } from "./crest";
import { teethPath, teeth, urokoPath, uroko } from "./pattern";

export type Standard = {
  /** Texto vertical del estandarte. Sin nombre queda la tela cruda. */
  name: string;
  logo?: string | null;
  /** Dibuja el logo de KIBA en vez de un emblema. */
  house?: boolean;
};
const raw: Dye = {
  name: "Tela cruda",
  cloth: "#2a3358",
  mark: "#55608f",
  deep: "#1f2747",
};
const house: Dye = {
  ...dyes[0],
  cloth: "#1a1430",
  mark: "#ff6428",
  deep: "#0f0b20",
};
export const dyeOf = ({ name, house: own }: Standard) =>
  own ? house : name ? crest(name).dye : raw;

const images = new Map<string, Promise<HTMLImageElement>>();
function load(src: string) {
  let image = images.get(src);
  if (!image) {
    image = new Promise((done, fail) => {
      const element = new Image();
      element.onload = () => done(element);
      element.onerror = fail;
      element.src = src;
    });
    images.set(src, image);
  }
  return image;
}
const markOf = ({ name, logo, house: own }: Standard) =>
  own
    ? load("/kiba.svg")
    : hasLogo(logo)
      ? load("/" + logo + ".webp")
      : name
        ? load(svgUrl(crestSvg(name, 400)))
        : null;

/**
 * El nombre va en una o dos columnas, según con cuál se lea más grande. Solo
 * se corta si ni así cabe.
 */
function columns(
  name: string,
  measure: (text: string) => number,
  room: number,
  width: number,
) {
  const words = name.split(/\s+/);
  const options = [[name]];
  for (let i = 1; i < words.length; i++)
    options.push([words.slice(0, i).join(" "), words.slice(i).join(" ")]);
  const [best] = options
    .map((lines) => ({
      lines,
      font: Math.min(
        width * (lines.length > 1 ? 0.36 : 0.46),
        room / Math.max(...lines.map(measure)),
      ),
    }))
    .sort((a, b) => b.font - a.font);
  const font = Math.max(width * 0.15, best.font);
  return {
    font,
    lines: best.lines.map((line) => {
      let text = line;
      while (text.length > 3 && measure(text) * font > room + 0.5)
        text = text.replace(/…$/, "").slice(0, -1).trimEnd() + "…";
      return text;
    }),
  };
}

/** Pinta el estandarte plano una vez. Después solo se copia por franjas. */
export async function weave(
  standard: Standard,
  width: number,
  height: number,
  ratio: number,
) {
  const [mark] = await Promise.all([
    markOf(standard),
    document.fonts.load("800 40px 'Barlow Condensed'"),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(ratio, ratio);
  const dye = dyeOf(standard);
  const count = Math.max(4, Math.round(width / 20));
  const step = width / count,
    drop = (step / teeth.width) * teeth.height;

  // Silueta: rectángulo con el borde inferior de colmillos.
  const shape = new Path2D();
  shape.rect(0, 0, width, height - drop);
  for (let i = 0; i < count; i++)
    shape.addPath(
      new Path2D(teethPath),
      new DOMMatrix()
        .translate(i * step, height - drop - 0.5)
        .scale(step / teeth.width),
    );
  ctx.fillStyle = dye.cloth;
  ctx.fill(shape);
  ctx.clip(shape);

  // El patrón teñido en la franja baja, como en un nobori.
  const cell = Math.max(16, width / 5),
    scale = cell / uroko.width;
  const top = height * 0.76;
  ctx.fillStyle = dye.deep;
  for (let y = top, row = 0; y < height; y += uroko.height * scale, row++)
    for (let x = row % 2 ? -cell / 2 : 0; x < width; x += cell) {
      const path = new Path2D();
      path.addPath(
        new Path2D(urokoPath),
        new DOMMatrix().translate(x, y).scale(scale),
      );
      ctx.fill(path);
    }
  // Dobladillo superior, donde pasa el travesaño.
  ctx.fillRect(0, 0, width, Math.max(5, height * 0.022));

  // En telas cortas el emblema cede espacio al nombre.
  const size = standard.name
    ? Math.min(width * 0.74, height * 0.31)
    : width * 0.74;
  const markTop = height * 0.065;
  if (mark) {
    ctx.save();
    if (hasLogo(standard.logo) && !standard.house) {
      ctx.beginPath();
      ctx.arc(width / 2, markTop + size / 2, size / 2, 0, Math.PI * 2);
      ctx.fillStyle = dye.mark;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(
        width / 2,
        markTop + size / 2,
        size / 2 - width * 0.03,
        0,
        Math.PI * 2,
      );
      ctx.clip();
    }
    ctx.drawImage(
      mark,
      (width - size) / 2,
      markTop,
      size,
      size * (standard.house ? 44 / 48 : 1),
    );
    ctx.restore();
  } else {
    // Hueco cosido: aquí irá el emblema.
    ctx.strokeStyle = dye.mark;
    ctx.lineWidth = Math.max(1.5, width * 0.014);
    ctx.setLineDash([width * 0.055, width * 0.045]);
    ctx.beginPath();
    ctx.arc(width / 2, markTop + size / 2, size / 2 - 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (standard.name) {
    const start = markTop + size + height * 0.035;
    const room = top - start - height * 0.025;
    ctx.font = '800 100px "Barlow Condensed", sans-serif';
    const measure = (text: string) => ctx.measureText(text).width / 100;
    const { lines, font } = columns(standard.name, measure, room, width);
    ctx.save();
    ctx.translate(width / 2, start);
    ctx.rotate(Math.PI / 2);
    ctx.font = `800 ${font}px "Barlow Condensed", sans-serif`;
    ctx.fillStyle = dye.mark;
    ctx.textBaseline = "middle";
    lines.forEach((line, i) =>
      ctx.fillText(
        line,
        0,
        (i - (lines.length - 1) / 2) * font * 0.9 + font * 0.02,
      ),
    );
    ctx.restore();
  }
  return canvas;
}

/**
 * Ondea la tela copiándola en franjas horizontales desplazadas. El movimiento
 * crece hacia abajo porque arriba la sujeta el travesaño.
 */
export function wave(
  ctx: CanvasRenderingContext2D,
  cloth: HTMLCanvasElement,
  options: {
    width: number;
    height: number;
    pad: number;
    ratio: number;
    time: number;
    phase: number;
    /** 0 = quieta, 1 = viento normal. */
    wind: number;
    /** 0 = enrollada en el travesaño, 1 = desplegada. */
    open: number;
  },
) {
  const { width, height, pad, ratio, time, phase, wind, open } = options;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width + pad * 2, height + pad);
  const strip = Math.max(3, Math.round(height / 72));
  const shown = height * open;
  const t = time / 1000;
  const rows: { y: number; h: number; x: number; light: number }[] = [];
  for (let y = 0; y < shown; y += strip) {
    const depth = y / height;
    const hold = depth ** 1.35;
    const angle = depth * 5.2 - t * 1.9 + phase;
    const sway =
      (Math.sin(angle) * 0.62 + Math.sin(angle * 0.43 + 1.3) * 0.38) *
      hold *
      pad *
      wind;
    rows.push({
      y,
      h: Math.min(strip, shown - y),
      x: pad + sway,
      // La pendiente de la onda decide si la franja mira a la luz.
      light: Math.cos(angle) * (0.25 + hold) * wind,
    });
  }
  for (const { y, h, x } of rows)
    ctx.drawImage(
      cloth,
      0,
      y * ratio,
      cloth.width,
      h * ratio,
      x,
      y,
      width,
      h + 0.6,
    );
  // La luz va después, en una sola pasada y solo donde hay tela.
  ctx.globalCompositeOperation = "source-atop";
  for (const { y, h, x, light } of rows) {
    if (Math.abs(light) < 0.05) continue;
    ctx.fillStyle =
      light > 0
        ? `rgba(255,240,215,${(light * 0.13).toFixed(3)})`
        : `rgba(12,8,32,${(-light * 0.27).toFixed(3)})`;
    ctx.fillRect(x, y, width, h);
  }
  ctx.globalCompositeOperation = "source-over";
  // Rollo de tela que baja al desplegarse.
  if (open < 1) {
    const roll = Math.max(6, width * 0.1 * (1 - open) + 5);
    ctx.fillStyle = "rgba(12,8,32,.55)";
    ctx.fillRect(pad - 2, shown - roll / 2, width + 4, roll);
  }
}
