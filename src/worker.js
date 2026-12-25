import keywordsConfig from '../config/keywords.json';

const KV_KEYS = {
  POSTS: 'inbox:posts',
  EVENTS: 'inbox:events',
  TG_CURSOR: 'cursor:tg',
  LAST_RUN: 'meta:last_run',
  LIKES: 'stats:likes',
};

const POST_RETENTION_MS = 7 * 24 * 60 * 60 * 1000;
const EVENT_RETENTION_MS = 14 * 24 * 60 * 60 * 1000;
const MAX_INBOX_POSTS = 200;
const MAX_INBOX_EVENTS = 100;
const MAX_TG_PAGES = 6;
const EXA_UTC_HOUR = 6;
const LIKE_IP_COOLDOWN_MS = 3000;
const likeRateMap = new Map();

function isSameOriginPost(request, url) {
  const origin = request.headers.get('origin');
  if (origin) {
    try {
      return new URL(origin).origin === url.origin;
    } catch {
      return false;
    }
  }
  const referer = request.headers.get('referer');
  if (referer) {
    try {
      return new URL(referer).origin === url.origin;
    } catch {
      return false;
    }
  }
  return false;
}

function checkLikeThrottle(request, nowMs = Date.now()) {
  const ip =
    request.headers.get('cf-connecting-ip') ||
    (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
    'unknown';
  const lastMs = likeRateMap.get(ip) || 0;
  if (nowMs - lastMs < LIKE_IP_COOLDOWN_MS) {
    return false;
  }
  if (likeRateMap.size > 500) {
    for (const [k, ts] of likeRateMap.entries()) {
      if (nowMs - ts > LIKE_IP_COOLDOWN_MS * 4) likeRateMap.delete(k);
    }
  }
  likeRateMap.set(ip, nowMs);
  return true;
}

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Compile keyword matchers from config/keywords.json:
 * - Always case-insensitive (/i)
 * - Short pure-ASCII acronyms (e.g. ABC, OCI) wrapped with (?<![a-z0-9])...(?![a-z0-9])
 *   so Chinese mixed text ("被abc了", "龟壳oci") matches while English words ("social") do not.
 */
export function compileTermRegex(term, maxShortLen = 4) {
  const escaped = escapeRegex(term.trim());
  const isShortAscii = /^[a-z0-9]+$/i.test(term.trim()) && term.trim().length <= maxShortLen;
  const pattern = isShortAscii ? `(?<![a-z0-9])${escaped}(?![a-z0-9])` : escaped;
  return new RegExp(pattern, 'i');
}

export function compileKeywordMatchers(cfg = keywordsConfig) {
  const maxShortLen = cfg?.matching?.short_ascii_max_len ?? 4;
  return {
    entities: (cfg.entities || []).map((t) => ({ term: t, re: compileTermRegex(t, maxShortLen) })),
    positive: (cfg.positive_actions || []).map((t) => ({ term: t, re: compileTermRegex(t, maxShortLen) })),
    negative: (cfg.negative_actions || []).map((t) => ({ term: t, re: compileTermRegex(t, maxShortLen) })),
    exclude: (cfg.exclude_noise || []).map((t) => ({ term: t, re: compileTermRegex(t, maxShortLen) })),
  };
}

export function matchPostText(text, matchers) {
  if (!text) return null;
  const hitEntities = matchers.entities.filter((m) => m.re.test(text)).map((m) => m.term);
  if (hitEntities.length === 0) return null;

  const hitPos = matchers.positive.filter((m) => m.re.test(text)).map((m) => m.term);
  const hitNeg = matchers.negative.filter((m) => m.re.test(text)).map((m) => m.term);
  if (hitPos.length === 0 && hitNeg.length === 0) return null;

  const hitExclude = matchers.exclude.filter((m) => m.re.test(text)).map((m) => m.term);
  if (hitExclude.length > 0) return null;

  return {
    entities: hitEntities,
    positive: hitPos,
    negative: hitNeg,
    signal: hitPos.length > 0 && hitNeg.length > 0 ? 'mixed' : hitPos.length > 0 ? 'positive' : 'negative',
  };
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#039;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function stripHtmlTags(html) {
  return decodeHtmlEntities(
    html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  );
}

/**
 * Lightweight parser for Telegram public web preview HTML (https://t.me/s/<channel>)
 * Designed to stay well under Cloudflare Workers Free 10ms CPU budget.
 */
export function parseTelegramHtml(html, channelId, platform) {
  const posts = [];
  const blocks = html.split('class="tgme_widget_message_wrap');
  for (let i = 1; i < blocks.length; i += 1) {
    const block = blocks[i];
    const postMatch = block.match(/data-post="([^"\/]+)\/(\d+)"/);
    if (!postMatch) continue;
    const msgId = Number(postMatch[2]);
    if (!Number.isFinite(msgId)) continue;

    const timeMatch = block.match(/datetime="([^"]+)"/);
    const publishedAt = timeMatch ? timeMatch[1] : new Date().toISOString();

    const textMatch = block.match(/class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/);
    const text = textMatch ? stripHtmlTags(textMatch[1]) : '';
    if (!text) continue;

    // Extract first external URL inside message if present (e.g. direct nodeseek/linux.do link)
    const extLinks = [];
    const hrefRe = /href="(https?:\/\/[^"]+)"/g;
    let m;
    while ((m = hrefRe.exec(block)) !== null) {
      const href = decodeHtmlEntities(m[1]);
      if (!href.includes('t.me/') && !href.includes('telegram.org')) {
        extLinks.push(href);
      }
    }

    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    const title = (lines[0] || text).slice(0, 120);

    posts.push({
      msg_id: msgId,
      channel: channelId,
      platform,
      tg_url: `https://t.me/${channelId}/${msgId}`,
      external_url: extLinks[0] || null,
      published_at: publishedAt,
      title,
      snippet: text.slice(0, 420),
    });
  }
  return posts.sort((a, b) => a.msg_id - b.msg_id);
}

