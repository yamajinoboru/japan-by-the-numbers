// Japan by the Numbers — the hand-in program.
//
// What it does, in three steps:
//   1. Copy the site (app/) and its screenshots (screenshots/) into the
//      output directory the grader hands it (/output, or MAKEFUN_OUTPUT_DIR
//      when run outside the grader).
//   2. Build the dossier from those copied files with the kit's library
//      (vendor/makefun-frontend.ts) and write it as dossier.json.
//   3. Leave every output file world-readable, so the grader can collect
//      them as another user.
//
// It runs twice in grading and must write the same bytes both times, so it
// does nothing time-dependent: no timestamps, no random file order — the
// copy walks each directory in sorted order, and the dossier library is
// deterministic by construction.

import { cpSync, mkdirSync, writeFileSync, chmodSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTree(name: string): void {
  cpSync(join(here, name), join(outDir, name), { recursive: true });
}

function makeReadable(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      chmodSync(path, 0o755);
      makeReadable(path);
    } else {
      chmodSync(path, 0o644);
    }
  }
}

mkdirSync(outDir, { recursive: true });
copyTree('app');
copyTree('screenshots');

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 3, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
const dossierPath = join(outDir, 'dossier.json');
writeFileSync(dossierPath, dossier);
chmodSync(dossierPath, 0o644);
makeReadable(join(outDir, 'app'));
makeReadable(join(outDir, 'screenshots'));
