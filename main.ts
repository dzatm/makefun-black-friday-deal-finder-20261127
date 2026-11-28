// Hand-in program for the black-friday-deal-finder-01 entry (Node 22, standard library only).
// The site itself is the static app/ folder beside this file ("Doorbuster Board": 67 real
// Black Friday 2026 deals with search, filters, a cross-store compare view, per-deal pages
// and price-history verdicts from the Sat 28 Nov 2026 evening re-check). This program copies app/
// and screenshots/ into the output directory and writes dossier.json with the vendored make.fun
// frontend library, using the scorer's caps: dossier text capped at 163840 bytes, at most 4
// screenshots of at most 262144 bytes each, at most 993 entries in app/ and 16 MiB of app files.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output.
// (v4: board grown to 67 deals; every deal carries a price-history verdict.)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const dest = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(dest, { recursive: true });
cpSync(join(root, 'app'), join(dest, 'app'), { recursive: true });

const shotsDest = join(dest, 'screenshots');
mkdirSync(shotsDest, { recursive: true });
const shotsSrc = join(root, 'screenshots');
if (existsSync(shotsSrc)) cpSync(shotsSrc, shotsDest, { recursive: true });

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

writeFileSync(join(dest, 'dossier.json'), buildDossier(dest, caps));
