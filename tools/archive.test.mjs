// Checks how tools/archive.mjs reads the tracker, with made-up answers; nothing here goes over the network.
// Run: node --test tools/archive.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const NOW = new Date('2027-01-10T06:00:00Z');
const PROJECTS = ['a', 'b', 'c', 'd', 'e', 'f'];

// One run: `answer(name)` gives the status for a project (200 by default). Every project had 1 GB, the tracker says 2.
async function run(answer = () => 200, { scannedAt = '2027-01-02', list = 200 } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'archive-'));
  for (const dir of ['assets', 'data']) mkdirSync(join(root, dir));
  writeFileSync(join(root, 'assets/archiveteam.json'), JSON.stringify({ projects: PROJECTS.map(name => ({ name, gb: 2, warriors: [1, 1] })) }));
  writeFileSync(join(root, 'data/archiveteam-projects.json'), JSON.stringify({ full_scan_at: scannedAt, known: [...PROJECTS, 'old one'] }));
  const asked = [], hosts = new Set(), pauses = [];
  let busy = 0, most = 0;
  const real = { fetch: globalThis.fetch, setTimeout: globalThis.setTimeout, log: console.log };
  globalThis.setTimeout = (f, ms) => { pauses.push(ms); return real.setTimeout(f, 0); };
  console.log = () => {};
  globalThis.fetch = async url => {
    const u = new URL(url);
    if (u.host === 'api.github.com') return Response.json([]);
    if (u.host === 'warriorhq.archiveteam.org') return Response.json({ projects: [] }, { status: list });
    asked.push(decodeURIComponent(u.pathname.split('/')[1]));
    hosts.add(u.host);
    most = Math.max(most, ++busy);
    await new Promise(r => real.setTimeout(r, 1));
    busy--;
    const status = answer(asked.at(-1), asked.length);
    if (status === 'timeout') throw new DOMException('too slow', 'TimeoutError');
    return Response.json({ downloader_bytes: { one: 2e9, two: 2e9 } }, { status });
  };
  process.env.ARCHIVETEAM_WARRIORS = 'one,two';
  try {
    const { updateArchive } = await import(`./archive.mjs?${Math.random()}`);
    const data = await updateArchive(root, { now: NOW });
    const state = JSON.parse(readFileSync(join(root, 'data/archiveteam-projects.json'), 'utf8'));
    return { asked, hosts: [...hosts], pauses, most, gb: Object.fromEntries(data.projects.map(p => [p.name, p.gb])), scannedAt: state.full_scan_at };
  } finally {
    Object.assign(globalThis, { fetch: real.fetch, setTimeout: real.setTimeout });
    console.log = real.log;
    rmSync(root, { recursive: true, force: true });
  }
}

test('reads one project at a time, a second apart, from one address', async () => {
  const r = await run();
  assert.deepEqual(r.asked, PROJECTS);
  assert.equal(r.most, 1);
  assert.deepEqual(r.pauses, Array(5).fill(1000));
  assert.deepEqual(r.hosts, ['v1.api.tracker.archiveteam.org']);
  assert.deepEqual(r.gb, Object.fromEntries(PROJECTS.map(p => [p, 4])));
});

test('a 403 or 429 ends the round; the rest keeps its last numbers', async () => {
  for (const status of [403, 429]) {
    const r = await run(name => (name === 'c' ? status : 200));
    assert.deepEqual(r.asked, ['a', 'b', 'c']);
    assert.deepEqual(r.gb, { a: 4, b: 4, c: 2, d: 2, e: 2, f: 2 });
    assert.deepEqual((await run(undefined, { list: status })).asked, []);
  }
});

test('three failures in a row end the round, a single one does not', async () => {
  assert.deepEqual((await run(() => 'timeout')).asked, ['a', 'b', 'c']);
  assert.deepEqual((await run((_, n) => (n % 3 === 0 ? 200 : 502))).asked, PROJECTS);
  assert.deepEqual((await run(() => 404)).asked, PROJECTS); // no tracker is an answer, not a failure
});

test('every known project once a month', async () => {
  assert.equal((await run(undefined, { scannedAt: '2026-12-12' })).asked.length, 6);
  const r = await run(undefined, { scannedAt: '2026-12-10' });
  assert.deepEqual(r.asked, [...PROJECTS, 'old one']);
  assert.equal(r.scannedAt, '2027-01-10');
});
