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
const keywordsCfg = readJson(path.join(root, 'config', 'keywords.json'), {});

const PROV_EXCLUDE_TERMS = (keywordsCfg.provision_exclude || []).map((t) => {
  const trimmed = String(t).trim();
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const isShortAscii = /^[a-z0-9]+$/i.test(trimmed) && trimmed.length <= 4;
  let pattern = isShortAscii ? `(?<![a-z0-9])${escaped}(?![a-z0-9])` : escaped;
  if (/^出(?:号|龟壳|甲骨文|乌龟|一个|个)$/.test(trimmed)) {
    pattern = `(?<![开不没刷抢撬翘敲搞弄])${pattern}`;
  }
  return new RegExp(pattern, 'i');
});

function isCleanCaseDraft(c, postByThread) {
  const summary = String(c.raw_summary || '');
  const isApproved = c.outcome === 'approved' || c.outcome === 'upgraded_payg';
  // Oracle Cloud Always Free never uses student-ID verification; catch cross-platform misattribution (e.g. Gemini/GitHub student verify)
  if (isApproved && /(学生证|学生认证|github|gemini|claude|cursor|openai|aws).{0,24}(通过|过了|审核|认证)/i.test(summary)) {
    return false;
  }
  const tKey = canonicalThreadKey(c.source_url);
  const srcPost = tKey ? postByThread.get(tKey) : null;
  if (srcPost) {
    const title = String(srcPost.title || '');
    const titleMentionsOtherPlatform = /(学生认证|学生证|claude|gemini|chatgpt|openai|github|cursor|aws)/i.test(title);
    const titleMentionsOracle = /(甲骨|龟壳|乌龟|撬龟|翘龟|撬壳|翘壳|oracle|\boci\b|🐢)/i.test(title);
    if (titleMentionsOtherPlatform && !titleMentionsOracle) {
      return false;
    }
  }
  return true;
}

function isCleanProvisionDraft(p, postByThread) {
  const outcome = p.provision_outcome;
  const summary = String(p.raw_summary || '');
  const isOut = outcome === 'out_of_capacity';
  const hasRegion = Boolean(p.region && p.region !== 'unknown');
  const hasShape = p.shape_family === 'arm_a1' || p.shape_family === 'amd_micro' || p.shape_family === 'both';
  const hasSpec = Boolean(p.spec_label && p.spec_label !== 'unknown' && /\d+\s*[cuh+-]\s*\d+/i.test(p.spec_label));

  const hasLaunchOrCapVerb =
    /(抢到|抢机|枪机|没抢到|抢不到|开机|开出|开出来|开不了|开不出|直开|秒开|手开|蹲到|刷到|刷出|无资源|没资源|容量不足|没容量|无容量|没机器|没货|无货|补货|放货|out of.*capacity|no capacity|snagged|launched|provisioned)/i.test(
      summary
    );
  if (/(账号升级|升级成功|预授权|扣款|退回|秒退|注册第二台|成功注册)/i.test(summary) && !hasLaunchOrCapVerb) {
    return false;
  }
  if (/(已有.*询问用途|拿来干啥|干什么用|做什么用|怎么玩|吃灰)/i.test(summary) && !hasLaunchOrCapVerb) {
    return false;
  }
  if (
    !isOut &&
    outcome !== 'script_success' &&
    p.method !== 'script' &&
    !hasRegion &&
    !hasShape &&
    !hasSpec &&
    !hasLaunchOrCapVerb
  ) {
    return false;
  }
  // If this draft came from a source post whose title now matches provision_exclude (e.g. 【NQ+TQ留档】) or usage-Q&A, skip OP-level floor
  const tKey = canonicalThreadKey(p.source_url);
  const srcPost = tKey ? postByThread.get(tKey) : null;
  if (srcPost && !String(p.id || '').includes('#')) {
    const title = String(srcPost.title || '');
    if (PROV_EXCLUDE_TERMS.some((re) => re.test(title))) return false;
    if (/(拿来干啥|干什么用|做什么用|怎么玩)/i.test(title) && !hasLaunchOrCapVerb) return false;
  }
  return true;
}

const GENERIC_EVENT_TOKENS = new Set([
  'oracle', 'cloud', 'oci', 'the', 'and', 'for', 'with', 'from', 'into', 'new', 'service', 'services', 'region', 'regions',
]);

