// Updates only the ArchiveTeam numbers: assets/archiveteam.json, the two archive pictures and the live:archive block.
//
// Runs once a day, apart from the daily workflow; the workflow redraws the rest of the profile and keeps these numbers.
//
//   ARCHIVETEAM_WARRIORS=<name one,name two> node tools/archive-update.mjs
//
// GITHUB_TOKEN is optional here: without it the ArchiveTeam project list comes from the public GitHub API.
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { fillBlocks } from './lib.mjs';
import { renderArchive } from './render.mjs';
import { updateArchive } from './archive.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const archive = await updateArchive(root, { token: process.env.GITHUB_TOKEN });
if (!archive) {
  console.log('archiveteam: nothing to draw; keeping the last numbers');
  process.exit(0);
}
fillBlocks(root, { archive: renderArchive(root, archive) });
console.log(`ok: ${archive.total_gb} GB in total`);
