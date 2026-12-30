import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  loadRawCases,
  loadRawProvisions,
  readJson,
  validateAndNormalizeCases,
  validateAndNormalizeProvisions,
} from './sync-data.mjs';

const root = process.cwd();
const publicDataDir = path.join(root, 'public', 'data');

const HALF_LIFE_DAYS = 90;
const BAYES_M = 6;
const COLD_START_MIN_TOTAL = 30;
const COLD_START_MIN_CLASS = 8;
const RECENT_WINDOW_DAYS = 60;
const PURE_TICKET_PLATFORMS = new Set(['oracle_community']);

const isPassed = (c) => c.outcome === 'approved' || c.outcome === 'upgraded_payg';

function parseTs(str) {
  if (!str || str === 'unknown') return 0;
  const t = Date.parse(str);
  return Number.isNaN(t) ? 0 : t;
}

function hasExactClockTime(str) {
  if (!str || typeof str !== 'string' || str.length <= 10) return false;
  return !/T00:00:00(\.000)?Z$/.test(str);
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

const BJT_OFFSET_MS = 8 * 60 * 60 * 1000;

function weekKey(ts) {
  const d = new Date(ts + BJT_OFFSET_MS);
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() - day + 1);
  return d.toISOString().slice(0, 10);
}

function weekEndFromStart(mondayIso, capIso) {
  const d = new Date(`${mondayIso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 6);
  const endIso = d.toISOString().slice(0, 10);
  return capIso && endIso > capIso ? capIso : endIso;
}

function twoSidedPValue(z) {
  const x = Math.abs(z);
  const t = 1 / (1 + 0.2316419 * x);
  const poly =
    t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const pdf = Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
  return Math.min(1, Math.max(0, 2 * pdf * poly));
}

function twoProportionTest(s1, n1, s2, n2) {
  if (n1 < 3 || n2 < 3) return { delta: n1 && n2 ? round(s2 / n2 - s1 / n1) : null, p_value: null, significant: false };
  const p1 = s1 / n1;
  const p2 = s2 / n2;
  const pPool = (s1 + s2) / (n1 + n2);
  const se = Math.sqrt(pPool * (1 - pPool) * (1 / n1 + 1 / n2));
  if (se === 0) return { delta: round(p2 - p1), p_value: 1, significant: false };
  const z = (p2 - p1) / se;
  const p = twoSidedPValue(z);
  return { delta: round(p2 - p1), p_value: round(p), significant: p < 0.05 };
}

function computeDecayRate(list, anchorMs) {
  if (!list.length) return null;
  let sumW = 0;
  let sumWY = 0;
  for (const c of list) {
    const ts = parseTs(c.posted_at) || anchorMs;
    const deltaDays = Math.max(0, (anchorMs - ts) / 86400000);
    const w = 0.5 ** (deltaDays / HALF_LIFE_DAYS);
    sumW += w;
    sumWY += w * (isPassed(c) ? 1 : 0);
  }
  return sumW > 0 ? round(sumWY / sumW) : null;
}

// Module 1: Radar + Dual-Rate Correction + Weekly Trend + Monthly Waves + Event Study
function computeModule1(communityPosts, communityComments, events, anchorMs, nowMs) {
  const sortedPosts = [...communityPosts]
    .filter((c) => parseTs(c.posted_at) > 0)
    .sort((a, b) => parseTs(a.posted_at) - parseTs(b.posted_at));

  const sortedComments = [...communityComments]
    .filter((c) => parseTs(c.posted_at) > 0)
    .sort((a, b) => parseTs(a.posted_at) - parseTs(b.posted_at));

  const total = sortedPosts.length;
  const approved = sortedPosts.filter(isPassed).length;
  const baseline = total > 0 ? approved / total : 0.5;

  // CUSUM runs strictly on homogeneous main-post stream to prevent sampling-frame shift false alarms
  const cusumSlice = sortedPosts.slice(-90);
  let sPos = 0;
  let sNeg = 0;
  const k = 0.08;
  const h = 2.4;
  for (const c of cusumSlice) {
    const y = isPassed(c) ? 1 : 0;
    sPos = Math.max(0, sPos + (y - baseline - k));
    sNeg = Math.max(0, sNeg + (baseline - y - k));
  }

  const recent14Posts = sortedPosts.filter((c) => anchorMs - parseTs(c.posted_at) <= 14 * 86400000);
  const recent14Approved = recent14Posts.filter(isPassed).length;
  const recent14Rate = recent14Posts.length > 0 ? recent14Approved / recent14Posts.length : null;
  const recent14Delta = recent14Rate !== null ? recent14Rate - baseline : 0;

  let status = 'normal';
  if (cusumSlice.length >= 10 && recent14Posts.length >= 10) {
    if (sPos >= h && sPos > sNeg && recent14Delta >= 0.08) status = 'surge';
    else if (sNeg >= h && sNeg > sPos && recent14Delta <= -0.08) status = 'tight';
  }

  const recent14Comments = sortedComments.filter((c) => anchorMs - parseTs(c.posted_at) <= 14 * 86400000);

  // Dual-rate overlap calibration (compute combined rate inside active overlap window so older post-only months don't distort it)
  const earliestCommentTs = sortedComments.length > 0 ? parseTs(sortedComments[0].posted_at) : 0;
  const overlapCutoff = earliestCommentTs > 0 ? Math.max(earliestCommentTs - 3 * 86400000, anchorMs - 60 * 86400000) : anchorMs - 30 * 86400000;
  const overlapPosts = sortedPosts.filter((c) => parseTs(c.posted_at) >= overlapCutoff);
  const overlapComments = sortedComments.filter((c) => parseTs(c.posted_at) >= overlapCutoff);
  const overlapCombined = [...overlapPosts, ...overlapComments];

  const dual_rates = {
    has_comment_layer: sortedComments.length >= 5,
    overlap_since: earliestCommentTs > 0 ? new Date(overlapCutoff).toISOString().slice(0, 10) : null,
    post_only: {
      all_n: total,
      all_approved: approved,
      all_rate: total ? round(approved / total) : null,
      overlap_n: overlapPosts.length,
      overlap_approved: overlapPosts.filter(isPassed).length,
      overlap_rate: overlapPosts.length ? round(overlapPosts.filter(isPassed).length / overlapPosts.length) : null,
    },
    comment_only: {
      all_n: sortedComments.length,
      all_approved: sortedComments.filter(isPassed).length,
      all_rate: sortedComments.length ? round(sortedComments.filter(isPassed).length / sortedComments.length) : null,
      recent_14d_n: recent14Comments.length,
      recent_14d_approved: recent14Comments.filter(isPassed).length,
      recent_14d_rate: recent14Comments.length
        ? round(recent14Comments.filter(isPassed).length / recent14Comments.length)
        : null,
    },
    combined: {
      overlap_n: overlapCombined.length,
      overlap_approved: overlapCombined.filter(isPassed).length,
      overlap_rate: overlapCombined.length ? round(overlapCombined.filter(isPassed).length / overlapCombined.length) : null,
      weighted_rate: overlapCombined.length ? computeDecayRate(overlapCombined, anchorMs) : null,
      recent_14d_n: recent14Posts.length + recent14Comments.length,
      recent_14d_approved: recent14Approved + recent14Comments.filter(isPassed).length,
      recent_14d_rate:
        recent14Posts.length + recent14Comments.length > 0
          ? round((recent14Approved + recent14Comments.filter(isPassed).length) / (recent14Posts.length + recent14Comments.length))
          : null,
    },
  };

  // Follow-up reality check on threads that attracted comment-section tries
  const commentThreadUrls = new Set(sortedComments.map((c) => c.source_url));
  const followup_check = {
    threads_with_comments: commentThreadUrls.size,
    comment_n: sortedComments.length,
    comment_approved: sortedComments.filter(isPassed).length,
    comment_rate: dual_rates.comment_only.all_rate,
  };

  // Weekly trend series (with exact week_end / latest_date in UTC+8 & parallel combined_rate)
  const capDateIso = new Date(nowMs + BJT_OFFSET_MS).toISOString().slice(0, 10);
  const byWeek = new Map();
  for (const c of sortedPosts) {
    const ts = parseTs(c.posted_at);
    const wk = weekKey(ts);
    const dayIso = new Date(ts + BJT_OFFSET_MS).toISOString().slice(0, 10);
    const cur = byWeek.get(wk) || {
      week: wk,
      week_end: weekEndFromStart(wk, capDateIso),
      latest_date: dayIso,
      total: 0,
      approved: 0,
      rejected: 0,
      comment_total: 0,
      comment_approved: 0,
    };
    cur.total += 1;
    if (isPassed(c)) cur.approved += 1;
    else cur.rejected += 1;
    if (dayIso > cur.latest_date) cur.latest_date = dayIso;
    byWeek.set(wk, cur);
  }
  for (const cm of sortedComments) {
    const ts = parseTs(cm.posted_at);
    const wk = weekKey(ts);
    const dayIso = new Date(ts + BJT_OFFSET_MS).toISOString().slice(0, 10);
    const cur = byWeek.get(wk);
    if (!cur) continue;
    cur.comment_total += 1;
    if (isPassed(cm)) cur.comment_approved += 1;
    if (dayIso > cur.latest_date) cur.latest_date = dayIso;
  }

  let methodologyShiftWeek = null;
  let firstAnyCommentWeek = null;
  const trend = [...byWeek.values()]
    .sort((a, b) => a.week.localeCompare(b.week))
    .map((w) => {
      const combTotal = w.total + w.comment_total;
      const combApproved = w.approved + w.comment_approved;
      if (!firstAnyCommentWeek && w.comment_total >= 1) firstAnyCommentWeek = w.week;
      if (!methodologyShiftWeek && w.comment_total >= 5) {
        methodologyShiftWeek = w.week;
      }
      return {
        ...w,
        rate: round(w.approved / w.total),
        combined_total: combTotal,
        combined_approved: combApproved,
        combined_rate: combTotal ? round(combApproved / combTotal) : null,
        has_comments: w.comment_total > 0,
      };
    });
  if (!methodologyShiftWeek) methodologyShiftWeek = firstAnyCommentWeek;

  // Event Study (±14d level shift around data/events.json, measured on consistent main-post stream)
  const eventStudies = events
    .map((ev) => {
      const t0 = parseTs(ev.date);
      const month = ev.date ? String(ev.date).slice(0, 7) : null;
      if (!t0) {
        return {
          ...ev,
          month,
          before_n: 0,
          after_n: 0,
          before_rate: null,
          after_rate: null,
          delta: null,
          p_value: null,
          significant: false,
        };
      }
      const before = sortedPosts.filter((c) => {
        const dt = (parseTs(c.posted_at) - t0) / 86400000;
        return dt >= -14 && dt < 0;
      });
      const after = sortedPosts.filter((c) => {
        const dt = (parseTs(c.posted_at) - t0) / 86400000;
        return dt >= 0 && dt <= 14;
      });
      const bApp = before.filter(isPassed).length;
      const aApp = after.filter(isPassed).length;
      const test = twoProportionTest(bApp, before.length, aApp, after.length);
      return {
        ...ev,
        month,
        before_n: before.length,
        after_n: after.length,
        before_rate: before.length ? round(bApp / before.length) : null,
        after_rate: after.length ? round(aApp / after.length) : null,
        delta: before.length && after.length ? round(aApp / after.length - bApp / before.length) : null,
        p_value: test.p_value,
        significant: test.significant,
      };
    })
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

  // Monthly wave trend (last 12 months on consistent main-post baseline, plus combined fields when comments exist)
  const byMonth = new Map();
  for (const c of sortedPosts) {
    const mo = new Date(parseTs(c.posted_at)).toISOString().slice(0, 7);
    const cur = byMonth.get(mo) || { month: mo, total: 0, approved: 0, rejected: 0, comment_total: 0, comment_approved: 0 };
    cur.total += 1;
    if (isPassed(c)) cur.approved += 1;
    else cur.rejected += 1;
    byMonth.set(mo, cur);
  }
  for (const cm of sortedComments) {
    const mo = new Date(parseTs(cm.posted_at)).toISOString().slice(0, 7);
    const cur = byMonth.get(mo);
    if (!cur) continue;
    cur.comment_total += 1;
    if (isPassed(cm)) cur.comment_approved += 1;
  }

  const eventsByMonth = new Map();
  for (const ev of eventStudies) {
    if (!ev.month) continue;
    const arr = eventsByMonth.get(ev.month) || [];
    arr.push(ev.id);
    eventsByMonth.set(ev.month, arr);
  }
  const monthly_trend = [...byMonth.values()]
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-12)
    .map((m) => {
      const rate = round(m.approved / m.total);
      const delta = round(rate - baseline);
      const wave =
        m.total < 8 ? 'low_n' : delta >= 0.08 ? 'looser' : delta <= -0.08 ? 'tighter' : 'normal';
      const combN = m.total + m.comment_total;
      return {
        ...m,
        rate,
        combined_rate: combN ? round((m.approved + m.comment_approved) / combN) : rate,
        delta_vs_baseline: delta,
        wave,
        event_ids: eventsByMonth.get(m.month) || [],
      };
    });

  const spanDays =
    sortedPosts.length >= 2
      ? Math.round((parseTs(sortedPosts[sortedPosts.length - 1].posted_at) - parseTs(sortedPosts[0].posted_at)) / 86400000)
      : 0;

  return {
    radar: {
      status,
      baseline_rate: round(baseline),
      recent_14d_rate: recent14Posts.length ? round(recent14Approved / recent14Posts.length) : null,
      recent_14d_n: recent14Posts.length,
      cusum_pos: round(sPos, 3),
      cusum_neg: round(sNeg, 3),
    },
    dual_rates,
    followup_check,
    methodology_shift_week: methodologyShiftWeek,
    trend,
    monthly_trend,
    event_studies: eventStudies,
    span_days: spanDays,
  };
}

// Module 2: 90-Day Decay + Empirical Bayes Combos (run on main posts for clean Case-Control signal)
function computeModule2(communityPosts, anchorMs) {
  if (communityPosts.length === 0) {
    return { global_weighted_rate: 0, golden_combos: [], risk_minefields: [] };
  }

  const weighted = communityPosts.map((c) => {
    const ts = parseTs(c.posted_at) || anchorMs;
    const deltaDays = Math.max(0, (anchorMs - ts) / 86400000);
    const w = 0.5 ** (deltaDays / HALF_LIFE_DAYS);
    return { c, w, y: isPassed(c) ? 1 : 0 };
  });

  const sumW = weighted.reduce((acc, x) => acc + x.w, 0);
  const sumWY = weighted.reduce((acc, x) => acc + x.w * x.y, 0);
  const prior = sumW > 0 ? sumWY / sumW : 0.5;

  const specs = [
    { dims: ['card_issuer', 'geo_match'] },
    { dims: ['card_type', 'ip_type'] },
    { dims: ['card_issuer', 'card_type'] },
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
    .filter((g) => g.bayes_rate > prior + 0.05 && g.n >= 5)
    .sort((a, b) => b.bayes_rate - a.bayes_rate || b.n - a.n)
    .slice(0, 2);

  const risk_minefields = [...scored]
    .filter((g) => g.bayes_rate < prior - 0.05 && g.n >= 4)
    .sort((a, b) => a.bayes_rate - b.bayes_rate || b.n - a.n)
    .slice(0, 1);

  return {
    global_weighted_rate: round(prior),
    golden_combos,
    risk_minefields,
  };
}

// Module 3: Preauth & Failure Funnel + Clean Cohort
function computeModule3(allPostCases, communityPosts) {
  const strictClean = communityPosts.filter(
    (c) =>
      c.proxy_used === false &&
      c.geo_match === 'full_match' &&
      (c.card_type === 'credit' || c.card_type === 'debit')
  );
  const cohort =
    strictClean.length >= 6
      ? strictClean
      : communityPosts.filter((c) => c.proxy_used === false && (c.card_type === 'credit' || c.card_type === 'debit'));
  const cohortType = strictClean.length >= 6 ? 'strict_clean' : 'relaxed_legacy';

  const totalGood = cohort.filter(isPassed).length;
  const totalBad = cohort.length - totalGood;

  const dims = ['card_issuer', 'card_type', 'email_type', 'card_brand'];
  const ivRanking = dims
    .map((dim) => {
      const counts = new Map();
      for (const c of cohort) {
        const val = c[dim] || 'unknown';
        if (val === 'unknown') continue;
        const cur = counts.get(val) || { value: val, n: 0, approved: 0, rejected: 0 };
        cur.n += 1;
        if (isPassed(c)) cur.approved += 1;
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
      if (v === 'unknown') continue;
      map.set(v, (map.get(v) || 0) + 1);
    }
    const knownTotal = [...map.values()].reduce((a, b) => a + b, 0);
    return [...map.entries()]
      .map(([value, count]) => ({ value, count, share: knownTotal ? round(count / knownTotal) : 0 }))
      .sort((a, b) => b.count - a.count);
  };

  return {
    cohort_type: cohortType,
    cohort_n: cohort.length,
    cohort_pass_rate: cohort.length ? round(totalGood / cohort.length) : null,
    iv_ranking: ivRanking,
    preauth_breakdown: countField(allPostCases, 'preauth_status'),
    failure_stage_breakdown: countField(
      allPostCases.filter((c) => c.outcome === 'rejected'),
      'failure_stage'
    ),
  };
}

// Module 4: Live Rule Verification + BJT 4-Slot Time Analysis
function evalPairRule(allCases, recentCases, filterA, filterB, baselineDelta) {
  const calc = (list) => {
    const a = list.filter(filterA);
    const b = list.filter(filterB);
    const aPass = a.filter(isPassed).length;
    const bPass = b.filter(isPassed).length;
    const test = twoProportionTest(bPass, b.length, aPass, a.length);
    return {
      a_pass: aPass,
      a_n: a.length,
      a_rate: a.length ? round(aPass / a.length) : null,
      b_pass: bPass,
      b_n: b.length,
      b_rate: b.length ? round(bPass / b.length) : null,
      delta: a.length && b.length ? round(aPass / a.length - bPass / b.length) : null,
      p_value: test.p_value,
    };
  };

  const all = calc(allCases);
  const recent = calc(recentCases);

  let status = 'watch';
  if (recent.a_n >= 4 && recent.b_n >= 4) {
    if (recent.delta >= 0.08) status = 'holding';
    else if (recent.delta <= 0.02) status = 'shifting';
    else status = 'watch';
  } else if (all.a_n >= 8 && all.b_n >= 8) {
    if (all.delta >= 0.12 && (all.p_value === null || all.p_value < 0.05)) status = 'holding';
    else if (all.delta <= 0.02) status = 'shifting';
  }

  return { baseline_delta: baselineDelta, status, all, recent_60d: recent };
}

function bjtTimeSlot(ts) {
  const h = new Date(ts + 8 * 3600 * 1000).getUTCHours();
  if (h >= 2 && h <= 7) return '02_07';
  if (h >= 8 && h <= 13) return '08_13';
  if (h >= 14 && h <= 19) return '14_19';
  return '20_01';
}

function computeModule4(communityPosts, anchorMs) {
  const recent60 = communityPosts.filter((c) => {
    const ts = parseTs(c.posted_at);
    return ts > 0 && anchorMs - ts <= RECENT_WINDOW_DAYS * 86400000;
  });

  const rules = [
    {
      id: 'cooldown',
      ...evalPairRule(
        communityPosts,
        recent60,
        (c) => ['1_to_3d', '4_to_7d', 'over_7d'].includes(c.cooldown_mentioned),
        (c) => ['none_rapid', 'within_24h'].includes(c.cooldown_mentioned),
        0.44
      ),
    },
    {
      id: 'no_proxy',
      ...evalPairRule(
        communityPosts,
        recent60,
        (c) => c.proxy_used === false,
        (c) => c.proxy_used === true,
        0.30
      ),
    },
    {
      id: 'geo_match',
      ...evalPairRule(
        communityPosts,
        recent60,
        (c) => c.geo_match === 'full_match',
        (c) => c.geo_match === 'partial' || c.geo_match === 'mismatch',
        0.42
      ),
    },
    {
      id: 'credit_over_debit',
      ...evalPairRule(
        communityPosts.filter((c) => c.proxy_used === false),
        recent60.filter((c) => c.proxy_used === false),
        (c) => c.card_type === 'credit',
        (c) => c.card_type === 'debit',
        0.30
      ),
    },
    {
      id: 'first_vs_retry',
      ...evalPairRule(
        communityPosts,
        recent60,
        (c) => c.attempt_bucket === 'first',
        (c) => ['2_to_3', '4_plus', 'multiple_unspecified'].includes(c.attempt_bucket),
        0.26
      ),
    },
  ];

  const appWithAttempt = communityPosts.filter((c) => isPassed(c) && c.attempt_bucket && c.attempt_bucket !== 'unknown');
  const appFirst = appWithAttempt.filter((c) => c.attempt_bucket === 'first').length;
  const appMulti = appWithAttempt.length - appFirst;

  const rtAll = communityPosts.filter((c) => c.is_realtime_post === true && hasExactClockTime(c.posted_at) && parseTs(c.posted_at) > 0);
  const rtRecent = rtAll.filter((c) => anchorMs - parseTs(c.posted_at) <= RECENT_WINDOW_DAYS * 86400000);

  const slotsOrder = ['02_07', '08_13', '14_19', '20_01'];
  const buildSlots = (list) => {
    const map = new Map(slotsOrder.map((k) => [k, { slot: k, total: 0, approved: 0 }]));
    for (const c of list) {
      const k = bjtTimeSlot(parseTs(c.posted_at));
      const cur = map.get(k);
      cur.total += 1;
      if (isPassed(c)) cur.approved += 1;
    }
    return slotsOrder.map((k) => {
      const v = map.get(k);
      return { ...v, rate: v.total ? round(v.approved / v.total) : null };
    });
  };

  const allSlots = buildSlots(rtAll);
  const recentSlots = buildSlots(rtRecent);

  const morningCheck = evalPairRule(
    rtAll,
    rtRecent,
    (c) => bjtTimeSlot(parseTs(c.posted_at)) !== '08_13',
    (c) => bjtTimeSlot(parseTs(c.posted_at)) === '08_13',
    0.24
  );

  const prodMap = new Map();
  for (const c of communityPosts) {
    const p = c.card_product;
    if (!p || p === 'unknown') continue;
    const cur = prodMap.get(p) || { product: p, total: 0, approved: 0, rejected: 0 };
    cur.total += 1;
    if (isPassed(c)) cur.approved += 1;
    else cur.rejected += 1;
    prodMap.set(p, cur);
  }
  const card_products = [...prodMap.values()]
    .filter((x) => x.total >= 3)
    .map((x) => ({ ...x, rate: round(x.approved / x.total) }))
    .sort((a, b) => b.total - a.total);

  return {
    recent_window_days: RECENT_WINDOW_DAYS,
    rules,
    approved_retry_mix: {
      total_known: appWithAttempt.length,
      first_try: appFirst,
      multi_try: appMulti,
      multi_try_share: appWithAttempt.length ? round(appMulti / appWithAttempt.length) : null,
    },
    time_of_day_bjt: {
      realtime_n: rtAll.length,
      recent_60d_n: rtRecent.length,
      slots: allSlots.map((s, i) => ({
        ...s,
        recent_total: recentSlots[i].total,
        recent_approved: recentSlots[i].approved,
        recent_rate: recentSlots[i].rate,
      })),
      morning_dip: morningCheck,
    },
    card_products,
  };
}

// Module 5: Post-Signup VM Launch / Capacity Analysis (Region x Free/PAYG x ARM/AMD)
function summarizeProvCell(list) {
  const total = list.length;
  const instant = list.filter((p) => p.provision_outcome === 'instant_success').length;
  const script = list.filter((p) => p.provision_outcome === 'script_success').length;
  const out = list.filter((p) => p.provision_outcome === 'out_of_capacity').length;
  const success = instant + script;

  let status = 'low_n';
  if (total >= 2) {
    if (instant / total >= 0.5 && out / total <= 0.35) status = 'available';
    else if (success / total >= 0.34) status = 'waitable';
    else status = 'scarce';
  }

  return {
    total,
    instant,
    script,
    success,
    out,
    success_rate: total ? round(success / total) : null,
    status,
  };
}

function computeModule5(provisions = [], anchorMs) {
  const commAll = provisions.filter((p) => !PURE_TICKET_PLATFORMS.has(p.source_platform));
  const ticketAll = provisions.filter((p) => PURE_TICKET_PLATFORMS.has(p.source_platform));

  const recent60 = commAll.filter((p) => {
    const ts = parseTs(p.posted_at);
    return ts > 0 && anchorMs - ts <= 65 * 86400000;
  });
  const pool = recent60.length >= 8 ? recent60 : commAll;

  const freePool = pool.filter((p) => p.account_tier === 'free');
  const paygPool = pool.filter((p) => p.account_tier === 'payg');
  const tier_comparison = {
    free: summarizeProvCell(freePool),
    payg: summarizeProvCell(paygPool),
  };

  // Group by region across community reports (+ ticket shortage count as auxiliary signal)
  const regionNames = new Set();
  for (const p of [...pool, ...ticketAll]) {
    if (p.region && p.region !== 'unknown') regionNames.add(p.region);
  }

  const regions = [];
  const region_status_map = {};

  for (const reg of regionNames) {
    const rComm = pool.filter((p) => p.region === reg);
    const rTickets = ticketAll.filter((p) => p.region === reg);
    const nonPayg = rComm.filter((p) => p.account_tier !== 'payg');
    const freeArmList = nonPayg.filter((p) => p.shape_family === 'arm_a1' || p.shape_family === 'both' || p.shape_family === 'unknown');
    const freeAmdList = nonPayg.filter((p) => p.shape_family === 'amd_micro' || p.shape_family === 'both');
    const paygList = rComm.filter((p) => p.account_tier === 'payg');

    const overallFree = summarizeProvCell(nonPayg);
    if (overallFree.status === 'low_n' && nonPayg.length + rTickets.length >= 2 && overallFree.out + rTickets.length >= 2) {
      const combinedRate = overallFree.success / (nonPayg.length + rTickets.length);
      overallFree.status = combinedRate >= 0.34 ? 'waitable' : 'scarce';
    }

    const row = {
      region: reg,
      total: rComm.length,
      ticket_out_count: rTickets.length,
      free_overall: overallFree,
      free_arm: summarizeProvCell(freeArmList),
      free_amd: summarizeProvCell(freeAmdList),
      payg: summarizeProvCell(paygList),
    };
    regions.push(row);
    region_status_map[reg] = {
      free_status: overallFree.status,
      payg_status: row.payg.status,
      total: rComm.length + rTickets.length,
      free_success: overallFree.success,
      free_out: overallFree.out + rTickets.length,
    };
  }

  regions.sort((a, b) => b.total + b.ticket_out_count - (a.total + a.ticket_out_count) || a.region.localeCompare(b.region));

  const scarce_regions = regions
    .filter((r) => r.free_overall.status === 'scarce')
    .map((r) => r.region)
    .slice(0, 3);
  const available_regions = regions
    .filter((r) => {
      if (r.free_overall.status === 'available' || r.free_amd.status === 'available') return true;
      const allCell = summarizeProvCell(pool.filter((p) => p.region === r.region));
      return allCell.total >= 3 && allCell.instant / allCell.total >= 0.5 && allCell.out / allCell.total <= 0.35;
    })
    .map((r) => r.region)
    .slice(0, 3);

  const overallComm = summarizeProvCell(pool);

  return {
    total_records: provisions.length,
    community_records: pool.length,
    ticket_records: ticketAll.length,
    overall: overallComm,
    tier_comparison,
    scarce_regions,
    available_regions,
    regions,
    region_status_map,
  };
}

function computeQuickPicks(communityPosts, module4) {
  const evalCombo = (filterFn) => {
    const sub = communityPosts.filter(filterFn);
    const approved = sub.filter(isPassed).length;
    return {
      total: sub.length,
      approved,
      rate: sub.length ? round(approved / sub.length) : null,
    };
  };

  const comboCandidates = [
    {
      id: 'direct_credit',
      tags: ['direct', 'credit'],
      ...evalCombo((c) => c.proxy_used === false && c.card_type === 'credit'),
    },
    {
      id: 'geo_credit',
      tags: ['full_match', 'credit'],
      ...evalCombo((c) => c.geo_match === 'full_match' && c.card_type === 'credit'),
    },
    {
      id: 'direct_debit',
      tags: ['direct', 'debit'],
      ...evalCombo((c) => c.proxy_used === false && c.card_type === 'debit'),
    },
  ].filter((x) => x.total >= 5);

  comboCandidates.sort((a, b) => b.rate * Math.log2(b.total + 1) - a.rate * Math.log2(a.total + 1));
  const best_combo = comboCandidates[0] || null;
  const secondary_combo = comboCandidates.find((x) => x.id !== best_combo?.id) || null;

  const bankMap = new Map();
  for (const c of communityPosts) {
    if (!c.card_issuer || c.card_issuer === 'unknown' || c.card_issuer === 'other') continue;
    const isDirect = c.proxy_used === false;
    const isMatch = c.geo_match === 'full_match';
    const cur = bankMap.get(c.card_issuer) || {
      issuer: c.card_issuer,
      all_n: 0,
      all_pass: 0,
      clean_n: 0,
      clean_pass: 0,
    };
    cur.all_n += 1;
    if (isPassed(c)) cur.all_pass += 1;
    if (isDirect || isMatch) {
      cur.clean_n += 1;
      if (isPassed(c)) cur.clean_pass += 1;
    }
    bankMap.set(c.card_issuer, cur);
  }
  const top_banks = [...bankMap.values()]
    .filter((b) => b.clean_n >= 8 || b.all_n >= 15)
    .map((b) => ({
      issuer: b.issuer,
      clean_n: b.clean_n,
      clean_pass: b.clean_pass,
      clean_rate: b.clean_n ? round(b.clean_pass / b.clean_n) : null,
      all_n: b.all_n,
      all_pass: b.all_pass,
      all_rate: b.all_n ? round(b.all_pass / b.all_n) : null,
    }))
    .sort((a, b) => (b.clean_n >= 10 ? 1 : 0) - (a.clean_n >= 10 ? 1 : 0) || b.clean_n - a.clean_n || (b.clean_rate || 0) - (a.clean_rate || 0))
    .slice(0, 3);

  const slots = module4.time_of_day_bjt?.slots || [];
  const reliableSlots = slots.filter((s) => s.total >= 15);
  const best_time = [...reliableSlots].sort((a, b) => (b.rate || 0) - (a.rate || 0) || b.total - a.total)[0] || null;
  const worst_time = [...reliableSlots].sort((a, b) => (a.rate || 1) - (b.rate || 1) || b.total - a.total)[0] || null;

  const byRule = Object.fromEntries((module4.rules || []).map((r) => [r.id, r]));

  const worstProduct = [...(module4.card_products || [])]
    .filter((p) => p.total >= 3 && p.rate <= 0.35)
    .sort((a, b) => a.rate - b.rate || b.total - a.total)[0] || null;

  const worstIssuer = [...bankMap.values()]
    .filter((b) => b.all_n >= 4 && b.all_pass / b.all_n <= 0.25)
    .map((b) => ({ issuer: b.issuer, total: b.all_n, approved: b.all_pass, rate: round(b.all_pass / b.all_n) }))
    .sort((a, b) => a.rate - b.rate || b.total - a.total)[0] || null;

  return {
    recommended: {
      best_combo,
      secondary_combo,
      top_banks,
      best_time,
      worst_time,
      slots,
      cooldown: byRule.cooldown?.all || null,
      multi_try_share: module4.approved_retry_mix?.multi_try_share ?? null,
    },
    pitfalls: {
      worst_card: worstProduct
        ? { kind: 'product', code: worstProduct.product, total: worstProduct.total, approved: worstProduct.approved, rate: worstProduct.rate }
        : worstIssuer
          ? { kind: 'issuer', code: worstIssuer.issuer, total: worstIssuer.total, approved: worstIssuer.approved, rate: worstIssuer.rate }
          : null,
      rapid_retry: byRule.cooldown?.all || null,
      worst_time,
      slots,
      mismatch: byRule.geo_match?.all || null,
      proxy: byRule.no_proxy?.all || null,
    },
  };
}

export function buildInsights(cases, events, nowMs = Date.now(), provisions = []) {
  const allInitial = cases.filter((c) => isPassed(c) || c.outcome === 'rejected');
  const allPosts = allInitial.filter((c) => c.sample_tier !== 'comment');
  const communityAll = allInitial.filter((c) => !PURE_TICKET_PLATFORMS.has(c.source_platform));
  const communityPosts = communityAll.filter((c) => c.sample_tier !== 'comment');
  const communityComments = communityAll.filter((c) => c.sample_tier === 'comment');
  const ticketOnlyCount = allPosts.length - communityPosts.length;

  const commApproved = communityPosts.filter(isPassed).length;
  const commRejected = communityPosts.filter((c) => c.outcome === 'rejected').length;
  const commentApproved = communityComments.filter(isPassed).length;
  const commentRejected = communityComments.filter((c) => c.outcome === 'rejected').length;

  const latestCaseTs = communityAll.reduce((mx, c) => Math.max(mx, parseTs(c.posted_at)), 0);
  const anchorMs = latestCaseTs > 0 ? Math.min(nowMs, latestCaseTs + 3 * 86400000) : nowMs;

  const isColdStart =
    communityPosts.length < COLD_START_MIN_TOTAL ||
    commApproved < COLD_START_MIN_CLASS ||
    commRejected < COLD_START_MIN_CLASS;

  const module1 = computeModule1(communityPosts, communityComments, events, anchorMs, nowMs);
  const module2 = computeModule2(communityPosts, anchorMs);
  const module3 = computeModule3(allPosts, communityPosts);
  const module4 = computeModule4(communityPosts, anchorMs);
  const module5 = computeModule5(provisions, anchorMs);
  const quickPicks = computeQuickPicks(communityPosts, module4);

  const latestMonth = module1.monthly_trend[module1.monthly_trend.length - 1] || null;
  const prevMonth = module1.monthly_trend[module1.monthly_trend.length - 2] || null;

  return {
    generated_at: new Date(nowMs).toISOString(),
    version: '2.3.0',
    mode: isColdStart ? 'cold_start' : 'active',
    counts: {
      total_cases: cases.length,
      post_cases: cases.filter((c) => c.sample_tier !== 'comment').length,
      comment_cases: communityComments.length,
      initial_signup_cases: allInitial.length,
      community_cases: communityPosts.length,
      community_combined_cases: communityAll.length,
      ticket_only_cases: ticketOnlyCount,
      approved: commApproved,
      rejected: commRejected,
      comment_approved: commentApproved,
      comment_rejected: commentRejected,
      combined_approved: commApproved + commentApproved,
      combined_rejected: commRejected + commentRejected,
      all_rejected: allInitial.filter((c) => c.outcome === 'rejected').length,
      provision_cases: provisions.length,
      cold_start_target: COLD_START_MIN_TOTAL,
      cold_start_min_class: COLD_START_MIN_CLASS,
    },
    module1_radar: module1,
    module2_combos: module2,
    module3_clean_diff: module3,
    module4_rules: module4,
    module5_provisions: module5,
    quick_picks: quickPicks,
    report_context: {
      latest_month: latestMonth,
      prev_month: prevMonth,
      dual_rates: module1.dual_rates,
      followup_check: module1.followup_check,
      shifting_rules: module4.rules.filter((r) => r.status === 'shifting').map((r) => r.id),
      morning_dip_status: module4.time_of_day_bjt.morning_dip.status,
      provision_summary: {
        total_records: module5.total_records,
        free_success_rate: module5.tier_comparison.free.success_rate,
        free_n: module5.tier_comparison.free.total,
        payg_success_rate: module5.tier_comparison.payg.success_rate,
        payg_n: module5.tier_comparison.payg.total,
        scarce_regions: module5.scarce_regions,
        available_regions: module5.available_regions,
      },
      recent_events: module1.event_studies.slice(0, 4).map((e) => ({
        id: e.id,
        date: e.date,
        type: e.type,
        delta: e.delta,
        before_n: e.before_n,
        after_n: e.after_n,
      })),
    },
  };
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
  const checkOnly = process.argv.includes('--check');
  const { records } = loadRawCases(path.join(root, 'data'));
  const { records: provRecords } = loadRawProvisions(path.join(root, 'data'));
  const taxonomy = readJson(path.join(root, 'config', 'taxonomy.json'), {});
  const events = readJson(path.join(root, 'data', 'events.json'), []);

  const cases = validateAndNormalizeCases(records, taxonomy, { warnNewTerms: false });
  const provisions = validateAndNormalizeProvisions(provRecords);
  const insights = buildInsights(cases, events, Date.now(), provisions);

  if (!checkOnly) {
    fs.mkdirSync(publicDataDir, { recursive: true });
    fs.writeFileSync(path.join(publicDataDir, 'insights.json'), `${JSON.stringify(insights, null, 2)}\n`);
  }

  console.log(
    `OK: built insights (${insights.mode}, posts=${insights.counts.community_cases} [${insights.counts.approved} pass / ${insights.counts.rejected} fail], comments=${insights.counts.comment_cases}, provisions=${insights.counts.provision_cases}, tickets=${insights.counts.ticket_only_cases})${
      checkOnly ? ' (check only)' : ' -> public/data/insights.json'
    }`
  );
}
