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

function computeCompleteness(c) {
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

const VALID_OUTCOME = new Set(['approved', 'rejected', 'upgraded_payg', 'unknown']);
const VALID_GEO_MATCH = new Set(['full_match', 'partial', 'mismatch', 'unknown']);
const VALID_PREAUTH = new Set(['passed_refunded', 'charged_then_abc', 'no_charge_abc', 'bank_declined', 'unknown']);
const VALID_FAILURE_STAGE = new Set(['none', 'email_or_form', 'card_verify', 'final_abc', 'unknown']);
const VALID_ATTEMPT_BUCKET = new Set(['first', '2_to_3', '4_plus', 'multiple_unspecified', 'unknown']);
const VALID_COOLDOWN = new Set(['none_rapid', 'within_24h', '1_to_3d', '4_to_7d', 'over_7d', 'unknown']);
const VALID_EVENT_TYPES = new Set(['earnings_quarter', 'policy_change', 'region_expansion', 'promo_campaign']);

const REQUIRED_CASE_FIELDS = [
  'id', 'source_platform', 'source_url', 'posted_at', 'collected_at',
  'outcome', 'home_region', 'proxy_used', 'proxy_region', 'ip_type',
  'card_type', 'card_brand', 'card_region', 'preauth_note',
  'info_fill_notes', 'error_code', 'arm_a1_note', 'key_tips', 'raw_summary',
];

export function validateAndNormalizeCases(cases, taxonomy, { warnNewTerms = true } = {}) {
  if (!Array.isArray(cases)) {
    throw new Error('data/cases.json must be a JSON array.');
  }

  const issuerMap = buildAliasMap(taxonomy.card_issuer);
  const emailMap = buildAliasMap(taxonomy.email_type);
  const newTerms = new Set();
  const seen = new Set();

  const normalized = cases.map((item, idx) => {
    for (const k of REQUIRED_CASE_FIELDS) {
      if (!(k in item)) throw new Error(`Case[${idx}] missing required field: ${k}`);
    }
    if (!VALID_OUTCOME.has(item.outcome)) {
      throw new Error(`Case[${idx}] invalid outcome: ${item.outcome}`);
    }
    if (seen.has(item.id)) {
      throw new Error(`Duplicate case id detected: ${item.id}`);
    }
    seen.add(item.id);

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

    const next = {
      ...item,
      geo_match,
      card_issuer,
      card_product,
      email_type,
      preauth_status,
      failure_stage,
      attempt_bucket,
      cooldown_mentioned,
      is_realtime_post,
    };
    next.completeness = computeCompleteness(next);
    return next;
  });

  if (warnNewTerms) {
    for (const term of newTerms) {
      console.warn(`[NEW_TERM] Unmapped taxonomy value bucketed to 'other': ${term}`);
    }
  }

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
  const rawCases = readJson(path.join(dataDir, 'cases.json'), []);
  const schema = readJson(path.join(dataDir, 'schema.json'));
  const events = validateEvents(readJson(path.join(dataDir, 'events.json'), []));
  const reports = validateReports(readJson(path.join(dataDir, 'reports.json'), []));
  const keywords = readJson(path.join(configDir, 'keywords.json'));
  const taxonomy = readJson(path.join(configDir, 'taxonomy.json'));
  const resources = readJson(path.join(configDir, 'resources.json'));

  if (!Array.isArray(keywords.entities) || keywords.entities.length === 0) {
    throw new Error('config/keywords.json must define non-empty entities array.');
  }

  const normalizedCases = validateAndNormalizeCases(rawCases, taxonomy);

  if (!checkOnly) {
    fs.mkdirSync(dstDir, { recursive: true });
    fs.writeFileSync(path.join(dstDir, 'cases.json'), `${JSON.stringify(normalizedCases, null, 2)}\n`);
    fs.writeFileSync(path.join(dstDir, 'schema.json'), `${JSON.stringify(schema, null, 2)}\n`);
    fs.writeFileSync(path.join(dstDir, 'events.json'), `${JSON.stringify(events, null, 2)}\n`);
    fs.writeFileSync(path.join(dstDir, 'reports.json'), `${JSON.stringify(reports, null, 2)}\n`);
    fs.writeFileSync(path.join(dstDir, 'taxonomy.json'), `${JSON.stringify(taxonomy, null, 2)}\n`);
    fs.writeFileSync(path.join(dstDir, 'resources.json'), `${JSON.stringify(resources, null, 2)}\n`);
  }

  console.log(
    `OK: validated ${normalizedCases.length} case(s), ${events.length} event(s), ${reports.length} report(s)${
      checkOnly ? ' (check only)' : ' and synced to public/data/'
    }`
  );
}
