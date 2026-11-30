// How much my two ArchiveTeam warriors have archived, from the public ArchiveTeam tracker only.
//
// ArchiveTeam has no total across projects, so this adds up `downloader_bytes` per project. Projects come from the
// ArchiveTeam GitHub organisation (every `<project>-grab` repo, also the ones that ended long ago) and from the
// warrior's project list, which is where new projects show up first.
//
// - Every run: the projects where my warriors already have bytes, the warrior's current project list, and projects
//   that are new since the last full scan.
// - Once a week (or with ARCHIVETEAM_FULL=1): every known project, gently, a few at a time.
//
// Numbers never go down because of an error: a project that cannot be read (tracker down, tracker gone, missing field)
// keeps its last good number, and every number is the highest one seen so far.
//
// The downloader names come from the repository secret ARCHIVETEAM_WARRIORS ("name one,name two"), so they stay out
// of this public file and the workflow logs. On the profile the warriors are just "warrior one" and "warrior two".
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { write } from './lib.mjs';

export const PUBLIC_FILE = 'assets/archiveteam.json';
const STATE_FILE = 'data/archiveteam-projects.json';
const WARRIOR_NAMES = ['warrior one', 'warrior two'];
const UA = 'TheDutchSmoke-profile/1.0 (+https://github.com/TheDutchSmoke/TheDutchSmoke)';
const FULL_SCAN_DAYS = 7;
const GB = 1e9;

const round1 = n => Math.round(n * 10) / 10;
const sum = list => round1(list.reduce((a, b) => a + b, 0));
const sleep = ms => new Promise(r => setTimeout(r, ms));

function readJson(root, rel, fallback) {
  const f = join(root, rel);
  if (!existsSync(f)) return fallback;
  try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return fallback; }
}

async function getJson(url, headers = {}) {
  const res = await fetch(url, { headers: { 'User-Agent': UA, ...headers }, signal: AbortSignal.timeout(30_000) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json();
}

// Every project ArchiveTeam ever wrote a grab script for: the repo name without "-grab".
async function orgProjects(token) {
  const names = [];
  for (let page = 1; page <= 30; page++) {
    const repos = await getJson(`https://api.github.com/orgs/ArchiveTeam/repos?per_page=100&page=${page}`, {
      Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}),
    });
    if (!Array.isArray(repos)) throw new Error('unexpected answer');
    for (const r of repos) if (/-grab$/i.test(r.name)) names.push(r.name.replace(/-grab$/i, '').toLowerCase());
    if (repos.length < 100) return names;
  }
  return names;
}

// The projects the warrior offers right now, current and paused.
async function warriorProjects() {
  const j = await getJson('https://warriorhq.archiveteam.org/projects.json');
  return [...(j?.projects ?? []), ...(j?.XXXprojects ?? [])].map(p => String(p.name).toLowerCase()).filter(Boolean);
}

// The tracker's stats, and a mirror of the same stats.json that ArchiveTeam people use too (same numbers to the byte).
// Once one refuses, the rest of the run asks the other first. Note: on 30-11-2026 both answered GitHub's hosted
// runners with HTTP 403 (any User-Agent), while they answer normally elsewhere; the numbers then keep their last value.
const SOURCES = ['https://v1.api.tracker.archiveteam.org', 'https://legacy-api.arpa.li'];
let order = [...SOURCES];
const used = new Map();

async function stats(name) {
  let last;
  for (const base of [...order]) {
    try {
      const j = await getJson(`${base}/${encodeURIComponent(name)}/stats.json`);
      used.set(new URL(base).host, (used.get(new URL(base).host) ?? 0) + 1);
      return j;
    } catch (e) {
      last = e;
      if (e.message === '403' && order[0] === base) order = [...order.slice(1), base];
    }
  }
  throw last;
}

// GB per warrior in one project, or null when the tracker can't be read (or no longer exists).
const failures = new Map();
const failed = why => { failures.set(why, (failures.get(why) ?? 0) + 1); return null; };
async function projectBytes(name, downloaders) {
  try {
    const j = await stats(name);
    if (!j) return failed('no tracker (404)');
    if (typeof j.downloader_bytes !== 'object' || j.downloader_bytes === null) return failed('no downloader_bytes');
    return downloaders.map(d => round1((Number(j.downloader_bytes[d]) || 0) / GB));
  } catch (e) {
    return failed(e.name === 'TimeoutError' ? 'timeout' : e.name === 'SyntaxError' ? 'not JSON' : `${e.message}${e.cause?.code ? ` ${e.cause.code}` : ''}`);
  }
}

