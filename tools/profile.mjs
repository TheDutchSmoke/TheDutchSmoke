// Updates the live parts of the profile: fetches public GitHub data, redraws assets/ and fills the <!-- live:... -->
// blocks in README.md. Runs via .github/workflows/live.yml. The ArchiveTeam numbers come from tools/archive-update.mjs;
// without ARCHIVETEAM_WARRIORS this only redraws the last ones.
// Locally: GITHUB_TOKEN=<token> node tools/profile.mjs
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { fetchData, summarize, fillBlocks } from './lib.mjs';
import { render } from './render.mjs';
import { updateArchive } from './archive.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.error('GITHUB_TOKEN is missing');
  process.exit(1);
}
// The archive numbers never stop the rest: on any trouble the last good numbers stay.
const archive = await updateArchive(root, { token }).catch(e => {
  console.log(`archiveteam: skipped (${e.message}); keeping the last numbers`);
  return null;
});
const s = summarize(await fetchData(token));
fillBlocks(root, render(root, s, archive));
console.log(`ok: ${s.year} contributions in the last year, ${s.active30} active days in the last 30, ` +
  `${s.merged} merged and ${s.open} open pull requests in other projects`);
