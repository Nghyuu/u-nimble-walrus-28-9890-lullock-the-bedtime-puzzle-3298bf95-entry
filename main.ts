// Lullock — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ into the output
// directory and writes dossier.json there with the vendored make.fun
// dossier library. It needs MAKEFUN_OUTPUT_DIR set; outside the grader
// that variable stands in for /output:
//
//   MAKEFUN_OUTPUT_DIR=/tmp/lullock-out node main.ts
//
// It never deletes anything, never touches the network, and never
// changes a directory's permissions — only the dossier file itself is
// set to 0644, and even that is best-effort.

import { chmodSync, cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));

const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
if (outputDir === undefined || outputDir === '') {
  throw new Error('main.ts: MAKEFUN_OUTPUT_DIR is not set (outside the grader it stands in for /output)');
}

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

// The scorer's own caps: only text_max_bytes shapes the bytes; the rest
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files in game/ or 48 MiB of game files in
// all, or a path under game/ over 1000 bytes).
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});

const dossierPath = join(outputDir, 'dossier.json');
writeFileSync(dossierPath, dossier);
try {
  chmodSync(dossierPath, 0o644);
} catch {
  // The file is written either way; a platform that forbids chmod still
  // gets a readable dossier.
}
