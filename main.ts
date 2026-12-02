// Ember Drift hand-in: copies the static game and its screenshots into the
// output folder, then writes the dossier the scorer rebuilds and compares.
import { copyFileSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const requestedOut = process.env.MAKEFUN_OUTPUT_DIR;
const outputDir = requestedOut ? resolve(process.cwd(), requestedOut) : '/output';

function copyTree(fromDir: string, toDir: string): void {
  mkdirSync(toDir, { recursive: true });
  const names = readdirSync(fromDir).sort();
  for (const name of names) {
    const fromPath = join(fromDir, name);
    const toPath = join(toDir, name);
    if (statSync(fromPath).isDirectory()) {
      copyTree(fromPath, toPath);
    } else {
      copyFileSync(fromPath, toPath);
    }
  }
}

mkdirSync(outputDir, { recursive: true });
copyTree(join(repoRoot, 'game'), join(outputDir, 'game'));
copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