async function fetchTelegramChannel(channel, lastCursorId, matchers) {
  const collected = [];
  let maxSeenId = Number(lastCursorId) || 0;
  let nextBefore = null;

  // Fetch up to 6 pages (~120 messages) per channel per 30m window to avoid skipping busy-hour bursts
  for (let page = 0; page < MAX_TG_PAGES; page += 1) {
    const targetUrl = nextBefore ? `${channel.url}?before=${nextBefore}` : channel.url;
    const resp = await fetch(targetUrl, {
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; OracleFreeTracker/2.0)',
        'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8',
      },
    });
    if (!resp.ok) break;
    const html = await resp.text();
    const parsed = parseTelegramHtml(html, channel.id, channel.platform);
    if (parsed.length === 0) break;

    let reachedCursor = false;
    for (const p of parsed) {
      if (p.msg_id > maxSeenId) maxSeenId = p.msg_id;
      if (lastCursorId && p.msg_id <= lastCursorId) {
        reachedCursor = true;
        continue;
      }
      const hit = matchPostText(p.snippet, matchers);
      if (hit) {
        collected.push({
          id: `${channel.id}:${p.msg_id}`,
          channel: channel.id,
          platform: channel.platform,
          url: p.external_url || p.tg_url,
          tg_url: p.tg_url,
          published_at: p.published_at,
          collected_at: new Date().toISOString(),
          title: p.title,
          snippet: p.snippet,
          matched: hit,
        });
      }
    }

    if (reachedCursor || (!lastCursorId && page >= 1)) {
      // On first cold run without cursor, scan the latest 2 pages (~40 posts) without deep backlog
      break;
    }
    const minIdOnPage = parsed[0]?.msg_id;
    if (!minIdOnPage || (lastCursorId && minIdOnPage <= lastCursorId)) break;
    nextBefore = minIdOnPage;
  }

  return { collected, maxSeenId };
}

async function fetchExaEvents(apiKey, now) {
  if (!apiKey) return [];
  const queries = keywordsConfig.exa_event_queries || [];
  const startDate = new Date(now.getTime() - 72 * 60 * 60 * 1000).toISOString();
  const results = [];

  for (const entry of queries) {
    const cfg = typeof entry === 'string' ? { query: entry } : entry;
    if (!cfg || !cfg.query) continue;

    // Exa API forbids sending both includeDomains and excludeDomains together
    const payload = {
      query: cfg.query,
      type: 'fast',
      numResults: cfg.numResults || 4,
      startPublishedDate: startDate,
      contents: {
        highlights: { numSentences: 2 },
      },
    };
    if (Array.isArray(cfg.includeDomains) && cfg.includeDomains.length > 0) {
      payload.includeDomains = cfg.includeDomains;
    } else if (Array.isArray(cfg.excludeDomains) && cfg.excludeDomains.length > 0) {
      payload.excludeDomains = cfg.excludeDomains;
    }

    const resp = await fetch('https://api.exa.ai/search', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
      },
      body: JSON.stringify(payload),
    });
    if (!resp.ok) continue;
    const json = await resp.json();
    const items = Array.isArray(json.results) ? json.results : [];
    for (const item of items) {
      if (!item.url) continue;
      // Exclude individual Customer Connect support tickets from official event feed
      if (/community\.oracle\.com/i.test(item.url)) continue;
      results.push({
        id: item.id || item.url,
        url: item.url,
        title: (item.title || '').slice(0, 160),
        published_at: item.publishedDate || now.toISOString(),
        collected_at: now.toISOString(),
        query: cfg.query,
        snippet: Array.isArray(item.highlights) ? item.highlights.join(' ').slice(0, 360) : '',
      });
    }
  }
  return results;
}

