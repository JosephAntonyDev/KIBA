/**
 * Modela y renderiza las ilustraciones propias de KIBA y las guarda en public/.
 *
 *   node scripts/artwork.mjs                 todas
 *   node scripts/artwork.mjs dragon fox      solo esas
 *
 * Necesita Blender 4.2 o posterior: en BLENDER va la ruta del ejecutable si no
 * está en el PATH. Las telas usan los mismos emblemas que genera la web.
 *
 * Nunca escribe Rōnin, Sombras, Katana neón, los nueve emblemas de animales
 * originales, el gato negro ni el arte de los juegos.
 */
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const covers = {
  "covers/banners": ["covers/castle", "covers/kitsune", "covers/blossom"],
  dragon: ["gold", "covers/shogun", "covers/drift", "covers/duel"],
  "covers/frost": ["covers/islands", "covers/twilight", "covers/fangs"],
};
const groups = Object.entries(covers).map(([first, rest]) => [first, ...rest]);
const masks = [
  "tiger",
  "wolf",
  "cobra",
  "raven",
  "lion",
  "jade",
  "fox",
  "shark",
  "beetle",
  "mage",
  "skull",
  "helmet",
];
const asked = process.argv.slice(2);
const wanted = (name) =>
  !asked.length ||
  asked.includes(name) ||
  asked.includes(name.split("/").pop());

function run(command, args) {
  return new Promise((done, fail) => {
    let log = "";
    const child = spawn(command, args, { shell: command === "npx" });
    child.stdout.on("data", (data) => (log += data));
    child.stderr.on("data", (data) => (log += data));
    child.on("error", fail);
    child.on("close", (code) =>
      code || log.includes("FALLO")
        ? fail(new Error(log.slice(-3000)))
        : done(log),
    );
  });
}
const blender = (script, args) =>
  run(process.env.BLENDER ?? "blender", [
    "-b",
    "--factory-startup",
    "--python-exit-code",
    "1",
    "-P",
    script,
    "--",
    ...args,
  ]);
async function save(from, name, width, height, quality) {
  await sharp(from)
    .resize(width, height)
    .webp({ quality, effort: 6 })
    .toFile("public/" + name + ".webp");
}

const work = await mkdtemp(join(tmpdir(), "kiba-arte-"));
await mkdir("public/covers", { recursive: true });
try {
  await run("npx", ["tsx", "scripts/art/cloths.ts", work]);
  await Promise.all([
    ...groups.map(async (group) => {
      const names = group.filter(wanted);
      if (!names.length) return;
      await blender("scripts/art/covers.py", [work, "1800", "110", ...names]);
      for (const name of names) {
        const from = join(work, name.replace("/", "-") + ".png");
        await save(from, name, 1800, 600, 82);
        // Estas dos también se usan en tamaño chico.
        if (!name.includes("/"))
          await save(from, name + "-small", 900, 300, 80);
      }
    }),
    (async () => {
      const names = masks.filter(wanted);
      if (!names.length) return;
      await blender("scripts/art/masks.py", [work, ...names]);
      for (const name of names)
        await save(
          join(work, name + ".png"),
          "avatars/" +
            (["mage", "skull", "helmet"].includes(name) ? "" : "mask-") +
            name,
          448,
          448,
          84,
        );
    })(),
  ]);
} finally {
  await rm(work, { recursive: true, force: true });
}