// Read a list of projects a few at a time, with a short pause, so a full scan stays polite.
async function readProjects(names, downloaders, parallel = 4, pause = 150) {
  const out = new Map();
  for (let i = 0; i < names.length; i += parallel) {
    const batch = names.slice(i, i + parallel);
    const got = await Promise.all(batch.map(n => projectBytes(n, downloaders)));
    batch.forEach((n, k) => out.set(n, got[k]));
    if (i + parallel < names.length) await sleep(pause);
  }
  return out;
}

// Updates assets/archiveteam.json (public, for the profile and later the website) and the list of known projects.
// Returns the public data; when nothing could be checked it returns the last good file unchanged.
export async function updateArchive(root, { token, now = new Date() } = {}) {
  const old = readJson(root, PUBLIC_FILE, null);
  const downloaders = (process.env.ARCHIVETEAM_WARRIORS ?? '').split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
  if (downloaders.length !== WARRIOR_NAMES.length) {
    console.log('archiveteam: ARCHIVETEAM_WARRIORS is not set (or not two names); keeping the last numbers');
    return old;
  }

  const state = readJson(root, STATE_FILE, { full_scan_at: null, known: [] });
  const known = new Set(state.known);
  const prev = new Map((old?.projects ?? []).map(p => [p.name, p.warriors]));

  const [org, current] = await Promise.all([
    orgProjects(token).catch(e => { console.log(`archiveteam: project list from GitHub failed (${e.message})`); return []; }),
    warriorProjects().catch(e => { console.log(`archiveteam: warrior project list failed (${e.message})`); return []; }),
  ]);
  const fresh = [...new Set([...org, ...current])].filter(n => !known.has(n));

  const age = state.full_scan_at ? (now - Date.parse(state.full_scan_at)) / 864e5 : Infinity;
  const full = process.env.ARCHIVETEAM_FULL === '1' || age >= FULL_SCAN_DAYS;
  const toRead = full
    ? [...new Set([...known, ...org, ...current])]
    : [...new Set([...prev.keys(), ...current, ...fresh])];

  const got = await readProjects(toRead.sort(), downloaders);
  const ok = [...got.values()].filter(Boolean).length;

  // highest number seen per project and warrior; unreadable projects keep their last good numbers
  const merged = new Map(prev);
  for (const [name, gb] of got) {
    if (!gb) continue;
    const before = prev.get(name) ?? gb.map(() => 0);
    const best = gb.map((v, i) => Math.max(v, before[i] ?? 0));
    if (best.some(v => v > 0)) merged.set(name, best);
  }
  const projects = [...merged].map(([name, warriors]) => ({ name, gb: sum(warriors), warriors }))
    .sort((a, b) => b.gb - a.gb || a.name.localeCompare(b.name));
  const perWarrior = WARRIOR_NAMES.map((_, i) => sum(projects.map(p => p.warriors[i] ?? 0)));

  const data = {
    total_gb: sum(perWarrior),
    warriors: WARRIOR_NAMES.map((name, i) => ({ name, gb: perWarrior[i] })),
    projects,
    unit: 'GB (10^9 bytes), as counted by the ArchiveTeam tracker',
    source: 'https://tracker.archiveteam.org/',
    note: 'Added up over every ArchiveTeam project whose tracker still exists; each number only ever goes up.',
    updated_at: old?.updated_at ?? now.toISOString(),
  };
  // only touch the timestamp (and so the commit) when a number changed
  const same = old && JSON.stringify({ ...old, updated_at: 0 }) === JSON.stringify({ ...data, updated_at: 0 });
  if (!same) data.updated_at = now.toISOString().replace(/\.\d+Z$/, 'Z');
  write(root, PUBLIC_FILE, JSON.stringify(same ? old : data, null, 2));

  if (full || fresh.length) {
    write(root, STATE_FILE, JSON.stringify({
      // when every known project was last read
      full_scan_at: full && ok ? now.toISOString().slice(0, 10) : state.full_scan_at,
      // every ArchiveTeam project name this has seen (GitHub "-grab" repos and the warrior list)
      known: [...new Set([...known, ...org, ...current])].sort(),
    }, null, 2));
  }

  console.log(`archiveteam: ${full ? 'full scan, ' : ''}read ${ok} of ${toRead.length} trackers; ` +
    `${projects.length} projects with work, ${Math.round(data.total_gb).toLocaleString('en-US')} GB in total` +
    ` (via ${[...used].map(([host, n]) => `${host} ${n}x`).join(', ') || 'nothing'}` +
    (failures.size ? `; not read: ${[...failures].map(([why, n]) => `${n}x ${why}`).join(', ')}` : '') + ')');
  return same ? old : data;
}