function normUrlKey(raw) {
  return String(raw || '').trim().toLowerCase().replace(/\/+$/, '');
}

function canonicalThreadKey(raw) {
  const s = String(raw || '');
  let m = s.match(/linux\.do\/t\/(?:[^/]+\/)?(\d+)/i);
  if (m) return `linuxdo:${m[1]}`;
  m = s.match(/nodeseek\.com\/post-(\d+)/i);
  if (m) return `nodeseek:${m[1]}`;
  m = s.match(/nodeloc\.com\/(?:[a-z-]+\/)?[td]\/(\d+)/i);
  if (m) return `nodeloc:${m[1]}`;
  m = s.match(/v2ex\.com\/t\/(\d+)/i);
  if (m) return `v2ex:${m[1]}`;
  m = s.match(/community\.oracle\.com\/[^/]+\/discussion\/(\d+)/i);
  if (m) return `oracle_cc:${m[1]}`;
  return normUrlKey(s);
}

async function loadIngestedSets(env, origin) {
  const caseUrls = new Set();
  const caseThreads = new Set();
  const eventUrls = new Set();
  if (!env.ASSETS) return { caseUrls, caseThreads, eventUrls };

  const readAssetJson = async (assetPath) => {
    try {
      const resp = await env.ASSETS.fetch(new Request(new URL(assetPath, origin).toString(), { method: 'GET' }));
      if (!resp.ok) return [];
      const data = await resp.json();
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  };

  const [caseIndex, eventsList] = await Promise.all([
    readAssetJson('/data/case-index.json'),
    readAssetJson('/data/events.json'),
  ]);

  for (const c of caseIndex) {
    if (!c?.source_url) continue;
    caseUrls.add(normUrlKey(c.source_url));
    caseThreads.add(canonicalThreadKey(c.source_url));
  }
  for (const e of eventsList) {
    if (!e?.source_url) continue;
    eventUrls.add(normUrlKey(e.source_url));
  }
  return { caseUrls, caseThreads, eventUrls };
}

function mergeAndTrim(existing, incoming, retentionMs, maxItems, nowMs) {
  const byKey = new Map();
  for (const item of existing) {
    const ts = Date.parse(item.collected_at || item.published_at || 0) || nowMs;
    if (nowMs - ts <= retentionMs) {
      byKey.set(item.url || item.id, item);
    }
  }
  let added = 0;
  for (const item of incoming) {
    const k = item.url || item.id;
    if (!byKey.has(k)) {
      byKey.set(k, item);
      added += 1;
    }
  }
  const merged = [...byKey.values()]
    .sort((a, b) => (Date.parse(b.published_at || b.collected_at) || 0) - (Date.parse(a.published_at || a.collected_at) || 0))
    .slice(0, maxItems);
  return { merged, added };
}

async function runScheduledIngest(env, now = new Date()) {
  if (!env.INBOX_KV) {
    return { skipped: true, reason: 'INBOX_KV_NOT_BOUND' };
  }

  const nowMs = now.getTime();
  const matchers = compileKeywordMatchers(keywordsConfig);
  const channels = keywordsConfig.telegram_channels || [];

  const cursorRaw = await env.INBOX_KV.get(KV_KEYS.TG_CURSOR, 'json');
  const cursors = cursorRaw && typeof cursorRaw === 'object' ? { ...cursorRaw } : {};
  let cursorChanged = false;
  const newPosts = [];

  for (const ch of channels) {
    try {
      const prevId = Number(cursors[ch.id]) || 0;
      const { collected, maxSeenId } = await fetchTelegramChannel(ch, prevId, matchers);
      if (maxSeenId > prevId) {
        cursors[ch.id] = maxSeenId;
        cursorChanged = true;
      }
      newPosts.push(...collected);
    } catch {
      // Isolate channel failures so one unreachable channel does not block others
    }
  }

  let postsAdded = 0;
  if (newPosts.length > 0) {
    const existingPosts = (await env.INBOX_KV.get(KV_KEYS.POSTS, 'json')) || [];
    const { merged, added } = mergeAndTrim(existingPosts, newPosts, POST_RETENTION_MS, MAX_INBOX_POSTS, nowMs);
    postsAdded = added;
    if (added > 0) {
      await env.INBOX_KV.put(KV_KEYS.POSTS, JSON.stringify(merged));
    }
  }

  if (cursorChanged) {
    await env.INBOX_KV.put(KV_KEYS.TG_CURSOR, JSON.stringify(cursors));
  }

  // Daily Exa external-event fetch at 06:00 UTC window (reusing the single */30 Cron Trigger)
  let eventsAdded = 0;
  const isExaWindow = now.getUTCHours() === EXA_UTC_HOUR && now.getUTCMinutes() < 30;
  if (isExaWindow && env.EXA_API_KEY) {
    try {
      const incomingEvents = await fetchExaEvents(env.EXA_API_KEY, now);
      if (incomingEvents.length > 0) {
        const existingEvents = (await env.INBOX_KV.get(KV_KEYS.EVENTS, 'json')) || [];
        const { merged, added } = mergeAndTrim(existingEvents, incomingEvents, EVENT_RETENTION_MS, MAX_INBOX_EVENTS, nowMs);
        eventsAdded = added;
        if (added > 0) {
          await env.INBOX_KV.put(KV_KEYS.EVENTS, JSON.stringify(merged));
        }
      }
    } catch {
      // Keep cron resilient if Exa temporarily errors
    }
  }

  if (postsAdded > 0 || eventsAdded > 0 || isExaWindow) {
    await env.INBOX_KV.put(
      KV_KEYS.LAST_RUN,
      JSON.stringify({
        ran_at: now.toISOString(),
        posts_added: postsAdded,
        events_added: eventsAdded,
        exa_ran: isExaWindow && Boolean(env.EXA_API_KEY),
      })
    );
  }

  return { ok: true, posts_added: postsAdded, events_added: eventsAdded, cursor_changed: cursorChanged };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/health') {
      return jsonResponse(
        {
          ok: true,
          service: 'oracle-free-tracker',
          version: '2.2.0',
          kv_bound: Boolean(env.INBOX_KV),
          exa_configured: Boolean(env.EXA_API_KEY),
          timestamp: new Date().toISOString(),
        },
        200,
        'no-store'
      );
    }

    if (url.pathname === '/api/cases') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return jsonResponse({ error: 'Method Not Allowed' }, 405, 'no-store');
      }
      const idsOnly = url.searchParams.get('ids') === '1' || url.searchParams.get('format') === 'ids';
      const daysParam = Number(url.searchParams.get('days'));
      const assetPath = idsOnly ? '/data/case-index.json' : '/data/cases.json';

      let list = [];
      try {
        const assetResp = await env.ASSETS.fetch(new Request(new URL(assetPath, url.origin).toString(), { method: 'GET' }));
        if (assetResp.ok) {
          const parsed = await assetResp.json();
          if (Array.isArray(parsed)) list = parsed;
        }
      } catch {
        list = [];
      }

      const totalCount = list.length;
      if (Number.isFinite(daysParam) && daysParam > 0) {
        const cutoffMs = Date.now() - daysParam * 86400000;
        list = list.filter((item) => (Date.parse(item.posted_at) || 0) >= cutoffMs);
      }

      if (idsOnly) {
        return jsonResponse(
          {
            source: 'assets-sharded',
            count: list.length,
            total_count: totalCount,
            days: Number.isFinite(daysParam) && daysParam > 0 ? daysParam : null,
            updated_at: new Date().toISOString(),
            items: list,
          },
          200,
          'no-store'
        );
      }

      return jsonResponse({
        source: 'assets-sharded',
        count: list.length,
        total_count: totalCount,
        updated_at: new Date().toISOString(),
        cases: list,
      });
    }

    if (url.pathname === '/api/likes') {
      if (request.method === 'GET' || request.method === 'HEAD') {
        if (!env.INBOX_KV) {
          return jsonResponse({ ok: true, kv_bound: false, count: 0 }, 200, 'no-store');
        }
        const saved = await env.INBOX_KV.get(KV_KEYS.LIKES, 'json');
        const count = Number.isFinite(Number(saved?.count)) ? Number(saved.count) : 0;
        return jsonResponse({ ok: true, kv_bound: true, count }, 200, 'no-store');
      }
      if (request.method === 'POST') {
        if (!isSameOriginPost(request, url)) {
          return jsonResponse({ ok: false, error: 'Forbidden: cross-origin or missing origin' }, 403, 'no-store');
        }
        const ct = (request.headers.get('content-type') || '').toLowerCase();
        if (ct && !ct.includes('application/json') && !ct.includes('text/plain')) {
          return jsonResponse({ ok: false, error: 'Unsupported Media Type' }, 415, 'no-store');
        }
        if (!checkLikeThrottle(request)) {
          return jsonResponse({ ok: false, error: 'Too Many Requests' }, 429, 'no-store');
        }
        let delta = 1;
        try {
          const body = await request.json();
          const parsed = Math.floor(Number(body?.delta ?? 1));
          if (Number.isFinite(parsed)) delta = Math.max(1, Math.min(50, parsed));
        } catch {
          delta = 1;
        }
        if (!env.INBOX_KV) {
          return jsonResponse({ ok: true, kv_bound: false, added: delta, count: delta }, 200, 'no-store');
        }
        const saved = await env.INBOX_KV.get(KV_KEYS.LIKES, 'json');
        const prev = Number.isFinite(Number(saved?.count)) ? Number(saved.count) : 0;
        const next = prev + delta;
        await env.INBOX_KV.put(
          KV_KEYS.LIKES,
          JSON.stringify({ count: next, updated_at: new Date().toISOString() })
        );
        return jsonResponse({ ok: true, kv_bound: true, added: delta, count: next }, 200, 'no-store');
      }
      return jsonResponse({ error: 'Method Not Allowed' }, 405, 'no-store');
    }

    if (url.pathname === '/api/inbox') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return jsonResponse({ error: 'Method Not Allowed' }, 405, 'no-store');
      }
      if (!env.INBOX_KV) {
        return jsonResponse(
          {
            ok: true,
            kv_bound: false,
            hint: 'Bind Cloudflare Free KV namespace as INBOX_KV in wrangler.toml to activate staging inbox.',
            tg_cursors: {},
            posts_count: 0,
            events_count: 0,
            posts: [],
            events: [],
          },
          200,
          'no-store'
        );
      }

      const sinceParam = url.searchParams.get('since');
      const sinceMs = sinceParam ? Date.parse(sinceParam) : 0;
      const pendingOnly =
        url.searchParams.get('pending') === '1' || url.searchParams.get('unprocessed') === '1';

      const [postsRaw, eventsRaw, lastRun, tgCursors, ingested] = await Promise.all([
        env.INBOX_KV.get(KV_KEYS.POSTS, 'json'),
        env.INBOX_KV.get(KV_KEYS.EVENTS, 'json'),
        env.INBOX_KV.get(KV_KEYS.LAST_RUN, 'json'),
        env.INBOX_KV.get(KV_KEYS.TG_CURSOR, 'json'),
        loadIngestedSets(env, url.origin),
      ]);

      const filterSince = (list) => {
        const arr = Array.isArray(list) ? list : [];
        if (!sinceMs || Number.isNaN(sinceMs)) return arr;
        return arr.filter((item) => (Date.parse(item.collected_at || item.published_at) || 0) >= sinceMs);
      };

      const taggedPosts = filterSince(postsRaw).map((item) => {
        const isIngested =
          ingested.caseUrls.has(normUrlKey(item.url)) ||
          ingested.caseThreads.has(canonicalThreadKey(item.url));
        return { ...item, ingested: isIngested };
      });
      const taggedEvents = filterSince(eventsRaw).map((item) => ({
        ...item,
        ingested: ingested.eventUrls.has(normUrlKey(item.url)),
      }));

      const pendingPostsCount = taggedPosts.filter((p) => !p.ingested).length;
      const pendingEventsCount = taggedEvents.filter((e) => !e.ingested).length;
      const posts = pendingOnly ? taggedPosts.filter((p) => !p.ingested) : taggedPosts;
      const events = pendingOnly ? taggedEvents.filter((e) => !e.ingested) : taggedEvents;

      return jsonResponse(
        {
          ok: true,
          kv_bound: true,
          pending_only: pendingOnly,
          last_run: lastRun || null,
          tg_cursors: tgCursors && typeof tgCursors === 'object' ? tgCursors : {},
          posts_count: posts.length,
          pending_posts_count: pendingPostsCount,
          events_count: events.length,
          pending_events_count: pendingEventsCount,
          posts,
          events,
        },
        200,
        'no-store'
      );
    }

    return env.ASSETS.fetch(request);
  },

  async scheduled(controller, env, ctx) {
    const now = controller?.scheduledTime ? new Date(controller.scheduledTime) : new Date();
    ctx.waitUntil(runScheduledIngest(env, now));
  },
};

function jsonResponse(payload, status = 200, cacheControl = 'public, max-age=300') {
  return new Response(JSON.stringify(payload, null, 2), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': cacheControl,
    },
  });
}
