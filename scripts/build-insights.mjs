import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const publicDataDir = path.join(root, 'public', 'data');
const checkOnly = process.argv.includes('--check');

const HALF_LIFE_DAYS = 90;
const BAYES_M = 6;
const COLD_START_MIN_TOTAL = 30;
const COLD_START_MIN_CLASS = 8;

function readJson(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function parseTs(str) {
  if (!str || str === 'unknown') return 0;
  const t = Date.parse(str);
  return Number.isNaN(t) ? 0 : t;
}

function round(n, digits = 4) {
  if (!Number.isFinite(n)) return 0;
  const p = 10 ** digits;
  return Math.round(n * p) / p;
}

function confidenceTier(n) {
  if (n >= 15) return 'high';
  if (n >= 5) return 'medium';
  return 'low';
}

function weekKey(ts) {
  const d = new Date(ts);
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() - day + 1);
  return d.toISOString().slice(0, 10);
}

// Standard normal survival approximation for two-proportion z-test
function twoSidedPValue(z) {
  const x = Math.abs(z);
  const t = 1 / (1 + 0.2316419 * x);
  const poly =
    t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const pdf = Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
  return Math.min(1, Math.max(0, 2 * pdf * poly));
}

function twoProportionTest(s1, n1, s2, n2) {
  if (n1 < 3 || n2 < 3) return { delta: 0, p_value: null, significant: false };
  const p1 = s1 / n1;
  const p2 = s2 / n2;
  const pPool = (s1 + s2) / (n1 + n2);
  const se = Math.sqrt(pPool * (1 - pPool) * (1 / n1 + 1 / n2));
  if (se === 0) return { delta: round(p2 - p1), p_value: 1, significant: false };
  const z = (p2 - p1) / se;
  const p = twoSidedPValue(z);
  return { delta: round(p2 - p1), p_value: round(p), significant: p < 0.05 };
}

// Module 1: CUSUM Change-Point Radar + Weekly Trend + Event Study + Calendar Periodicity
function computeModule1(initialCases, events, nowMs) {
  const sorted = [...initialCases]
    .filter((c) => parseTs(c.posted_at) > 0)
    .sort((a, b) => parseTs(a.posted_at) - parseTs(b.posted_at));

  const total = sorted.length;
  const approved = sorted.filter((c) => c.outcome === 'approved').length;
  const baseline = total > 0 ? approved / total : 0.5;

  // CUSUM on chronological sequence (allow slack k = 0.08, threshold h = 1.6)
  let sPos = 0;
  let sNeg = 0;
  const k = 0.08;
  const h = 1.6;
  for (const c of sorted) {
    const y = c.outcome === 'approved' ? 1 : 0;
    sPos = Math.max(0, sPos + (y - baseline - k));
    sNeg = Math.max(0, sNeg + (baseline - y - k));
  }

  let status = 'normal';
  if (total >= 10) {
    if (sPos >= h && sPos > sNeg) status = 'surge';
    else if (sNeg >= h && sNeg > sPos) status = 'tight';
  }

  // Recent 14-day window rate
  const recent14 = sorted.filter((c) => nowMs - parseTs(c.posted_at) <= 14 * 86400000);
  const recent14Approved = recent14.filter((c) => c.outcome === 'approved').length;

  // Weekly trend series
  const byWeek = new Map();
  for (const c of sorted) {
    const wk = weekKey(parseTs(c.posted_at));
    const cur = byWeek.get(wk) || { week: wk, total: 0, approved: 0, rejected: 0 };
    cur.total += 1;
    if (c.outcome === 'approved') cur.approved += 1;
    else cur.rejected += 1;
    byWeek.set(wk, cur);
  }
  const trend = [...byWeek.values()]
    .sort((a, b) => a.week.localeCompare(b.week))
    .map((w) => ({ ...w, rate: round(w.approved / w.total) }));

  // Event Study (±14d level shift around data/events.json)
  const eventStudies = events.map((ev) => {
    const t0 = parseTs(ev.date);
    if (!t0) return { ...ev, before_n: 0, after_n: 0, before_rate: null, after_rate: null, delta: null, p_value: null, significant: false };
    const before = sorted.filter((c) => {
      const dt = (parseTs(c.posted_at) - t0) / 86400000;
      return dt >= -14 && dt < 0;
    });
    const after = sorted.filter((c) => {
      const dt = (parseTs(c.posted_at) - t0) / 86400000;
      return dt >= 0 && dt <= 14;
    });
    const bApp = before.filter((c) => c.outcome === 'approved').length;
    const aApp = after.filter((c) => c.outcome === 'approved').length;
    const test = twoProportionTest(bApp, before.length, aApp, after.length);
    return {
      ...ev,
      before_n: before.length,
      after_n: after.length,
      before_rate: before.length ? round(bApp / before.length) : null,
      after_rate: after.length ? round(aApp / after.length) : null,
      delta: before.length && after.length ? round(aApp / after.length - bApp / before.length) : null,
      p_value: test.p_value,
      significant: test.significant,
    };
  });

  // Calendar periodicity (requires >= 60 days data span)
  const spanDays =
    sorted.length >= 2
      ? Math.round((parseTs(sorted[sorted.length - 1].posted_at) - parseTs(sorted[0].posted_at)) / 86400000)
      : 0;
  const ready = spanDays >= 60 && total >= COLD_START_MIN_TOTAL;
  const buckets = {
    month_start: { total: 0, approved: 0 },
    month_mid: { total: 0, approved: 0 },
    month_end: { total: 0, approved: 0 },
    weekday: { total: 0, approved: 0 },
    weekend: { total: 0, approved: 0 },
  };
  for (const c of sorted) {
    const d = new Date(parseTs(c.posted_at));
    const dom = d.getUTCDate();
    const dow = d.getUTCDay();
    const ok = c.outcome === 'approved' ? 1 : 0;
    const mKey = dom <= 7 ? 'month_start' : dom >= 24 ? 'month_end' : 'month_mid';
    buckets[mKey].total += 1;
    buckets[mKey].approved += ok;
    const wKey = dow === 0 || dow === 6 ? 'weekend' : 'weekday';
    buckets[wKey].total += 1;
    buckets[wKey].approved += ok;
  }

  return {
    radar: {
      status,
      baseline_rate: round(baseline),
      recent_14d_rate: recent14.length ? round(recent14Approved / recent14.length) : null,
      recent_14d_n: recent14.length,
      cusum_pos: round(sPos, 3),
      cusum_neg: round(sNeg, 3),
    },
    trend,
    event_studies: eventStudies,
    calendar_periodicity: {
      ready,
      span_days: spanDays,
      required_days: 60,
      buckets: Object.fromEntries(
        Object.entries(buckets).map(([bk, v]) => [
          bk,
          { total: v.total, approved: v.approved, rate: v.total ? round(v.approved / v.total) : null },
        ])
      ),
    },
  };
}

