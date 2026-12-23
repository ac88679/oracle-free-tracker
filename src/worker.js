import casesData from '../data/cases.json';

/**
 * Cloudflare Worker entrypoint:
 * - Serves static assets from ./public via ASSETS binding
 * - Exposes lightweight read-only /api/cases endpoint backed directly by data/cases.json
 * - Includes an optional D1 adapter stub for future growth
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/cases') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
          status: 405,
          headers: { 'content-type': 'application/json; charset=utf-8' },
        });
      }

      // 如未来启用 Cloudflare D1（在 wrangler.toml 中取消 [[d1_databases]] 注释）：
      // if (env.DB) {
      //   const { results } = await env.DB.prepare(
      //     'SELECT * FROM cases ORDER BY posted_at DESC'
      //   ).all();
      //   return jsonResponse({ source: 'd1', count: results.length, cases: results });
      // }

      const cases = Array.isArray(casesData) ? casesData : [];
      return jsonResponse({
        source: 'git-json',
        count: cases.length,
        updated_at: new Date().toISOString(),
        cases,
      });
    }

    if (url.pathname === '/api/health') {
      return jsonResponse({ ok: true, service: 'oracle-free-tracker' });
    }

    return env.ASSETS.fetch(request);
  },
};

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload, null, 2), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  });
}
