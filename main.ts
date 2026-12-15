// Moth & Moonlight — hand-in program (Node 22, standard library only).
//
// The game is the game/ folder beside this file: plain static files a desktop
// browser loads offline (index.html plus its ES modules, no library, no
// network request). This program copies game/ and screenshots/ to /output
// (MAKEFUN_OUTPUT_DIR stands in outside the grader) and writes
// /output/dossier.json with buildDossier from the vendored make.fun library,
// under the same caps the scorer applies, so a local run refuses exactly what
// the gate would refuse.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: dossier text 160 KiB, at most 4 screenshots of 256 KiB,
// game/ at most 993 entries and 48 MiB, paths under game/ at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });

// Pre-flight: refuse early, in plain words, on the mistakes a maker can fix
// fastest — a missing page, or screenshots outside the 3-to-4 / 256 KiB rule.
const problems: string[] = [];
if (!existsSync(join(here, 'game', 'index.html'))) {
  problems.push('game/index.html is missing (the page a browser opens, at game/ root)');
}
const shotsHere = join(here, 'screenshots');
const shotNames = existsSync(shotsHere)
  ? readdirSync(shotsHere).filter((name) => !name.startsWith('.')).sort()
  : [];
if (shotNames.length < 3 || shotNames.length > 4) {
  problems.push(`screenshots/ holds ${shotNames.length} images (the gate takes 3 to 4)`);
}
for (const name of shotNames) {
  const bytes = statSync(join(shotsHere, name)).size;
  if (bytes > 262144) problems.push(`screenshots/${name} is ${bytes} bytes (max 262144)`);
}
if (problems.length > 0) {
  for (const problem of problems) console.error(`main.ts: ${problem}`);
  process.exit(1);
}

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // The grader keeps a run's output, so say everything checkable here: the
  // library's refusal, plus the screenshot facts a maker can fix fastest.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  const shotsDir = join(out, 'screenshots');
  if (existsSync(shotsDir)) {
    for (const name of readdirSync(shotsDir).sort()) {
      console.error(`  screenshots/${name}: ${statSync(join(shotsDir, name)).size} bytes`);
    }
  }
  process.exitCode = 1;
}
