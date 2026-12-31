import { crest } from "../brand/crest";
import { teeth, teethPath } from "../brand/pattern";
import { weave } from "../brand/weave";
import type { Clan } from "../community/account";
import { gameFor } from "../games/library";
import { modes, raffleOf, splits } from "../raffle/application";
import { tournament } from "../tournament/application";
import { coverUrl } from "./manage";
import { formats, type Competition } from "./model";

export const perPage = 4;
const color = {
  night: "#151b33",
  ink: "#0f1428",
  indigo: "#1f2847",
  hemp: "#f3e9d6",
  ash: "#b3b8d4",
  kaki: "#ff6428",
  soft: "#545a7c",
};
const display = (size: number, weight = 800) =>
  weight + " " + size + 'px "Barlow Condensed",sans-serif';
const body = (size: number) => "600 " + size + 'px "Inter Variable",sans-serif';

type Item = { name: string; detail: string; score?: string };
export function posterFormat(e: Competition) {
  if (splits(e))
    return e.raffle?.teamMethod === "random"
      ? "Sorteo: Equipos aleatorios"
      : "Sorteo: Equipos equilibrados";
  return e.format === "wheel"
    ? "Sorteo: " + modes[raffleOf(e).mode].name
    : "Torneo: " + formats[e.format];
}

