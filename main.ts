// Emberline hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and writes dossier.json
// with the vendored make.fun library, so the judge sees exactly these files.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntry(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) {
    throw new Error(`cannot hand in Emberline: ${name}/ is missing beside main.ts (expected ${from})`);
  }
  cpSync(from, join(outputDir, name), { recursive: true });
}

// Fail fast with a readable message instead of a half-written output folder
// when the repository layout is wrong (game/index.html is the entry point).
if (!existsSync(join(repoRoot, 'game', 'index.html'))) {
  console.error('cannot hand in Emberline: game/index.html is missing');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
copyEntry('game');
copyEntry('screenshots');
try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  console.log(`dossier.json written to ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
