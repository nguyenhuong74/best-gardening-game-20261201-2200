// Moonseed Terrace hand-in (Node 22, standard library only).
// Copies the static game and its screenshots beside this file into the
// output directory and writes dossier.json with the vendored make.fun
// library, exactly as the grader will rebuild it.
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(output, { recursive: true });
cpSync(join(root, "game"), join(output, "game"), { recursive: true });
mkdirSync(join(output, "screenshots"), { recursive: true });
if (existsSync(join(root, "screenshots"))) {
  cpSync(join(root, "screenshots"), join(output, "screenshots"), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(output, "dossier.json"), buildDossier(output, caps));
  console.log("Moonseed Terrace: game, screenshots and dossier.json written to " + output);
} catch (err) {
  console.error("Moonseed Terrace: dossier refused: " + (err instanceof Error ? err.message : String(err)));
  process.exitCode = 1;
}
