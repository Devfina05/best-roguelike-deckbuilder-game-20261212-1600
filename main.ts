// Orbital Post — make.fun entry program (Node 22, standard library only).
// The game itself is the static site under game/ (open game/index.html in a desktop
// browser; it plays offline with keyboard and mouse). This program hands the entry
// in: it copies game/ and screenshots/ beside this file into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes dossier.json
// with the vendored make.fun library, exactly as the kit specifies.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Self-check before handing in: the entry must be complete on disk, so a broken
// checkout fails here with a plain message instead of inside the grader.
function selfCheck(): string[] {
  const problems: string[] = [];
  if (!existsSync(join(here, 'game', 'index.html'))) problems.push('game/index.html is missing');
  const shots = existsSync(join(here, 'screenshots'))
    ? readdirSync(join(here, 'screenshots')).filter((n) => /\.(jpe?g|png)$/i.test(n))
    : [];
  if (shots.length < 3 || shots.length > 4) problems.push(`screenshots/ holds ${shots.length} images, want 3 or 4`);
  for (const name of shots) {
    const bytes = statSync(join(here, 'screenshots', name)).size;
    if (bytes > 262144) problems.push(`screenshots/${name} is ${bytes} bytes, over the 256 KiB cap`);
  }
  return problems;
}

function handIn(): void {
  const problems = selfCheck();
  if (problems.length) {
    for (const p of problems) console.error('Orbital Post self-check:', p);
    process.exitCode = 1;
    return;
  }
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
    console.log('Orbital Post: game/, screenshots/ and dossier.json written to', out);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error('Orbital Post: dossier refused —', err.message);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

handIn();
