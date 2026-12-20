import type { Clan } from "../community/account";
import { formats, type Competition } from "./model";
import { coverUrl } from "./manage";
import { gameFor } from "../games/library";
export const perPage = 4;
const display = (size: number) =>
  "italic 900 " + size + 'px "Barlow Condensed",sans-serif';
const body = (size: number) => "650 " + size + 'px "Inter Variable",sans-serif';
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
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d")!;
  const game = gameFor(e.game);
  const [art, logo, icon, emblem] = await Promise.all([
    image(coverUrl(e.cover)),
    image("/kiba.svg"),
    image(game?.image ?? "/kiba.svg"),
    clan?.logo ? image(coverUrl(clan.logo)).catch(() => null) : null,
    document.fonts.load(display(90)),
    document.fonts.load(body(32)),
  ]);
  const wheel = e.format === "wheel";
  const items = e.awards.slice(page * perPage, (page + 1) * perPage);
  const pages = Math.ceil(e.awards.length / perPage);
  function label(
    text: string,
    x: number,
    y: number,
    font: string,
    color = "#fff",
    width = 950,
  ) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y, width);
  }
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: string,
  ) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = color;
    ctx.fill();
  }
  const base = "#101017";
  box(0, 0, 1080, 1350, 0, base);
  const scale = Math.max(1080 / art.width, 560 / art.height);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 1080, 560);
  ctx.clip();
  ctx.drawImage(
    art,
    (1080 - art.width * scale) / 2,
    (560 - art.height * scale) / 2,
    art.width * scale,
    art.height * scale,
  );
  const shade = ctx.createLinearGradient(0, 0, 0, 560);
  shade.addColorStop(0, "#070710b0");
  shade.addColorStop(0.32, "#07071018");
  shade.addColorStop(0.68, "#0b0b14d9");
  shade.addColorStop(1, base);
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 1080, 560);
  ctx.restore();
  ctx.drawImage(logo, 58, 48, 76, 70);
  label("KIBA", 142, 107, display(72));
  const orange = "#ff833d";
  const badge = wheel ? "SORTEO" : "TORNEO";
  box(800, 52, 214, 62, 14, orange);
  label(badge, 842, 96, display(42), base, 140);
  const title = e.title.toUpperCase();
  if (title.length > 22)
    splitPrize(title).forEach((line, i) =>
      label(line, 56, 320 + 81 * i, display(87), "white", 958),
    );
  else label(title, 56, 401, display(114), "white", 958);
  ctx.save();
  box(62, 432, 60, 60, 15, base);
  ctx.clip();
  ctx.drawImage(icon, 62, 432, 60, 60);
  ctx.restore();
  label(game?.name ?? e.game, 142, 474, body(32), "#fff", 855);
  label(
    e.awards.length === 1
      ? wheel
        ? "GANADOR"
        : "CAMPEÓN"
      : wheel
        ? "GANADORES"
        : "PODIO",
    60,
    599,
    display(76),
    "#ffbc72",
  );
  ctx.textAlign = "right";
  label(formats[e.format], 1015, 590, body(28), "#bebcc9", 500);
  ctx.textAlign = "left";
  const step = 600 / items.length;
  items.forEach(({ name, prize }, i) => {
    const rank = page * perPage + i + 1;
    const tint = wheel
      ? orange
      : (["#ffd373", "#cad9ff", "#f0a278"][rank - 1] ?? orange);
    const y = 632 + i * step;
    const h = step - 16;
    box(60, y, 960, h, 24, "#21212d");
    box(60, y, 9, h, 5, tint);
    if (items.length === 1) {
      ctx.textAlign = "center";
      ctx.drawImage(logo, 470, y + 60, 140, 128);
      label((wheel ? "GIRO " : "LUGAR ") + rank, 540, y + 250, body(32), tint);
      label(name, 540, y + 375, display(126), "white", 840);
      const reward = prize || "Sin premio";
      const lines = reward.length > 28 ? splitPrize(reward) : [reward];
      lines.forEach((line, j) =>
        label(line, 540, y + 465 + j * 50, body(44), tint, 840),
      );
      ctx.textAlign = "left";
      return;
    }
    box(92, y + h / 2 - 46, 100, 92, 22, tint + "21");
    ctx.textAlign = "center";
    label(
      (wheel ? "#" : "") + rank + (wheel ? "" : "º"),
      142,
      y + h / 2 + 19,
      display(56),
      tint,
      84,
    );
    ctx.textAlign = "left";
    label(
      name,
      224,
      y + h / 2 - 12,
      body(items.length === 4 ? 42 : 52),
      "white",
      760,
    );
    const reward = prize || "Sin premio";
    ctx.font = body(32);
    const lines =
      ctx.measureText(reward).width > 755 ? splitPrize(reward) : [reward];
    lines.forEach((line, j) =>
      label(
        line,
        224,
        y + h / 2 + (lines.length > 1 ? 22 : 32) + j * 29,
        body(lines.length > 1 ? 26 : 32),
        tint,
        755,
      ),
    );
  });
  box(60, 1248, 960, 2, 0, "#41414d");
  const clanName = clan?.name ?? e.clan;
  if (clanName) {
    ctx.save();
    box(60, 1264, 70, 70, 16, "#252530");
    ctx.clip();
    if (emblem) ctx.drawImage(emblem, 60, 1264, 70, 70);
    else ctx.drawImage(logo, 68, 1274, 54, 50);
    ctx.restore();
    label(clanName, 150, 1310, body(34), "#fff", 510);
  } else label("KIBA · Arena de clanes", 60, 1308, body(27), "#d4d2db", 580);
  ctx.textAlign = "right";
  label(
    pages > 1
      ? "Página " + (page + 1) + " de " + pages
      : e.players.length + " participantes",
    1018,
    1308,
    body(27),
    "#d4d2db",
    340,
  );
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(Error("PNG"))),
      "image/png",
    ),
  );
}
function splitPrize(text: string) {
  const chars = Array.from(text);
  const mid = Math.ceil(chars.length / 2);
  const gap = chars.findIndex(
    (c, i) => i >= mid - 5 && i <= mid + 5 && c === " ",
  );
  const cut = gap < 0 ? mid : gap;
  return [chars.slice(0, cut).join(""), chars.slice(cut).join("").trim()];
}