// Module 2: 90-Day Decay + Empirical Bayes Top 1–2 Golden Combos + Top 1 High-Risk Minefield
function computeModule2(initialCases, nowMs) {
  if (initialCases.length === 0) {
    return { global_weighted_rate: 0, golden_combos: [], risk_minefields: [] };
  }

  const weighted = initialCases.map((c) => {
    const ts = parseTs(c.posted_at) || nowMs;
    const deltaDays = Math.max(0, (nowMs - ts) / 86400000);
    const w = 0.5 ** (deltaDays / HALF_LIFE_DAYS);
    return { c, w, y: c.outcome === 'approved' ? 1 : 0 };
  });

  const sumW = weighted.reduce((acc, x) => acc + x.w, 0);
  const sumWY = weighted.reduce((acc, x) => acc + x.w * x.y, 0);
  const prior = sumW > 0 ? sumWY / sumW : 0.5;

  // Candidate 2D subgroup specs (keeps combinations interpretable & non-sparse)
  const specs = [
    { dims: ['card_issuer', 'geo_match'] },
    { dims: ['card_type', 'ip_type'] },
    { dims: ['home_region', 'card_type'] },
    { dims: ['card_brand', 'card_region'] },
  ];

  const groups = new Map();
  for (const { c, w, y } of weighted) {
    for (const spec of specs) {
      const vals = spec.dims.map((d) => c[d]);
      if (vals.some((v) => !v || v === 'unknown' || v === 'other')) continue;
      const key = spec.dims.map((d, idx) => `${d}=${vals[idx]}`).join(' | ');
      const cur = groups.get(key) || {
        key,
        dims: Object.fromEntries(spec.dims.map((d, idx) => [d, vals[idx]])),
        n: 0,
        approved: 0,
        w_sum: 0,
        wy_sum: 0,
      };
      cur.n += 1;
      cur.approved += y;
      cur.w_sum += w;
      cur.wy_sum += w * y;
      groups.set(key, cur);
    }
  }

  const scored = [...groups.values()].map((g) => {
    const bayesRate = (g.wy_sum + BAYES_M * prior) / (g.w_sum + BAYES_M);
    const rawRate = g.approved / g.n;
    return {
      ...g,
      w_sum: round(g.w_sum, 2),
      raw_rate: round(rawRate),
      bayes_rate: round(bayesRate),
      lift: round(bayesRate - prior),
      confidence: confidenceTier(g.n),
    };
  });

  const golden_combos = [...scored]
    .filter((g) => g.bayes_rate > prior && g.n >= 2)
    .sort((a, b) => b.bayes_rate - a.bayes_rate || b.n - a.n)
    .slice(0, 2);

  const risk_minefields = [...scored]
    .filter((g) => g.bayes_rate < prior && g.n >= 2)
    .sort((a, b) => a.bayes_rate - b.bayes_rate || b.n - a.n)
    .slice(0, 1);

  return {
    global_weighted_rate: round(prior),
    golden_combos,
    risk_minefields,
  };
}