function scores(e: Competition) {
  const stats = new Map<string, string>();
  if (e.format === "wheel") return stats;
  const { league, rounds } = tournament(e);
  const games = rounds.flatMap((r) => r.games);
  for (const { name } of e.awards) {
    const row = league?.rows.find((r) => r.name === name);
    const played = games.filter(
      (g) => g.winner && (g.a === name || g.b === name),
    );
    const total = (row?.played ?? 0) + played.length;
    const wins =
      (row?.wins ?? 0) + played.filter((g) => g.winner === name).length;
    if (!total) continue;
    const points = row
      ? row.points + (e.format === "mixed" ? " pts en liga" : " pts") + " · "
      : "";
    stats.set(
      name,
      points +
        (total === 1
          ? wins
            ? "1 duelo ganado"
            : "1 duelo perdido"
          : wins + " de " + total + " duelos ganados"),
    );
  }
  return stats;
}
/** Lo que se anuncia: ganadores, podio o equipos completos. */
export function posterItems(e: Competition): Item[] {
  const stats = scores(e);
  if (!splits(e))
    return e.awards.map((a) => ({
      name: a.name,
      detail: a.prize || "Sin premio",
      score: stats.get(a.name),
    }));
  return [...new Set(e.prizes)].map((team) => ({
    name: team,
    detail: e.awards
      .filter((a) => a.prize === team)
      .map((a) => a.name)
      .join(", "),
  }));
}
async function image(src: string) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}
export async function poster(
  e: Competition,
  page: number,
  clan?: Pick<Clan, "name" | "logo">,
) {
  const W = 1080,
    H = 1350,
    left = 64,
    wide = W - left * 2;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const all = posterItems(e);
  const items = all.slice(page * perPage, (page + 1) * perPage);
  const pages = Math.ceil(all.length / perPage);
  const clanName = clan?.name ?? e.clan;
  const solo = items.length === 1 && !splits(e);
  const [art, logo, banner, flag] = await Promise.all([
    image(coverUrl(e.cover)),
    image("/kiba.svg"),
    solo ? weave({ name: items[0].name }, 290, 600, 1) : null,
    clanName ? weave({ name: clanName, logo: clan?.logo }, 128, 330, 1) : null,
    document.fonts.load(display(90)),
    document.fonts.load("italic " + display(90, 900)),
    document.fonts.load(body(32)),
  ]);
  /** Escribe en las líneas que quepan y devuelve cuántas usó. */
  function write(
    text: string,
    x: number,
    y: number,
    font: string,
    fill: string,
    width: number,
    rows = 1,
    gap = 40,
  ) {
    ctx.font = font;
    ctx.fillStyle = fill;
    const fits = (line: string) => ctx.measureText(line).width <= width;
    const lines: string[] = [];
    let line = "";
    for (const word of text.split(/\s+/)) {
      const next = line ? line + " " + word : word;
      if (line && !fits(next)) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
    const shown = lines.slice(0, rows);
    if (lines.length > rows) shown[rows - 1] += " " + lines[rows];
    shown.forEach((value, i) => {
      let cut = value;
      while (cut.length > 2 && !fits(cut))
        cut = cut.replace(/…$/, "").slice(0, -1).trimEnd() + "…";
      ctx.fillText(cut, x, y + i * gap);
    });
    return shown.length;
  }
  function fangs(y: number, fill: string, step = 40) {
    ctx.fillStyle = fill;
    const scale = step / teeth.width;
    for (let x = 0; x < W; x += step) {
      const path = new Path2D();
      path.addPath(
        new Path2D(teethPath),
        new DOMMatrix().translate(x, y).scale(scale, -scale),
      );
      ctx.fill(path);
    }
  }
  ctx.fillStyle = color.night;
  ctx.fillRect(0, 0, W, H);

  const top = 470;
  const scale = Math.max(W / art.width, top / art.height);
  const spare = art.width * scale - W;
  ctx.drawImage(
    art,
    -spare * 0.66,
    (top - art.height * scale) / 2,
    art.width * scale,
    art.height * scale,
  );
  fangs(top + 1, color.night);
  ctx.fillStyle = color.night;
  ctx.fillRect(0, top, W, H - top);

  ctx.fillStyle = color.ink;
  ctx.fillRect(0, 0, 268, 98);
  ctx.drawImage(logo, 34, 24, 55, 50);
  ctx.font = "italic " + display(64, 900);
  ctx.fillStyle = color.hemp;
  ctx.fillText("KIBA", 104, 71);

  if (flag) ctx.drawImage(flag, W - left - 128, 0);

  const used = write(
    e.title,
    left,
    top + 92,
    display(88),
    color.hemp,
    wide,
    2,
    80,
  );
  let y = top + 92 + (used - 1) * 80 + 48;
  write(gameFor(e.game)?.name ?? e.game, left, y, body(30), color.ash, wide);
  y += 40;
  const floor = H - 74;
  function formatLine(x: number, base: number, width: number) {
    ctx.fillStyle = color.soft;
    ctx.fillRect(x, base - 62, width, 2);
    ctx.save();
    ctx.translate(x, base);
    ctx.transform(1, 0, -0.24, 1, 0, 0);
    ctx.fillStyle = color.kaki;
    ctx.fillRect(0, -32, 9, 33);
    ctx.fillRect(15, -32, 5, 33);
    ctx.restore();
    const label = posterFormat(e);
    let size = 44;
    ctx.font = display(size);
    while (ctx.measureText(label).width > width - 42 && size > 32)
      ctx.font = display(--size);
    write(label, x + 42, base, display(size), color.hemp, width - 42);
  }
  if (solo && banner) {
    const [{ name, detail, score }] = items;
    const tall = floor - y - 10;
    const size = Math.min(1, tall / 600);
    ctx.drawImage(banner, left, y, 290 * size, 600 * size);
    const x = left + 290 * size + 48;
    const width = W - left - x;
    const base = y + tall - (score ? 105 : 83);
    ctx.font = display(104);
    const extraName =
      name.includes(" ") && ctx.measureText(name).width > width ? 92 : 0;
    ctx.font = body(38);
    const extraPrize = ctx.measureText(detail).width > width ? 96 : 0;
    const middle = Math.max(
      y + 138,
      Math.min(y + tall * 0.435, base - 148 - extraName - extraPrize),
    );
    write(
      all.length === 1 ? "Ganó" : "Ganador " + (page * perPage + 1),
      x,
      middle - 92,
      body(34),
      color.ash,
      width,
    );
    const rows = write(
      name,
      x,
      middle,
      display(104),
      color.hemp,
      W - left - x,
      2,
      92,
    );
    const prizeY = middle + (rows - 1) * 92 + 60;
    write(
      detail,
      x,
      prizeY,
      body(38),
      "#f0b429",
      W - left - x,
      Math.max(1, Math.min(3, 1 + Math.floor((base - 85 - prizeY) / 48))),
      48,
    );
    formatLine(x, base, width);
    if (score) write(score, x, base + 49, body(30), color.ash, width);
  } else {
    const step = Math.min(232, (floor - y - 84) / items.length);
    // Con pocos ganadores las filas crecen y el texto con ellas.
    const grow = Math.max(1, Math.min(1.45, step / 150));
    items.forEach(({ name, detail, score }, i) => {
      const h = step - 12;
      const at = y + i * step;
      const { dye } = crest(name);
      ctx.fillStyle = color.hemp;
      ctx.fillRect(left, at, wide, h);
      ctx.fillStyle = dye.cloth;
      ctx.fillRect(left, at, 112, h);
      ctx.fillStyle = color.night;
      ctx.fillRect(left + 112, at, 5, h);
      ctx.textAlign = "center";
      write(
        String(page * perPage + i + 1),
        left + 56,
        at + h / 2 + 24 * grow,
        display(70 * grow),
        dye.mark,
        100,
      );
      ctx.textAlign = "left";
      const long = splits(e);
      const compact = score ? Math.min(grow, h / 132) : grow;
      write(
        name,
        left + 140,
        at + h / 2 - (score ? 18 : long ? 22 : 8) * compact,
        display((score ? 48 : 54) * compact),
        color.ink,
        wide - 170,
      );
      write(
        detail,
        left + 140,
        at + h / 2 + (score ? 18 : long ? 18 : 38) * compact,
        body((long ? 26 : 29) * compact),
        color.soft,
        wide - 170,
        long ? 2 : 1,
        33 * grow,
      );
      if (score)
        write(
          score,
          left + 140,
          at + h / 2 + 51 * compact,
          body(27 * compact),
          color.indigo,
          wide - 170,
        );
    });
    formatLine(left, y + step * items.length + 60, wide);
  }
  write(
    e.players.length + " participantes",
    left,
    H - 30,
    body(26),
    color.ash,
    500,
  );
  if (pages > 1) {
    ctx.textAlign = "right";
    write(
      "Imagen " + (page + 1) + " de " + pages,
      W - left,
      H - 30,
      body(26),
      color.ash,
      340,
    );
  }
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(Error("PNG"))),
      "image/png",
    ),
  );
}
