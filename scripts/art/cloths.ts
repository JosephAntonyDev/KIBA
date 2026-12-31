/** Telas de los estandartes: usan los mismos emblemas que genera la web. */
import sharp from "sharp";
import { crest, crestSvg } from "../../src/brand/crest";
import {
  fang,
  teeth,
  teethPath,
  uroko,
  urokoPath,
} from "../../src/brand/pattern";

const [out] = process.argv.slice(2);
const names = [
  "Lobos",
  "Oni",
  "Tormenta",
  "Colmillo",
  "Garra",
  "Bruma",
  "Ceniza",
  "Marea",
];
const W = 360,
  H = 1260;
await Promise.all(
  names.map(async (name, i) => {
    const { dye } = crest(name);
    const n = 6,
      step = W / n,
      drop = (step / teeth.width) * teeth.height;
    const cell = W / 5,
      k = cell / uroko.width;
    let art = `<rect width="${W}" height="${H - drop}" fill="${dye.cloth}"/>`;
    for (let t = 0; t < n; t++)
      art += `<path d="${teethPath}" transform="translate(${t * step} ${H - drop - 1}) scale(${step / teeth.width})" fill="${dye.cloth}"/>`;
    for (
      let y = H * 0.74, row = 0;
      y < H - drop - 6;
      y += uroko.height * k, row++
    )
      for (let x = row % 2 ? -cell / 2 : 0; x < W; x += cell)
        art += `<path d="${urokoPath}" transform="translate(${x} ${y}) scale(${k})" fill="${dye.deep}"/>`;
    const mark = Buffer.from(crestSvg(name, 300)).toString("base64");
    art += `<image href="data:image/svg+xml;base64,${mark}" x="50" y="70" width="260" height="260"/>`;
    for (let t = 0; t < 3; t++)
      art += `<path d="${fang}" transform="translate(${W / 2 - 46} ${400 + t * 150}) scale(3.6 3.2)" fill="${dye.mark}"/>`;
    art += `<rect width="${W}" height="26" fill="${dye.deep}"/>`;
    await sharp(
      Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${art}</svg>`,
      ),
    )
      .png()
      .toFile(`${out}/tela-${i}.png`);
  }),
);
