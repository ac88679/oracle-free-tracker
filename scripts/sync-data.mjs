import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const srcCases = path.join(root, 'data', 'cases.json');
const srcSchema = path.join(root, 'data', 'schema.json');
const dstDir = path.join(root, 'public', 'data');
const checkOnly = process.argv.includes('--check');

function validateCases(raw) {
  const data = JSON.parse(raw);
  if (!Array.isArray(data)) {
    throw new Error('data/cases.json must be a JSON array.');
  }
  const required = [
    'id', 'source_platform', 'source_url', 'posted_at', 'collected_at',
    'outcome', 'home_region', 'proxy_used', 'proxy_region', 'ip_type',
    'card_type', 'card_brand', 'card_region', 'preauth_note',
    'info_fill_notes', 'error_code', 'arm_a1_note', 'key_tips', 'raw_summary'
  ];
  const validOutcome = new Set(['approved', 'rejected', 'upgraded_payg', 'unknown']);
  const seen = new Set();
  for (const [idx, item] of data.entries()) {
    for (const k of required) {
      if (!(k in item)) throw new Error(`Case[${idx}] missing required field: ${k}`);
    }
    if (!validOutcome.has(item.outcome)) {
      throw new Error(`Case[${idx}] invalid outcome: ${item.outcome}`);
    }
    if (seen.has(item.id)) {
      throw new Error(`Duplicate case id detected: ${item.id}`);
    }
    seen.add(item.id);
  }
  return data.length;
}

const rawCases = fs.readFileSync(srcCases, 'utf8');
const rawSchema = fs.readFileSync(srcSchema, 'utf8');
const count = validateCases(rawCases);
JSON.parse(rawSchema);

if (!checkOnly) {
  fs.mkdirSync(dstDir, { recursive: true });
  fs.writeFileSync(path.join(dstDir, 'cases.json'), rawCases);
  fs.writeFileSync(path.join(dstDir, 'schema.json'), rawSchema);
}

console.log(`OK: validated ${count} case(s)${checkOnly ? ' (check only)' : ' and synced to public/data/'}`);
