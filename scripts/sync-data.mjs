import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const dataDir = path.join(root, 'data');
const configDir = path.join(root, 'config');
const dstDir = path.join(root, 'public', 'data');

export function readJson(filePath, fallback = null) {
  if (!fs.existsSync(filePath)) {
    if (fallback !== null) return fallback;
    throw new Error(`Missing required file: ${path.relative(root, filePath)}`);
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

export function normUrl(u) {
  return String(u || '').trim().toLowerCase().replace(/\/+$/, '');
}

export function canonicalThreadKey(raw) {
  const s = String(raw || '');
  let m = s.match(/linux\.do\/t\/(?:[^/]+\/)?(\d+)/i);
  if (m) return `linuxdo:${m[1]}`;
  m = s.match(/nodeseek\.com\/post-(\d+)/i);
  if (m) return `nodeseek:${m[1]}`;
  m = s.match(/nodeloc\.com\/(?:[a-z-]+\/)?[td]\/(\d+)/i);
  if (m) return `nodeloc:${m[1]}`;
  m = s.match(/v2ex\.com\/t\/(\d+)/i);
  if (m) return `v2ex:${m[1]}`;
  m = s.match(/reddit\.com\/r\/[^/]+\/comments\/([a-z0-9]+)/i);
  if (m) return `reddit:${m[1].toLowerCase()}`;
  m = s.match(/lowendtalk\.com\/discussion\/(\d+)/i);
  if (m) return `let:${m[1]}`;
  m = s.match(/lowendspirit\.com\/discussion\/(\d+)/i);
  if (m) return `les:${m[1]}`;
  m = s.match(/community\.oracle\.com\/[^/]+\/discussion\/(\d+)/i);
  if (m) return `oracle_cc:${m[1]}`;
  return normUrl(s);
}

const REGION_RULES = [
  [/ap-tokyo|tokyo|东京/i, 'Tokyo'],
  [/ap-osaka|osaka|大阪|大版|大坂/i, 'Osaka'],
  [/ap-seoul|seoul|首尔/i, 'Seoul'],
  [/ap-chuncheon|chuncheon|春川/i, 'Chuncheon'],
  [/ap-singapore-2|singapore[\s-]*west|新加坡西/i, 'Singapore West'],
  [/ap-singapore|singapore|新加坡/i, 'Singapore'],
  [/us-sanjose|us-sj|san[\s-]*jose|sanjose|圣何塞|圣何赛/i, 'San Jose'],
  [/us-phoenix|phoenix|凤凰城/i, 'Phoenix'],
  [/us-ashburn|ashburn|阿什本/i, 'Ashburn'],
  [/us-chicago|chicago|芝加哥/i, 'Chicago'],
  [/eu-frankfurt|frankfurt|法兰克福/i, 'Frankfurt'],
  [/eu-amsterdam|amsterdam|阿姆斯特丹/i, 'Amsterdam'],
  [/eu-paris|paris|巴黎/i, 'Paris'],
  [/eu-marseille|marseille|马赛/i, 'Marseille'],
  [/uk-london|uk-south|london|伦敦/i, 'London'],
  [/ap-mumbai|mumbai|孟买/i, 'Mumbai'],
  [/ap-hyderabad|hyderabad|海得拉巴/i, 'Hyderabad'],
  [/ap-sydney|sydney|悉尼/i, 'Sydney'],
  [/ap-melbourne|melbourne|墨尔本/i, 'Melbourne'],
  [/sa-saopaulo|s[aã]o[\s-]*paulo|圣保罗/i, 'Sao Paulo'],
  [/sa-vinhedo|vinhedo/i, 'Vinhedo'],
  [/ca-toronto|toronto|多伦多/i, 'Toronto'],
  [/ca-montreal|montreal|蒙特利尔/i, 'Montreal'],
  [/eu-stockholm|stockholm|斯德哥尔摩/i, 'Stockholm'],
  [/eu-zurich|zurich|苏黎世/i, 'Zurich'],
  [/eu-madrid|madrid|马德里/i, 'Madrid'],
  [/eu-milan|milan|米兰/i, 'Milan'],
  [/uk-cardiff|cardiff|newport|卡迪夫/i, 'Cardiff'],
  [/me-jeddah|jeddah|吉达/i, 'Jeddah'],
  [/me-dubai|dubai|迪拜/i, 'Dubai'],
  [/il-jerusalem|jerusalem|耶路撒冷/i, 'Jerusalem'],
  [/sa-santiago|santiago|圣地亚哥/i, 'Santiago'],
  [/sa-bogota|bogota|波哥大/i, 'Bogota'],
  [/af-johannesburg|johannesburg|约翰内斯堡/i, 'Johannesburg'],
  [/ap-batam|batam|巴淡/i, 'Batam'],
  [/ap-kul|kuala[\s-]*lumpur|吉隆坡/i, 'Kuala Lumpur'],
];

export function normalizeRegion(raw) {
  if (!raw || typeof raw !== 'string') return 'unknown';
  const s = raw.trim();
  if (!s || /^(unknown|未提|未知|none|null|-)$/i.test(s)) return 'unknown';
  for (const [re, canonical] of REGION_RULES) {
    if (re.test(s)) return canonical;
  }
  return s;
}

function loadShardedDir(shardDir, label) {
  if (!fs.existsSync(shardDir) || !fs.statSync(shardDir).isDirectory()) {
    return null;
  }
  const files = fs
    .readdirSync(shardDir)
    .filter((f) => f.endsWith('.json'))
    .sort();
  const records = [];
  for (const f of files) {
    const fullPath = path.join(shardDir, f);
    const arr = readJson(fullPath);
    if (!Array.isArray(arr)) {
      throw new Error(`data/${label}/${f} must be a JSON array.`);
    }
    const inFileIds = new Set();
    for (const [idx, item] of arr.entries()) {
      if (!item || typeof item !== 'object') {
        throw new Error(`data/${label}/${f}[${idx}] must be an object.`);
      }
      if (inFileIds.has(item.id)) {
        throw new Error(`Duplicate id inside data/${label}/${f}: ${item.id}`);
      }
      inFileIds.add(item.id);
      records.push({ item, sourceFile: `data/${label}/${f}` });
    }
  }
  return { records, shardCount: files.length };
}

export function loadRawCases(baseDataDir = dataDir) {
  const sharded = loadShardedDir(path.join(baseDataDir, 'cases'), 'cases');
  if (sharded) return sharded;

  const legacyPath = path.join(baseDataDir, 'cases.json');
  const legacy = readJson(legacyPath, []);
  if (!Array.isArray(legacy)) {
    throw new Error('data/cases.json must be a JSON array.');
  }
  return {
    records: legacy.map((item) => ({ item, sourceFile: 'data/cases.json' })),
    shardCount: 1,
  };
}

export function loadRawProvisions(baseDataDir = dataDir) {
  const sharded = loadShardedDir(path.join(baseDataDir, 'provisions'), 'provisions');
  if (sharded) return sharded;
  return { records: [], shardCount: 0 };
}

function buildAliasMap(section) {
  const map = new Map();
  const labels = section?.labels || {};
  for (const key of Object.keys(labels)) {
    map.set(key.toLowerCase(), key);
  }
  const aliases = section?.aliases || {};
  for (const [canonical, list] of Object.entries(aliases)) {
    for (const raw of list) {
      map.set(String(raw).trim().toLowerCase(), canonical);
    }
  }
  return map;
}

function normalizeByTaxonomy(rawValue, aliasMap, fieldName, newTerms) {
  if (rawValue === undefined || rawValue === null) return 'unknown';
  const cleaned = String(rawValue).trim();
  if (!cleaned || cleaned === '未提' || cleaned.toLowerCase() === 'unknown' || cleaned.toLowerCase() === 'none') {
    return 'unknown';
  }
  const lower = cleaned.toLowerCase();
  if (aliasMap.has(lower)) return aliasMap.get(lower);
  for (const [alias, canonical] of aliasMap.entries()) {
    if (alias.length >= 2 && lower.includes(alias)) {
      return canonical;
    }
  }
  newTerms.add(`${fieldName}:${cleaned}`);
  return 'other';
}

export function computeCompleteness(c) {
  let score = 0;
  if (c.home_region && c.home_region !== 'unknown') score += 1;
  if (c.proxy_used !== null && c.proxy_used !== undefined) score += 1;
  if (c.ip_type && c.ip_type !== 'unknown') score += 1;
  if (c.card_type && c.card_type !== 'unknown') score += 1;
  if (c.geo_match && c.geo_match !== 'unknown') score += 1;
  if (c.card_issuer && c.card_issuer !== 'unknown') score += 1;
  if (c.preauth_status && c.preauth_status !== 'unknown') score += 1;
  if (c.attempt_bucket && c.attempt_bucket !== 'unknown') score += 1;
  if (c.cooldown_mentioned && c.cooldown_mentioned !== 'unknown') score += 1;
  return score;
}

function isEmptyVal(v) {
  return v === undefined || v === null || v === '' || v === 'unknown' || v === '未提';
}

/**
 * Merge newly backfilled fields (from OP follow-up replies or VLM screenshots) into an existing case
 * without overwriting already-known values. Returns { merged, changed }.
 */
export function mergeCaseBackfill(existing, patch) {
  const merged = { ...existing };
  let changed = false;

  const fillableFields = [
    'home_region',
    'proxy_used',
    'proxy_region',
    'ip_type',
    'card_type',
    'card_brand',
    'card_region',
    'preauth_note',
    'info_fill_notes',
    'error_code',
    'arm_a1_note',
    'key_tips',
    'geo_match',
    'card_issuer',
    'card_product',
    'email_type',
    'preauth_status',
    'failure_stage',
    'attempt_bucket',
    'cooldown_mentioned',
    'is_realtime_post',
    'author_key',
  ];

  for (const k of fillableFields) {
    if (isEmptyVal(merged[k]) && !isEmptyVal(patch[k])) {
      merged[k] = patch[k];
      changed = true;
    }
  }
  if (merged.outcome === 'approved' && patch.outcome === 'upgraded_payg') {
    merged.outcome = 'upgraded_payg';
    changed = true;
  }

  const prevSources = Array.isArray(merged.enrichment_sources) ? merged.enrichment_sources : [];
  const nextSources = Array.isArray(patch.enrichment_sources) ? patch.enrichment_sources : [];
  const unionSources = [...new Set([...prevSources, ...nextSources])];
  if (unionSources.length !== prevSources.length) {
    merged.enrichment_sources = unionSources;
    changed = true;
  }

  merged.completeness = computeCompleteness(merged);
  return { merged, changed };
}

const VALID_OUTCOME = new Set(['approved', 'rejected', 'upgraded_payg', 'unknown']);
const VALID_GEO_MATCH = new Set(['full_match', 'partial', 'mismatch', 'unknown']);
const VALID_PREAUTH = new Set(['passed_refunded', 'charged_then_abc', 'no_charge_abc', 'bank_declined', 'unknown']);
const VALID_FAILURE_STAGE = new Set(['none', 'email_or_form', 'card_verify', 'final_abc', 'unknown']);
const VALID_ATTEMPT_BUCKET = new Set(['first', '2_to_3', '4_plus', 'multiple_unspecified', 'unknown']);
const VALID_COOLDOWN = new Set(['none_rapid', 'within_24h', '1_to_3d', '4_to_7d', 'over_7d', 'unknown']);
const VALID_EVENT_TYPES = new Set(['earnings_quarter', 'policy_change', 'region_expansion', 'promo_campaign']);
const VALID_PROV_TIER = new Set(['free', 'payg', 'unknown']);
const VALID_PROV_SHAPE = new Set(['arm_a1', 'amd_micro', 'both', 'unknown']);
const VALID_PROV_OUTCOME = new Set(['instant_success', 'script_success', 'out_of_capacity']);
const VALID_PROV_WAIT = new Set(['instant', 'hours', '1_to_3d', '4_to_7d', 'over_7d', 'unknown']);
const VALID_PROV_METHOD = new Set(['manual', 'script', 'unknown']);

const REQUIRED_CASE_FIELDS = [
  'id', 'source_platform', 'source_url', 'posted_at', 'collected_at',
  'outcome', 'home_region', 'proxy_used', 'proxy_region', 'ip_type',
  'card_type', 'card_brand', 'card_region', 'preauth_note',
  'info_fill_notes', 'error_code', 'arm_a1_note', 'key_tips', 'raw_summary',
];

const REQUIRED_PROV_FIELDS = [
  'id', 'source_platform', 'source_url', 'posted_at', 'collected_at',
  'region', 'account_tier', 'shape_family', 'spec_label',
  'provision_outcome', 'wait_bucket', 'method', 'raw_summary',
];

export function validateAndNormalizeCases(casesOrTagged, taxonomy, { warnNewTerms = true } = {}) {
  if (!Array.isArray(casesOrTagged)) {
    throw new Error('Cases input must be an array.');
  }

  const issuerMap = buildAliasMap(taxonomy.card_issuer);
  const emailMap = buildAliasMap(taxonomy.email_type);
  const newTerms = new Set();

  const seenById = new Map();
  const seenPrimaryThread = new Map();
  const normalized = [];

  for (let idx = 0; idx < casesOrTagged.length; idx += 1) {
    const entry = casesOrTagged[idx];
    const item = entry && entry.item && entry.sourceFile ? entry.item : entry;
    const sourceFile = entry && entry.sourceFile ? entry.sourceFile : 'cases';

    for (const k of REQUIRED_CASE_FIELDS) {
      if (!(k in item)) throw new Error(`${sourceFile}[${idx}] missing required field: ${k}`);
    }
    if (!VALID_OUTCOME.has(item.outcome)) {
      throw new Error(`${sourceFile}[${idx}] invalid outcome: ${item.outcome}`);
    }

    const home_region = normalizeRegion(item.home_region);
    const geo_match = VALID_GEO_MATCH.has(item.geo_match) ? item.geo_match : 'unknown';
    const preauth_status = VALID_PREAUTH.has(item.preauth_status) ? item.preauth_status : 'unknown';
    const failure_stage = VALID_FAILURE_STAGE.has(item.failure_stage)
      ? item.failure_stage
      : item.outcome === 'approved' || item.outcome === 'upgraded_payg'
        ? 'none'
        : 'unknown';
    const card_issuer = normalizeByTaxonomy(item.card_issuer, issuerMap, 'card_issuer', newTerms);
    const email_type = normalizeByTaxonomy(item.email_type, emailMap, 'email_type', newTerms);
    const attempt_bucket = VALID_ATTEMPT_BUCKET.has(item.attempt_bucket) ? item.attempt_bucket : 'unknown';
    const cooldown_mentioned = VALID_COOLDOWN.has(item.cooldown_mentioned) ? item.cooldown_mentioned : 'unknown';
    const is_realtime_post = typeof item.is_realtime_post === 'boolean' ? item.is_realtime_post : null;
    const card_product =
      typeof item.card_product === 'string' && item.card_product.trim() && item.card_product !== '未提'
        ? item.card_product.trim()
        : 'unknown';
    const sample_tier = item.sample_tier === 'comment' ? 'comment' : 'post';
    const author_key =
      typeof item.author_key === 'string' && item.author_key.trim() ? item.author_key.trim().toLowerCase() : null;
    const enrichment_sources = Array.isArray(item.enrichment_sources)
      ? [...new Set(item.enrichment_sources.filter((x) => typeof x === 'string' && x.trim()))]
      : [];

    const { ingested: _ingested, ...cleanItem } = item;
    const next = {
      ...cleanItem,
      home_region,
      geo_match,
      card_issuer,
      card_product,
      email_type,
      preauth_status,
      failure_stage,
      attempt_bucket,
      cooldown_mentioned,
      is_realtime_post,
      sample_tier,
      author_key,
      enrichment_sources,
    };
    next.completeness = computeCompleteness(next);

    if (seenById.has(next.id)) {
      const prev = seenById.get(next.id);
      if (prev.sourceFile === sourceFile) {
        throw new Error(`Duplicate case id detected in ${sourceFile}: ${next.id}`);
      }
      const { merged } = mergeCaseBackfill(prev.record, next);
      Object.assign(prev.record, merged);
      continue;
    }

    const tKey = canonicalThreadKey(next.source_url);
    const isSplit = String(next.id).includes('#') || sample_tier === 'comment';
    if (!isSplit && tKey && seenPrimaryThread.has(tKey)) {
      const prev = seenPrimaryThread.get(tKey);
      if (prev.sourceFile !== sourceFile) {
        const { merged } = mergeCaseBackfill(prev.record, next);
        Object.assign(prev.record, merged);
        continue;
      }
    }

    const holder = { sourceFile, record: next };
    seenById.set(next.id, holder);
    if (!isSplit && tKey) seenPrimaryThread.set(tKey, holder);
    normalized.push(next);
  }

  // Enforce 24h User-Day deduplication on comment samples so repeat commenters do not skew stats
  const postAuthors = normalized.filter((c) => c.sample_tier !== 'comment' && c.author_key);
  const seenCommentWindows = [];
  const deduped = [];
  const chrono = [...normalized].sort((a, b) => (Date.parse(a.posted_at) || 0) - (Date.parse(b.posted_at) || 0));

  for (const c of chrono) {
    if (c.sample_tier === 'comment' && c.author_key) {
      const ts = Date.parse(c.posted_at) || 0;
      const hasPost = postAuthors.some(
        (p) => p.author_key === c.author_key && Math.abs((Date.parse(p.posted_at) || 0) - ts) <= 86400000
      );
      if (hasPost) continue;
      const hasComment = seenCommentWindows.some(
        (w) => w.author_key === c.author_key && Math.abs(w.ts - ts) <= 86400000
      );
      if (hasComment) continue;
      seenCommentWindows.push({ author_key: c.author_key, ts });
    }
    deduped.push(c);
  }

  if (warnNewTerms) {
    for (const term of newTerms) {
      console.warn(`[NEW_TERM] Unmapped taxonomy value bucketed to 'other': ${term}`);
    }
  }

  deduped.sort((a, b) => (Date.parse(b.posted_at) || 0) - (Date.parse(a.posted_at) || 0));
  return deduped;
}

export function validateAndNormalizeProvisions(provsOrTagged) {
  if (!Array.isArray(provsOrTagged)) {
    throw new Error('Provisions input must be an array.');
  }
  const seenById = new Set();
  const seenPrimaryThread = new Set();
  const normalized = [];

  for (let idx = 0; idx < provsOrTagged.length; idx += 1) {
    const entry = provsOrTagged[idx];
    const item = entry && entry.item && entry.sourceFile ? entry.item : entry;
    const sourceFile = entry && entry.sourceFile ? entry.sourceFile : 'provisions';

    for (const k of REQUIRED_PROV_FIELDS) {
      if (!(k in item)) throw new Error(`${sourceFile}[${idx}] missing required field: ${k}`);
    }
    if (!VALID_PROV_OUTCOME.has(item.provision_outcome)) {
      throw new Error(`${sourceFile}[${idx}] invalid provision_outcome: ${item.provision_outcome}`);
    }

    const next = {
      id: String(item.id).trim(),
      source_platform: String(item.source_platform).trim(),
      source_url: String(item.source_url).trim(),
      posted_at: String(item.posted_at).trim(),
      collected_at: String(item.collected_at).trim(),
      related_case_id: item.related_case_id || null,
      region: normalizeRegion(item.region),
      account_tier: VALID_PROV_TIER.has(item.account_tier) ? item.account_tier : 'unknown',
      shape_family: VALID_PROV_SHAPE.has(item.shape_family) ? item.shape_family : 'unknown',
      spec_label: item.spec_label && item.spec_label !== '未提' ? String(item.spec_label).trim() : 'unknown',
      provision_outcome: item.provision_outcome,
      wait_bucket: VALID_PROV_WAIT.has(item.wait_bucket) ? item.wait_bucket : 'unknown',
      method: VALID_PROV_METHOD.has(item.method) ? item.method : 'unknown',
      author_key:
        typeof item.author_key === 'string' && item.author_key.trim() ? item.author_key.trim().toLowerCase() : null,
      raw_summary: String(item.raw_summary || '').trim(),
    };

    if (seenById.has(next.id)) continue;
    const isSplit = String(next.id).includes('#');
    const tKey = canonicalThreadKey(next.source_url);
    if (!isSplit && tKey && seenPrimaryThread.has(tKey)) continue;

    seenById.add(next.id);
    if (!isSplit && tKey) seenPrimaryThread.add(tKey);
    normalized.push(next);
  }

  normalized.sort((a, b) => (Date.parse(b.posted_at) || 0) - (Date.parse(a.posted_at) || 0));
  return normalized;
}

export function validateEvents(events) {
  if (!Array.isArray(events)) throw new Error('data/events.json must be a JSON array.');
  const seen = new Set();
  for (const [idx, e] of events.entries()) {
    for (const k of ['id', 'date', 'type', 'title_zh', 'title_en']) {
      if (!e[k]) throw new Error(`Event[${idx}] missing required field: ${k}`);
    }
    if (!VALID_EVENT_TYPES.has(e.type)) {
      throw new Error(`Event[${idx}] invalid event type: ${e.type}`);
    }
    if (seen.has(e.id)) throw new Error(`Duplicate event id: ${e.id}`);
    seen.add(e.id);
  }
  return events;
}

export function validateReports(reports) {
  if (!Array.isArray(reports)) throw new Error('data/reports.json must be a JSON array.');
  for (const [idx, r] of reports.entries()) {
    for (const k of ['id', 'period_type', 'period_label', 'published_at', 'summary_zh', 'summary_en']) {
      if (!r[k]) throw new Error(`Report[${idx}] missing required field: ${k}`);
    }
  }
  return reports;
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
  const checkOnly = process.argv.includes('--check');
  const { records, shardCount } = loadRawCases(dataDir);
  const { records: provRecords, shardCount: provShardCount } = loadRawProvisions(dataDir);
  const schema = readJson(path.join(dataDir, 'schema.json'));
  const provSchema = readJson(path.join(dataDir, 'provisions-schema.json'), {});
  const events = validateEvents(readJson(path.join(dataDir, 'events.json'), []));
  const reports = validateReports(readJson(path.join(dataDir, 'reports.json'), []));
  const keywords = readJson(path.join(configDir, 'keywords.json'));
  const taxonomy = readJson(path.join(configDir, 'taxonomy.json'));
  const resources = readJson(path.join(configDir, 'resources.json'));

  if (!Array.isArray(keywords.entities) || keywords.entities.length === 0) {
    throw new Error('config/keywords.json must define non-empty entities array.');
  }

  const normalizedCases = validateAndNormalizeCases(records, taxonomy);
  const normalizedProvisions = validateAndNormalizeProvisions(provRecords);

  if (!checkOnly) {
    fs.mkdirSync(dstDir, { recursive: true });
    fs.writeFileSync(path.join(dstDir, 'cases.json'), `${JSON.stringify(normalizedCases, null, 2)}\n`);
    fs.writeFileSync(
      path.join(dstDir, 'case-index.json'),
      `${JSON.stringify(
        normalizedCases.map((c) => ({
          id: c.id,
          source_url: c.source_url,
          posted_at: c.posted_at,
          sample_tier: c.sample_tier,
          completeness: c.completeness,
          author_key: c.author_key || null,
        })),
        null,
        2
      )}\n`
    );
    fs.writeFileSync(path.join(dstDir, 'provisions.json'), `${JSON.stringify(normalizedProvisions, null, 2)}\n`);
    fs.writeFileSync(
      path.join(dstDir, 'provision-index.json'),
      `${JSON.stringify(
        normalizedProvisions.map((p) => ({
          id: p.id,
          source_url: p.source_url,
          posted_at: p.posted_at,
          region: p.region,
          author_key: p.author_key || null,
        })),
        null,
        2
      )}\n`
    );
    fs.writeFileSync(path.join(dstDir, 'schema.json'), `${JSON.stringify(schema, null, 2)}\n`);
    fs.writeFileSync(path.join(dstDir, 'provisions-schema.json'), `${JSON.stringify(provSchema, null, 2)}\n`);
    fs.writeFileSync(path.join(dstDir, 'events.json'), `${JSON.stringify(events, null, 2)}\n`);
    fs.writeFileSync(path.join(dstDir, 'reports.json'), `${JSON.stringify(reports, null, 2)}\n`);
    fs.writeFileSync(path.join(dstDir, 'taxonomy.json'), `${JSON.stringify(taxonomy, null, 2)}\n`);
    fs.writeFileSync(path.join(dstDir, 'resources.json'), `${JSON.stringify(resources, null, 2)}\n`);
  }

  console.log(
    `OK: validated ${normalizedCases.length} case(s) across ${shardCount} shard(s), ${normalizedProvisions.length} provision(s) across ${provShardCount} shard(s), ${events.length} event(s), ${reports.length} report(s)${
      checkOnly ? ' (check only)' : ' and synced to public/data/'
    }`
  );
}
