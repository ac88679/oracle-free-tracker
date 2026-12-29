import fs from 'node:fs';
import path from 'node:path';
import {
  canonicalThreadKey,
  mergeCaseBackfill,
  normUrl,
  readJson,
  validateAndNormalizeCases,
  validateAndNormalizeProvisions,
  validateEvents,
} from './sync-data.mjs';

const root = process.cwd();
const dataDir = path.join(root, 'data');
const casesDir = path.join(dataDir, 'cases');
const provsDir = path.join(dataDir, 'provisions');
const eventsPath = path.join(dataDir, 'events.json');
const taxonomy = readJson(path.join(root, 'config', 'taxonomy.json'));

function monthShardName(postedAt) {
  const m = String(postedAt || '').match(/^(\d{4}-\d{2})/);
  if (m) {
    return m[1].startsWith('2025-') ? '2025.json' : `${m[1]}.json`;
  }
  const nowIso = new Date().toISOString().slice(0, 7);
  return `${nowIso}.json`;
}

function loadShardMap(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
  const map = new Map();
  for (const f of fs.readdirSync(dirPath).filter((x) => x.endsWith('.json')).sort()) {
    map.set(f, readJson(path.join(dirPath, f), []));
  }
  return map;
}

async function fetchDraftPayload() {
  const fileIdx = process.argv.indexOf('--file');
  if (fileIdx !== -1 && process.argv[fileIdx + 1]) {
    return JSON.parse(fs.readFileSync(path.resolve(process.argv[fileIdx + 1]), 'utf8'));
  }
  const url = process.env.INBOX_API_URL || 'https://oci.ac88679.gv.uy/api/inbox?drafts=1';
  const resp = await fetch(url, {
    headers: { 'user-agent': 'NoABC-GitHubActions-Ingest/2.3' },
    signal: AbortSignal.timeout(25000),
  });
  if (!resp.ok) {
    throw new Error(`Failed to fetch ${url}: HTTP ${resp.status}`);
  }
  return resp.json();
}

const dryRun = process.argv.includes('--dry-run');
const payload = await fetchDraftPayload();
const drafts = payload?.drafts || payload || {};

const caseShards = loadShardMap(casesDir);
const provShards = loadShardMap(provsDir);
const dirtyCaseShards = new Set();
const dirtyProvShards = new Set();

// Index existing cases by id, primary thread key, and author_key windows
const existingById = new Map();
const existingByThread = new Map();
const authorWindows = [];

for (const [file, arr] of caseShards.entries()) {
  for (let i = 0; i < arr.length; i += 1) {
    const rec = arr[i];
    existingById.set(rec.id, { file, idx: i, rec });
    const isSplit = String(rec.id).includes('#') || rec.sample_tier === 'comment';
    if (!isSplit && rec.source_url) {
      existingByThread.set(canonicalThreadKey(rec.source_url), { file, idx: i, rec });
    }
    if (rec.author_key) {
      authorWindows.push({
        author_key: String(rec.author_key).toLowerCase(),
        ts: Date.parse(rec.posted_at) || 0,
        tier: rec.sample_tier || 'post',
      });
    }
  }
}

let addedCases = 0;
let backfilledCases = 0;
let addedComments = 0;
let addedProvisions = 0;
let addedEvents = 0;

// 1. Main post cases (insert or backfill existing incomplete thread)
for (const rawCase of drafts.cases || []) {
  const [clean] = validateAndNormalizeCases([rawCase], taxonomy, { warnNewTerms: false });
  if (!clean) continue;
  const { completeness: _c, ...toStore } = clean;
  const tKey = canonicalThreadKey(toStore.source_url);
  const match = existingById.get(toStore.id) || (tKey ? existingByThread.get(tKey) : null);

  if (match) {
    const { merged, changed } = mergeCaseBackfill(match.rec, toStore);
    if (changed) {
      const { completeness: _mc, ...cleanMerged } = merged;
      caseShards.get(match.file)[match.idx] = cleanMerged;
      match.rec = cleanMerged;
      dirtyCaseShards.add(match.file);
      backfilledCases += 1;
    }
    continue;
  }

  const shardFile = monthShardName(toStore.posted_at);
  if (!caseShards.has(shardFile)) caseShards.set(shardFile, []);
  const arr = caseShards.get(shardFile);
  arr.push(toStore);
  const ref = { file: shardFile, idx: arr.length - 1, rec: toStore };
  existingById.set(toStore.id, ref);
  if (tKey) existingByThread.set(tKey, ref);
  if (toStore.author_key) {
    authorWindows.push({ author_key: toStore.author_key, ts: Date.parse(toStore.posted_at) || 0, tier: 'post' });
  }
  dirtyCaseShards.add(shardFile);
  addedCases += 1;
}

// Build provision dedup index early so a single reply floor classified as vm_launch is never double-ingested as a signup comment
const existingProvIds = new Set();
const existingProvThreads = new Set();
for (const arr of provShards.values()) {
  for (const p of arr) {
    existingProvIds.add(p.id);
    if (!String(p.id).includes('#') && p.source_url) {
      existingProvThreads.add(canonicalThreadKey(p.source_url));
    }
  }
}

