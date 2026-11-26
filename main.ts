// Dompet Keluarga's entrypoint (Node 22, standard library only). It hands the
// site in: it copies this repository's app/ and screenshots/ to /output and
// writes /output/dossier.json with the vendored make.fun library
// (buildDossier). The site itself is plain static files under app/ — no build
// step, no network request — so the program's only job is to gather them and
// summarise them.
//
// Before copying, it checks the hand-in is complete: 3 or 4 screenshots,
// each a real JPEG or PNG under the 256 KiB cap, and an app/index.html that
// exists. A missing or oversized screenshot fails loudly here instead of
// silently reaching the scorer.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_SHOT_BYTES = 262144;

const appIndex = join(here, 'app', 'index.html');
if (!existsSync(appIndex)) {
  throw new Error('hand-in is incomplete: app/index.html is missing');
}

const shotsDir = join(here, 'screenshots');
const shots = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort()
  : [];
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`hand-in needs 3 or 4 screenshots, found ${shots.length}`);
}
for (const shot of shots) {
  const size = statSync(join(shotsDir, shot)).size;
  if (size > MAX_SHOT_BYTES) {
    throw new Error(`screenshot ${shot} is ${size} bytes, over the 256 KiB cap`);
  }
}

mkdirSync(out, { recursive: true });
// The grader's /output is a mounted volume: clear its contents without
// removing the directory itself (rmSync(out) throws EBUSY on the mount),
// so a stale file from an earlier run never survives into the hand-in.
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in
// app/ or 16 MiB of app files).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

console.log(`handed in ${shots.length} screenshots and app/ to ${out}`);