// Module 3: Clean-Profile Control Group Hidden Differences (Time-Stratified + IV + Preauth Funnel)
function computeModule3(initialCases) {
  const strictClean = initialCases.filter(
    (c) =>
      c.proxy_used === false &&
      c.geo_match === 'full_match' &&
      (c.card_type === 'credit' || c.card_type === 'debit')
  );
  // Fallback when legacy cases haven't populated geo_match yet
  const cohort =
    strictClean.length >= 6
      ? strictClean
      : initialCases.filter((c) => c.proxy_used === false && (c.card_type === 'credit' || c.card_type === 'debit'));
  const cohortType = strictClean.length >= 6 ? 'strict_clean' : 'relaxed_legacy';

  const totalGood = cohort.filter((c) => c.outcome === 'approved').length;
  const totalBad = cohort.length - totalGood;

  const dims = ['card_issuer', 'email_type', 'home_region', 'card_brand'];
  const ivRanking = dims
    .map((dim) => {
      const counts = new Map();
      for (const c of cohort) {
        const val = c[dim] || 'unknown';
        if (val === 'unknown') continue;
        const cur = counts.get(val) || { value: val, n: 0, approved: 0, rejected: 0 };
        cur.n += 1;
        if (c.outcome === 'approved') cur.approved += 1;
        else cur.rejected += 1;
        counts.set(val, cur);
      }

      let iv = 0;
      const eps = 0.5;
      const breakdown = [];
      for (const item of counts.values()) {
        const distG = (item.approved + eps) / (totalGood + eps * counts.size || 1);
        const distB = (item.rejected + eps) / (totalBad + eps * counts.size || 1);
        const woe = Math.log(distG / distB);
        iv += (distG - distB) * woe;
        breakdown.push({
          value: item.value,
          n: item.n,
          approved: item.approved,
          rate: round(item.approved / item.n),
          confidence: confidenceTier(item.n),
        });
      }
      breakdown.sort((a, b) => b.rate - a.rate || b.n - a.n);
      return {
        dimension: dim,
        iv: round(iv, 4),
        distinct_values: counts.size,
        top_values: breakdown.slice(0, 5),
      };
    })
    .sort((a, b) => b.iv - a.iv);

  const countField = (list, field) => {
    const map = new Map();
    for (const c of list) {
      const v = c[field] || 'unknown';
      map.set(v, (map.get(v) || 0) + 1);
    }
    return [...map.entries()]
      .map(([value, count]) => ({ value, count, share: list.length ? round(count / list.length) : 0 }))
      .sort((a, b) => b.count - a.count);
  };

  return {
    cohort_type: cohortType,
    cohort_n: cohort.length,
    cohort_pass_rate: cohort.length ? round(totalGood / cohort.length) : null,
    iv_ranking: ivRanking,
    preauth_breakdown: countField(cohort.length ? cohort : initialCases, 'preauth_status'),
    failure_stage_breakdown: countField(
      initialCases.filter((c) => c.outcome === 'rejected'),
      'failure_stage'
    ),
  };
}

export function buildInsights(cases, events, nowMs = Date.now()) {
  const initialCases = cases.filter((c) => c.outcome === 'approved' || c.outcome === 'rejected');
  const paygCases = cases.filter((c) => c.outcome === 'upgraded_payg');
  const approvedCount = initialCases.filter((c) => c.outcome === 'approved').length;
  const rejectedCount = initialCases.filter((c) => c.outcome === 'rejected').length;

  const isColdStart =
    initialCases.length < COLD_START_MIN_TOTAL ||
    approvedCount < COLD_START_MIN_CLASS ||
    rejectedCount < COLD_START_MIN_CLASS;

  return {
    generated_at: new Date(nowMs).toISOString(),
    version: '2.0.0',
    mode: isColdStart ? 'cold_start' : 'active',
    counts: {
      total_cases: cases.length,
      initial_signup_cases: initialCases.length,
      approved: approvedCount,
      rejected: rejectedCount,
      upgraded_payg: paygCases.length,
      cold_start_target: COLD_START_MIN_TOTAL,
      cold_start_min_class: COLD_START_MIN_CLASS,
    },
    module1_radar: computeModule1(initialCases, events, nowMs),
    module2_combos: computeModule2(initialCases, nowMs),
    module3_clean_diff: computeModule3(initialCases),
  };
}

const casesSource = fs.existsSync(path.join(publicDataDir, 'cases.json'))
  ? path.join(publicDataDir, 'cases.json')
  : path.join(root, 'data', 'cases.json');
const eventsSource = path.join(root, 'data', 'events.json');

const cases = readJson(casesSource, []);
const events = readJson(eventsSource, []);
const insights = buildInsights(cases, events);

if (!checkOnly) {
  fs.mkdirSync(publicDataDir, { recursive: true });
  fs.writeFileSync(path.join(publicDataDir, 'insights.json'), `${JSON.stringify(insights, null, 2)}\n`);
}

console.log(
  `OK: built insights (${insights.mode}, initial=${insights.counts.initial_signup_cases}, payg=${insights.counts.upgraded_payg})${
    checkOnly ? ' (check only)' : ' -> public/data/insights.json'
  }`
);