function extractEventTokens(ev) {
  const en = `${ev.title_en || ''} ${ev.summary_en || ''}`.toLowerCase();
  const enTokens = (en.match(/[a-z0-9]{2,}/g) || []).filter((t) => !GENERIC_EVENT_TOKENS.has(t));
  const zh = `${ev.title_zh || ''}`.replace(/[^\u4e00-\u9fa5a-z0-9]/gi, '').toLowerCase();
  const zhBigrams = [];
  for (let i = 0; i < zh.length - 1; i += 1) {
    const bg = zh.slice(i, i + 2);
    if (!/甲骨|官网|官方|发布|宣布|公告/.test(bg)) zhBigrams.push(bg);
  }
  return { en: new Set(enTokens), zh: new Set(zhBigrams) };
}

function isDuplicateEvent(candidate, existingEvents) {
  const candTs = Date.parse(candidate.date || '') || 0;
  const candTok = extractEventTokens(candidate);
  for (const ex of existingEvents) {
    if (ex.type !== candidate.type) continue;
    const exTs = Date.parse(ex.date || '') || 0;
    if (candTs && exTs && Math.abs(candTs - exTs) > 14 * 86400000) continue;
    const exTok = extractEventTokens(ex);
    let sharedEn = 0;
    for (const t of candTok.en) {
      if (exTok.en.has(t)) sharedEn += 1;
    }
    const minEn = Math.min(candTok.en.size, exTok.en.size);
    if (minEn >= 2 && (sharedEn / minEn >= 0.45 || sharedEn >= 3)) return true;

    let sharedZh = 0;
    for (const b of candTok.zh) {
      if (exTok.zh.has(b)) sharedZh += 1;
    }
    const minZh = Math.min(candTok.zh.size, exTok.zh.size);
    if (minZh >= 4 && sharedZh / minZh >= 0.45) return true;
  }
  return false;
}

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
const postByThread = new Map();
for (const p of payload?.posts || []) {
  const tk = canonicalThreadKey(p?.url || p?.external_url || '');
  if (tk && !postByThread.has(tk)) postByThread.set(tk, p);
}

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
  if (!isCleanCaseDraft(clean, postByThread)) continue;
  const { completeness: _c, ingested: _i, ...toStore } = clean;
  const tKey = canonicalThreadKey(toStore.source_url);
  const match = existingById.get(toStore.id) || (tKey ? existingByThread.get(tKey) : null);

  if (match) {
    const { merged, changed } = mergeCaseBackfill(match.rec, toStore);
    if (changed) {
      const { completeness: _mc, ingested: _mi, ...cleanMerged } = merged;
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
const existingProvThreadAuthors = new Set();
for (const arr of provShards.values()) {
  for (const p of arr) {
    existingProvIds.add(p.id);
    const tk = p.source_url ? canonicalThreadKey(p.source_url) : '';
    if (!String(p.id).includes('#') && tk) {
      existingProvThreads.add(tk);
    }
    if (tk && p.author_key) {
      existingProvThreadAuthors.add(`${tk}|${String(p.author_key).toLowerCase()}`);
    }
  }
}

// 2. Comment follow-up samples (strict 24h User-Day deduplication)
for (const rawComment of drafts.comments || []) {
  const [clean] = validateAndNormalizeCases([{ ...rawComment, sample_tier: 'comment' }], taxonomy, { warnNewTerms: false });
  if (!clean) continue;
  if (!isCleanCaseDraft(clean, postByThread)) continue;
  const { completeness: _c, ingested: _i, ...toStore } = clean;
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
  if (!isCleanProvisionDraft(clean, postByThread)) continue;
  if (existingProvIds.has(clean.id)) continue;
  const isSplit = String(clean.id).includes('#');
  const tKey = canonicalThreadKey(clean.source_url);
  if (!isSplit && tKey && existingProvThreads.has(tKey)) continue;
  const taKey = tKey && clean.author_key ? `${tKey}|${String(clean.author_key).toLowerCase()}` : null;
  if (taKey && existingProvThreadAuthors.has(taKey)) continue;

  const shardFile = monthShardName(clean.posted_at);
  if (!provShards.has(shardFile)) provShards.set(shardFile, []);
  provShards.get(shardFile).push(clean);
  existingProvIds.add(clean.id);
  if (!isSplit && tKey) existingProvThreads.add(tKey);
  if (taKey) existingProvThreadAuthors.add(taKey);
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
  if (isDuplicateEvent(ev, events)) continue;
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