// 2. Comment follow-up samples (strict 24h User-Day deduplication)
for (const rawComment of drafts.comments || []) {
  const [clean] = validateAndNormalizeCases([{ ...rawComment, sample_tier: 'comment' }], taxonomy, { warnNewTerms: false });
  if (!clean) continue;
  const { completeness: _c, ...toStore } = clean;
  if (existingById.has(toStore.id)) continue;
  if (existingProvIds.has(`prov-${toStore.id}`)) continue;

  const ts = Date.parse(toStore.posted_at) || 0;
  if (toStore.author_key) {
    const dup = authorWindows.some((w) => w.author_key === toStore.author_key && Math.abs(w.ts - ts) <= 86400000);
    if (dup) continue;
    authorWindows.push({ author_key: toStore.author_key, ts, tier: 'comment' });
  }

  const shardFile = monthShardName(toStore.posted_at);
  if (!caseShards.has(shardFile)) caseShards.set(shardFile, []);
  const arr = caseShards.get(shardFile);
  arr.push(toStore);
  existingById.set(toStore.id, { file: shardFile, idx: arr.length - 1, rec: toStore });
  dirtyCaseShards.add(shardFile);
  addedComments += 1;
}

// 3. Provisioning / VM launch records
for (const rawProv of drafts.provisions || []) {
  const [clean] = validateAndNormalizeProvisions([rawProv]);
  if (!clean) continue;
  if (existingProvIds.has(clean.id)) continue;
  const isSplit = String(clean.id).includes('#');
  const tKey = canonicalThreadKey(clean.source_url);
  if (!isSplit && tKey && existingProvThreads.has(tKey)) continue;

  const shardFile = monthShardName(clean.posted_at);
  if (!provShards.has(shardFile)) provShards.set(shardFile, []);
  provShards.get(shardFile).push(clean);
  existingProvIds.add(clean.id);
  if (!isSplit && tKey) existingProvThreads.add(tKey);
  dirtyProvShards.add(shardFile);
  addedProvisions += 1;
}

// 4. Official Oracle events
const events = readJson(eventsPath, []);
const existingEventIds = new Set(events.map((e) => e.id));
const existingEventUrls = new Set(events.map((e) => normUrl(e.source_url)).filter(Boolean));
let eventsDirty = false;

for (const ev of drafts.events || []) {
  if (!ev?.id || !ev?.source_url) continue;
  if (existingEventIds.has(ev.id) || existingEventUrls.has(normUrl(ev.source_url))) continue;
  events.push({
    id: ev.id,
    date: ev.date,
    type: ev.type,
    title_zh: ev.title_zh,
    title_en: ev.title_en,
    summary_zh: ev.summary_zh || '',
    summary_en: ev.summary_en || '',
    source_url: ev.source_url,
  });
  existingEventIds.add(ev.id);
  existingEventUrls.add(normUrl(ev.source_url));
  eventsDirty = true;
  addedEvents += 1;
}

// Validate everything in memory BEFORE touching disk
const allCasesFlat = [];
for (const [f, arr] of caseShards.entries()) {
  for (const item of arr) allCasesFlat.push({ item, sourceFile: `data/cases/${f}` });
}
validateAndNormalizeCases(allCasesFlat, taxonomy, { warnNewTerms: false });

const allProvsFlat = [];
for (const [f, arr] of provShards.entries()) {
  for (const item of arr) allProvsFlat.push({ item, sourceFile: `data/provisions/${f}` });
}
validateAndNormalizeProvisions(allProvsFlat);

if (eventsDirty) {
  events.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  validateEvents(events);
}

if (!dryRun) {
  for (const f of dirtyCaseShards) {
    const sorted = [...caseShards.get(f)].sort((a, b) => (Date.parse(b.posted_at) || 0) - (Date.parse(a.posted_at) || 0));
    fs.writeFileSync(path.join(casesDir, f), `${JSON.stringify(sorted, null, 2)}\n`);
  }
  for (const f of dirtyProvShards) {
    const sorted = [...provShards.get(f)].sort((a, b) => (Date.parse(b.posted_at) || 0) - (Date.parse(a.posted_at) || 0));
    fs.writeFileSync(path.join(provsDir, f), `${JSON.stringify(sorted, null, 2)}\n`);
  }
  if (eventsDirty) {
    fs.writeFileSync(eventsPath, `${JSON.stringify(events, null, 2)}\n`);
  }
}

console.log(
  JSON.stringify({
    ok: true,
    dry_run: dryRun,
    added_cases: addedCases,
    backfilled_cases: backfilledCases,
    added_comments: addedComments,
    added_provisions: addedProvisions,
    added_events: addedEvents,
    changed: dirtyCaseShards.size > 0 || dirtyProvShards.size > 0 || eventsDirty,
  })
);
