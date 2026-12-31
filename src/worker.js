import keywordsConfig from '../config/keywords.json';

const KV_KEYS = {
  POSTS: 'inbox:posts',
  EVENTS: 'inbox:events',
  DRAFTS: 'inbox:drafts',
  TG_CURSOR: 'cursor:tg',
  LAST_RUN: 'meta:last_run',
  LIKES: 'stats:likes',
};

const GEMMA_MODEL = '@cf/google/gemma-4-26b-a4b-it';
const POST_RETENTION_MS = 7 * 24 * 60 * 60 * 1000;
const EVENT_RETENTION_MS = 14 * 24 * 60 * 60 * 1000;
const DRAFT_RETENTION_MS = 14 * 24 * 60 * 60 * 1000;
const FIRST_ENRICH_DELAY_MS = 2 * 60 * 60 * 1000;
const SECOND_ENRICH_AGE_MS = 14 * 60 * 60 * 1000;
const SECOND_ENRICH_GAP_MS = 10 * 60 * 60 * 1000;
const MAX_ENRICH_PER_TICK = 2;
const MAX_IMAGES_PER_POST = 2;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_INBOX_POSTS = 220;
const MAX_INBOX_EVENTS = 100;
const MAX_TG_PAGES = 6;
const EXA_EVENT_UTC_HOUR = 2; // 10:00 BJT
const EXA_COMMUNITY_UTC_HOURS = [2, 14]; // 10:00 & 22:00 BJT (morning + evening)
const LIKE_IP_COOLDOWN_MS = 3000;
const likeRateMap = new Map();

const REGION_ALIASES = [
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
  [/eu-paris|paris|france|巴黎|法国/i, 'Paris'],
  [/eu-marseille|marseille|马赛/i, 'Marseille'],
  [/uk-london|uk-south|london|伦敦|英国/i, 'London'],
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

export function normalizeRegionName(raw) {
  if (!raw || typeof raw !== 'string') return 'unknown';
  const s = raw.trim();
  if (!s || /^(unknown|未提|未知|none|null|-)$/i.test(s)) return 'unknown';
  for (const [re, canonical] of REGION_ALIASES) {
    if (re.test(s)) return canonical;
  }
  return s.length <= 28 ? s : 'unknown';
}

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

const TRADE_CHU_EXCLUDE_RE = /^出(?:号|龟壳|甲骨文|乌龟|一个|个)$/;

export function compileTermRegex(term, maxShortLen = 4, { isExclude = false } = {}) {
  const trimmed = term.trim();
  const escaped = escapeRegex(trimmed);
  const isShortAscii = /^[a-z0-9]+$/i.test(trimmed) && trimmed.length <= maxShortLen;
  let pattern = isShortAscii ? `(?<![a-z0-9])${escaped}(?![a-z0-9])` : escaped;
  // Prevent verb-complement phrases like "开出甲骨文" / "开不出龟壳" / "刷出号" from colliding with trade terms "出甲骨文" / "出号"
  if (isExclude && TRADE_CHU_EXCLUDE_RE.test(trimmed)) {
    pattern = `(?<![开不没刷抢撬翘敲搞弄])${pattern}`;
  }
  return new RegExp(pattern, 'i');
}

export function compileKeywordMatchers(cfg = keywordsConfig) {
  const maxShortLen = cfg?.matching?.short_ascii_max_len ?? 4;
  const compileList = (arr, opts) => (arr || []).map((t) => ({ term: t, re: compileTermRegex(t, maxShortLen, opts) }));
  return {
    entities: compileList(cfg.entities),
    positive: compileList(cfg.positive_actions),
    negative: compileList(cfg.negative_actions),
    exclude: compileList(cfg.exclude_noise, { isExclude: true }),
    provPositive: compileList(cfg.provision_positive),
    provNegative: compileList(cfg.provision_negative),
    provContext: compileList(cfg.provision_context),
    provExclude: compileList(cfg.provision_exclude, { isExclude: true }),
  };
}

const TRADE_PREFIX_RE = /^\s*(?:【|\[\s*)?(?:出|收|卖|求购|转让|拼车|合租)(?:】|\]|\s+|$)/;

export function matchPostText(text, matchers) {
  if (!text) return null;
  if (TRADE_PREFIX_RE.test(text)) return null;
  const hitEntities = matchers.entities.filter((m) => m.re.test(text)).map((m) => m.term);
  if (hitEntities.length === 0) return null;

  const hitPos = matchers.positive.filter((m) => m.re.test(text)).map((m) => m.term);
  const hitNeg = matchers.negative.filter((m) => m.re.test(text)).map((m) => m.term);
  const hitExclude = matchers.exclude.filter((m) => m.re.test(text)).map((m) => m.term);
  const isSignup = (hitPos.length > 0 || hitNeg.length > 0) && hitExclude.length === 0;

  const hitProvPos = (matchers.provPositive || []).filter((m) => m.re.test(text)).map((m) => m.term);
  const hitProvNeg = (matchers.provNegative || []).filter((m) => m.re.test(text)).map((m) => m.term);
  const hitProvCtx = (matchers.provContext || []).filter((m) => m.re.test(text)).map((m) => m.term);
  const hitProvExcl = (matchers.provExclude || []).filter((m) => m.re.test(text)).map((m) => m.term);
  const isProvision =
    (hitProvPos.length > 0 || hitProvNeg.length > 0 || (hitProvCtx.length > 0 && (hitPos.length > 0 || hitNeg.length > 0))) &&
    hitProvExcl.length === 0;

  if (!isSignup && !isProvision) return null;

  const category = isSignup && isProvision ? 'both' : isSignup ? 'signup' : 'provision';
  const allPos = [...new Set([...hitPos, ...hitProvPos])];
  const allNeg = [...new Set([...hitNeg, ...hitProvNeg])];

  return {
    category,
    entities: hitEntities,
    positive: hitPos,
    negative: hitNeg,
    prov_positive: hitProvPos,
    prov_negative: hitProvNeg,
    signal: allPos.length > 0 && allNeg.length > 0 ? 'mixed' : allPos.length > 0 ? 'positive' : 'negative',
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

export function normalizeThreadUrl(rawUrl) {
  const s = String(rawUrl || '').trim();
  const ld = s.match(/^(https?:\/\/linux\.do\/t\/(?:topic\/)?\d+)(?:\/\d+)?/i);
  if (ld) return `${ld[1]}/1`;
  const ns = s.match(/^(https?:\/\/(?:www\.)?nodeseek\.com\/post-\d+)-\d+/i);
  if (ns) return `${ns[1]}-1`;
  const rd = s.match(/^(https?:\/\/(?:www\.|old\.)?reddit\.com\/r\/[^/]+\/comments\/[a-z0-9]+(?:\/[^/?#]+)?)/i);
  if (rd) return rd[1].replace(/^https?:\/\/old\.reddit\.com/i, 'https://www.reddit.com');
  return s;
}

export function filterThreadImages(platform, text, primaryImage, extraImageLinks = []) {
  const rawList = [...new Set([primaryImage, ...(extraImageLinks || [])].filter(Boolean))];
  const hasInlineImgCue = /(?:image\s+\d+\s*[×x]\s*\d+|IMG_\d+|paste-|\.(?:png|jpe?g|webp)|\b\d+\s*KB\b)/i.test(text || '');
  const byHash = new Map();
  const ordered = [];

  for (const url of rawList) {
    if (!/^https?:\/\//i.test(url)) continue;
    if (/favicon|avatar|user_avatar|letter_avatar|emoji|sticker|\/static\/image\/|site-logo/i.test(url)) {
      continue;
    }
    // Avoid Discourse auto-generated OpenGraph title card when post body has no inline image
    if (platform === 'linuxdo' && url === primaryImage && !hasInlineImgCue) {
      continue;
    }
    const hashM = url.match(/\/([0-9a-f]{40})(?:_2_(\d+)x(\d+))?\.(?:png|jpe?g|webp)/i);
    if (hashM) {
      const hash = hashM[1].toLowerCase();
      const area = hashM[2] && hashM[3] ? Number(hashM[2]) * Number(hashM[3]) : 9_999_999;
      const prev = byHash.get(hash);
      if (!prev || area > prev.area) {
        byHash.set(hash, { url, area });
      }
    } else {
      ordered.push(url);
    }
  }

  const deduped = [...[...byHash.values()].map((x) => x.url), ...ordered];
  return deduped.slice(0, MAX_IMAGES_PER_POST);
}

function estimateReplyCount(platform, text) {
  if (!text) return 0;
  if (platform === 'linuxdo') {
    const m = [...text.matchAll(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},\s+202\d,\s+\d{1,2}:\d{2}[ap]m\s+(\d+)\b/gi)];
    return Math.max(0, m.length - 1);
  }
  const m = [...text.matchAll(/\s#(\d+)\b/g)].map((x) => Number(x[1])).filter((n) => n >= 1 && n <= 100);
  return new Set(m).size;
}

function arrayBufferToBase64(buf) {
  const bytes = new Uint8Array(buf);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function extractFirstJsonObject(raw) {
  if (!raw) return null;
  if (typeof raw === 'object') return raw;
  const cleaned = String(raw)
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/i, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
}

async function runGemmaJson(env, messages, maxTokens = 1100) {
  if (!env.AI) return null;
  const res = await env.AI.run(GEMMA_MODEL, {
    messages,
    max_tokens: maxTokens,
    temperature: 0,
    chat_template_kwargs: { enable_thinking: false },
  });
  const content =
    typeof res?.response === 'string'
      ? res.response
      : res?.choices?.[0]?.message?.content || res?.response || null;
  return extractFirstJsonObject(content);
}

export function normalizeAuthorKey(platform, rawAuthor) {
  const s = String(rawAuthor || '')
    .replace(/楼主$/g, '')
    .trim();
  if (!s || /^unknown$/i.test(s)) return null;
  const handle = s.split(/\s*\(/)[0].trim().replace(/^@/, '').toLowerCase();
  if (!handle) return null;
  return `${platform}:${handle}`;
}

export function isConcreteProvisionRecord(p) {
  if (!p || typeof p !== 'object') return false;
  const outcome = p.provision_outcome || p.outcome;
  if (!['instant_success', 'script_success', 'out_of_capacity'].includes(outcome)) {
    return false;
  }
  const summary = `${p.quote || ''} ${p.raw_summary || ''}`;
  const isOut = outcome === 'out_of_capacity';
  const hasRegion = Boolean(p.region && normalizeRegionName(p.region) !== 'unknown');
  const hasShape = p.shape_family === 'arm_a1' || p.shape_family === 'amd_micro' || p.shape_family === 'both';
  const hasSpec = Boolean(p.spec_label && p.spec_label !== 'unknown' && /\d+\s*[cuh+-]\s*\d+/i.test(p.spec_label));

  // Reject pure account-upgrade / preauth / usage-Q&A summaries that mention no VM launch or capacity event
  const hasLaunchOrCapVerb =
    /(抢到|抢机|枪机|没抢到|抢不到|开机|开出|开出来|开不了|开不出|直开|秒开|手开|蹲到|刷到|刷出|无资源|没资源|容量不足|没容量|无容量|没机器|没货|无货|补货|放货|out of.*capacity|no capacity|snagged|launched|provisioned)/i.test(
      summary
    );
  const looksLikeAccountUpgradeOnly =
    /(账号升级|升级成功|预授权|扣款|退回|秒退|注册第二台|成功注册)/i.test(summary) && !hasLaunchOrCapVerb;
  const looksLikeUsageQuestion = /(已有.*询问用途|拿来干啥|干什么用|做什么用|怎么玩|吃灰)/i.test(summary) && !hasLaunchOrCapVerb;
  if (looksLikeAccountUpgradeOnly || looksLikeUsageQuestion) {
    return false;
  }

  // Empty-attribute instant_success (unknown region/shape/spec AND no concrete VM launch verb) is usually a misclassified signup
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

  return isOut || hasShape || hasSpec || hasLaunchOrCapVerb;
}

const THREAD_EXTRACT_PROMPT = `你是严格的数据提取器。请分析下方甲骨文云(OCI)论坛帖子全文（含楼主1楼与评论区），输出紧凑单行纯 JSON（不要换行缩进，不要 markdown 代码块）。
严格区分两类事，先判类型再提取字段：
1) 账号注册过审（op_case 与 kind="signup_try"）：仅记录针对 Oracle Cloud（OCI / 甲骨文云）本身的注册表单、绑卡预授权、通过下号或触发 ABC/多账号被拒。严禁把其他平台（如学生认证/学生证、GitHub、Gemini、Claude、AWS 等）的通过或失败张冠李戴为甲骨文结果；若原帖主题是其他平台仅顺嘴吐槽甲骨文，op_case.is_signup_case 填 false。纯讨论开机/无资源的老号帖 op_case.is_signup_case 也填 false（此时 op_case 只留 is_signup_case/author/outcome/home_region/raw_summary 即可）。
2) 开机开实例（kind="vm_launch"）：仅记录本次实际创建/直开/挂脚本抢购 VPS 实例（ARM A1.Flex / 2C12G / 4C24G 或 AMD E2.1.Micro / 1C1G）成功或报容量不足无资源。严禁把以下情况标成 vm_launch：① 单纯注册过审或下第二台账号；② 账号升级 PAYG 成功或预授权扣款退款；③ 早已持有旧机器仅询问用途/测速留档/探针玩法。同时严禁把已过审号抢机失败标成 signup_try！

提取规则：
- op_case：合并【楼主1楼 + 楼主在评论区的所有后续自回】补全字段。home_region 必须与正文明确写出的主区域严格一致（如“大阪”填 Osaka、“东京”填 Tokyo，绝不张冠李戴）；未提及一律填 "unknown" 或 null，绝不脑补。
- floor_events：只输出有明确结果的楼层（跳过纯提问/羡慕/玩梗/无结果楼层，绝不输出 kind="other"），最多 15 条；每条只保留该 kind 所需字段（省略无关或 unknown 字段以节省长度）：
  * kind="signup_try"（仅非楼主且近期/今日亲自尝试注册并有通过或失败结果，识别反话如“又浪费5分钟”=rejected/ABC；剔除已过审号讨论抢机）：{"floor":2,"author":"","kind":"signup_try","signup_outcome":"approved|rejected","error_code":"ABC|multi_account|无","card_issuer":"...","proxy_used":null,"cooldown_mentioned":"...","raw_summary":"30字内摘要"}
  * kind="vm_launch"（1楼或评论明确创建/抢购实例成功或无容量；明确未升级填"free"，明确已升级/PAYG填"payg"，未提省略）：{"floor":1,"author":"","kind":"vm_launch","region":"英文区域名","account_tier":"free|payg","shape_family":"arm_a1|amd_micro|both","spec_label":"4C24G|2C12G|1C1G","provision_outcome":"instant_success|script_success|out_of_capacity","wait_bucket":"instant|hours|1_to_3d|4_to_7d|over_7d","method":"manual|script","raw_summary":"30字内摘要"}

op_case Schema:
{"op_case":{"is_signup_case":true,"author":"","outcome":"approved|upgraded_payg|rejected|unknown","home_region":"英文区域名或unknown","proxy_used":null,"ip_type":"direct|mobile|residential|datacenter|unknown","card_type":"credit|debit|virtual|unknown","card_brand":"Visa|Mastercard|Amex|UnionPay|JCB|unknown","card_region":"CN|US|HK|SG|UK|unknown","card_issuer":"银行名或unknown","card_product":"如boc_2233/cmb_allcurrency/hsbc_hk_blue或unknown","email_type":"qq|163|gmail|outlook|icloud|custom|edu|unknown","geo_match":"full_match|partial|mismatch|unknown","preauth_status":"passed_refunded|charged_then_abc|no_charge_abc|bank_declined|unknown","preauth_note":"未提","failure_stage":"none|email_or_form|card_verify|final_abc|unknown","error_code":"ABC|transaction_declined|multi_account|无|未提","attempt_bucket":"first|2_to_3|4_plus|multiple_unspecified|unknown","cooldown_mentioned":"none_rapid|within_24h|1_to_3d|4_to_7d|over_7d|unknown","is_realtime_post":true,"used_op_reply":false,"arm_a1_note":"未提","info_fill_notes":"未提","key_tips":"未提","raw_summary":"一句话客观中文摘要"},"floor_events":[]}

帖子全文：
`;

export function routeFloorEvents(parsed) {
  const commentItems = [];
  const provItems = [];
  if (Array.isArray(parsed?.floor_events)) {
    for (const ev of parsed.floor_events) {
      if (!ev || typeof ev !== 'object') continue;
      if (ev.kind === 'signup_try') {
        const out = ev.signup_outcome || ev.outcome;
        if (['approved', 'rejected'].includes(out)) {
          commentItems.push({ ...ev, outcome: out });
        }
      } else if (ev.kind === 'vm_launch') {
        if (isConcreteProvisionRecord(ev)) {
          provItems.push(ev);
        }
      }
    }
  }
  if (Array.isArray(parsed?.comment_samples)) {
    for (const c of parsed.comment_samples) {
      if (c && (!c.kind || c.kind === 'signup_try') && ['approved', 'rejected'].includes(c.outcome || c.signup_outcome)) {
        commentItems.push({ ...c, outcome: c.outcome || c.signup_outcome });
      }
    }
  }
  if (Array.isArray(parsed?.provisions)) {
    for (const p of parsed.provisions) {
      if (isConcreteProvisionRecord(p)) provItems.push(p);
    }
  }
  return { commentItems, provItems };
}

const VLM_IMAGE_PROMPT = `提取Oracle Cloud截图中的肉眼清晰可读硬事实，输出纯JSON（未清晰出现一律填"unknown"或null，严禁猜测马赛克或通用加载页）：
{"image_type":"oci_console|grab_notification|bank_card_or_sms|signup_spinner|welcome_email|error_popup|other","home_region":"英文区域名或unknown","card_issuer":"银行名或unknown","card_product":"卡产品名或unknown","card_type":"credit|debit|unknown","card_brand":"Visa|Mastercard|Amex|unknown","email_domain":"如gmail.com或unknown","billing_country":"CN|US|HK|unknown","upgrading_payg":null,"provision_shape":"VM.Standard.A1.Flex|VM.Standard.E2.1.Micro|unknown","provision_spec":"2C12G|4C24G|1C1G|unknown","provision_status":"success|out_of_capacity|unknown","extra_clues":""}`;

async function fetchImageAsDataUrl(imgUrl) {
  try {
    const resp = await fetch(imgUrl, {
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; NoABC-Tracker/2.3)' },
      signal: AbortSignal.timeout(8000),
    });
    if (!resp.ok) return null;
    const ct = (resp.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!ct.startsWith('image/')) return null;
    const buf = await resp.arrayBuffer();
    if (!buf || buf.byteLength < 800 || buf.byteLength > MAX_IMAGE_BYTES) return null;
    return `data:${ct};base64,${arrayBufferToBase64(buf)}`;
  } catch {
    return null;
  }
}

function makeBaseSlugId(platform, url, publishedAt) {
  const day = String(publishedAt || '').slice(0, 10).replace(/-/g, '') || '00000000';
  const ld = String(url).match(/linux\.do\/t\/(?:topic\/)?(\d+)/i);
  if (ld) return `ld-${ld[1]}-${day}`;
  const ns = String(url).match(/nodeseek\.com\/post-(\d+)/i);
  if (ns) return `ns-${ns[1]}-${day}`;
  const tail = String(url).replace(/[^a-z0-9]+/gi, '-').slice(-24).toLowerCase();
  return `${platform}-${tail}-${day}`;
}

async function enrichSinglePost(env, post, exaRecord, nowIso) {
  const text = (exaRecord?.text || post.snippet || '').slice(0, 11000);
  const replyCount = estimateReplyCount(post.platform, text);
  const imgUrls = filterThreadImages(post.platform, text, exaRecord?.image, exaRecord?.extras?.imageLinks);

  const parsed = await runGemmaJson(
    env,
    [{ role: 'user', content: `${THREAD_EXTRACT_PROMPT}标题：${post.title}\n发布时间：${post.published_at}\n链接：${post.url}\n\n${text}` }],
    2600
  );
  if (!parsed) return null;

  const baseId = makeBaseSlugId(post.platform, post.url, post.published_at);
  const canonUrl = normalizeThreadUrl(post.url);
  const opRaw = parsed.op_case || {};
  const opAuthorKey = normalizeAuthorKey(post.platform, opRaw.author);
  const enrichmentSources = [];
  if (opRaw.used_op_reply) enrichmentSources.push('op_reply');

  let opRegion = normalizeRegionName(opRaw.home_region);
  const { commentItems: rawCommentItems, provItems: rawProvs } = routeFloorEvents(parsed);

  // Run free VLM on up to 2 filtered screenshots ONLY if key fields remain unknown
  const opNeedsImg =
    opRaw.is_signup_case !== false &&
    (opRegion === 'unknown' ||
      !opRaw.card_issuer ||
      opRaw.card_issuer === 'unknown' ||
      !opRaw.card_type ||
      opRaw.card_type === 'unknown');
  const provNeedsImg = rawProvs.some(
    (p) => (Number(p.floor) || 1) === 1 && (normalizeRegionName(p.region) === 'unknown' || !p.shape_family || p.shape_family === 'unknown')
  );

  if (imgUrls.length > 0 && (opNeedsImg || provNeedsImg || post.category !== 'signup')) {
    for (const imgUrl of imgUrls) {
      const dataUrl = await fetchImageAsDataUrl(imgUrl);
      if (!dataUrl) continue;
      const vlm = await runGemmaJson(
        env,
        [
          {
            role: 'user',
            content: [
              { type: 'text', text: VLM_IMAGE_PROMPT },
              { type: 'image_url', image_url: { url: dataUrl } },
            ],
          },
        ],
        420
      );
      if (!vlm || vlm.image_type === 'signup_spinner' || vlm.image_type === 'welcome_email') continue;

      let usedThisImg = false;
      const vRegion = normalizeRegionName(vlm.home_region);
      if (opRegion === 'unknown' && vRegion !== 'unknown') {
        opRegion = vRegion;
        usedThisImg = true;
      }
      if ((!opRaw.card_issuer || opRaw.card_issuer === 'unknown') && vlm.card_issuer && vlm.card_issuer !== 'unknown') {
        opRaw.card_issuer = vlm.card_issuer;
        usedThisImg = true;
      }
      if ((!opRaw.card_product || opRaw.card_product === 'unknown') && vlm.card_product && vlm.card_product !== 'unknown') {
        opRaw.card_product = vlm.card_product;
        usedThisImg = true;
      }
      if ((!opRaw.card_type || opRaw.card_type === 'unknown') && ['credit', 'debit'].includes(vlm.card_type)) {
        opRaw.card_type = vlm.card_type;
        usedThisImg = true;
      }
      if ((!opRaw.card_brand || opRaw.card_brand === 'unknown') && vlm.card_brand && vlm.card_brand !== 'unknown') {
        opRaw.card_brand = vlm.card_brand;
        usedThisImg = true;
      }
      if ((!opRaw.card_region || opRaw.card_region === 'unknown') && vlm.billing_country && vlm.billing_country !== 'unknown') {
        opRaw.card_region = vlm.billing_country;
        usedThisImg = true;
      }
      if ((!opRaw.email_type || opRaw.email_type === 'unknown') && vlm.email_domain && vlm.email_domain !== 'unknown') {
        opRaw.email_type = vlm.email_domain;
        usedThisImg = true;
      }
      if (vlm.upgrading_payg === true && opRaw.outcome === 'approved') {
        opRaw.outcome = 'upgraded_payg';
        usedThisImg = true;
      }
      // Backfill Floor-1 (OP) provision record ONLY from OP's grab-script / error screenshot
      if (vlm.provision_status === 'success' || vlm.provision_status === 'out_of_capacity') {
        const shapeFam = /A1\.Flex/i.test(vlm.provision_shape || '')
          ? 'arm_a1'
          : /E2\.1/i.test(vlm.provision_shape || '')
            ? 'amd_micro'
            : 'unknown';
        const floor1Provs = rawProvs.filter((p) => (Number(p.floor) || 1) === 1);
        if (floor1Provs.length > 0) {
          for (const p of floor1Provs) {
            if (normalizeRegionName(p.region) === 'unknown' && vRegion !== 'unknown') p.region = vRegion;
            if ((!p.shape_family || p.shape_family === 'unknown') && shapeFam !== 'unknown') p.shape_family = shapeFam;
            const shapeCompatible =
              shapeFam === 'unknown' || !p.shape_family || p.shape_family === 'unknown' || p.shape_family === shapeFam;
            if (
              shapeCompatible &&
              (!p.spec_label || p.spec_label === 'unknown') &&
              vlm.provision_spec &&
              vlm.provision_spec !== 'unknown'
            ) {
              p.spec_label = vlm.provision_spec.replace(/\s+/g, '');
            }
          }
        } else if (vRegion !== 'unknown' || shapeFam !== 'unknown') {
          rawProvs.push({
            floor: 1,
            author: opRaw.author || '',
            region: vRegion,
            account_tier: 'unknown',
            shape_family: shapeFam,
            spec_label: (vlm.provision_spec || 'unknown').replace(/\s+/g, ''),
            provision_outcome: vlm.provision_status === 'out_of_capacity' ? 'out_of_capacity' : 'script_success',
            wait_bucket: 'unknown',
            method: vlm.image_type === 'grab_notification' ? 'script' : 'unknown',
            raw_summary: post.title,
          });
        }
        usedThisImg = true;
      }
      if (usedThisImg && !enrichmentSources.includes('vlm_image')) {
        enrichmentSources.push('vlm_image');
      }
    }
  }

  let caseDraft = null;
  if (opRaw.is_signup_case !== false && ['approved', 'upgraded_payg', 'rejected'].includes(opRaw.outcome)) {
    caseDraft = {
      id: baseId,
      source_platform: post.platform,
      source_url: canonUrl,
      posted_at: post.published_at,
      collected_at: nowIso,
      outcome: opRaw.outcome,
      home_region: opRegion,
      proxy_used: typeof opRaw.proxy_used === 'boolean' ? opRaw.proxy_used : null,
      proxy_region: 'unknown',
      ip_type: ['residential', 'datacenter', 'mobile', 'direct'].includes(opRaw.ip_type) ? opRaw.ip_type : 'unknown',
      card_type: ['credit', 'debit', 'prepaid', 'virtual'].includes(opRaw.card_type) ? opRaw.card_type : 'unknown',
      card_brand: ['Visa', 'Mastercard', 'Amex', 'UnionPay', 'JCB'].includes(opRaw.card_brand) ? opRaw.card_brand : 'unknown',
      card_region: opRaw.card_region && opRaw.card_region !== 'unknown' ? String(opRaw.card_region).toUpperCase().slice(0, 4) : 'unknown',
      preauth_note: opRaw.preauth_note || '未提',
      info_fill_notes: opRaw.info_fill_notes || '未提',
      error_code: opRaw.error_code || (opRaw.outcome === 'rejected' ? 'ABC' : '无'),
      arm_a1_note: opRaw.arm_a1_note || '未提',
      key_tips: opRaw.key_tips || '未提',
      raw_summary: (opRaw.raw_summary || post.title || '').slice(0, 220),
      geo_match: ['full_match', 'partial', 'mismatch'].includes(opRaw.geo_match) ? opRaw.geo_match : 'unknown',
      card_issuer: opRaw.card_issuer || 'unknown',
      card_product: opRaw.card_product || 'unknown',
      email_type: opRaw.email_type || 'unknown',
      preauth_status: ['passed_refunded', 'charged_then_abc', 'no_charge_abc', 'bank_declined'].includes(opRaw.preauth_status)
        ? opRaw.preauth_status
        : 'unknown',
      failure_stage: ['none', 'email_or_form', 'card_verify', 'final_abc'].includes(opRaw.failure_stage)
        ? opRaw.failure_stage
        : opRaw.outcome === 'rejected'
          ? 'final_abc'
          : 'none',
      attempt_bucket: ['first', '2_to_3', '4_plus', 'multiple_unspecified'].includes(opRaw.attempt_bucket)
        ? opRaw.attempt_bucket
        : 'unknown',
      cooldown_mentioned: ['none_rapid', 'within_24h', '1_to_3d', '4_to_7d', 'over_7d'].includes(opRaw.cooldown_mentioned)
        ? opRaw.cooldown_mentioned
        : 'unknown',
      is_realtime_post: typeof opRaw.is_realtime_post === 'boolean' ? opRaw.is_realtime_post : true,
      sample_tier: 'post',
      author_key: opAuthorKey,
      enrichment_sources: enrichmentSources,
    };
  }

  const seenAuthorsInThread = new Set(opAuthorKey ? [opAuthorKey] : []);
  const commentDrafts = [];
  for (const c of rawCommentItems) {
    if (!['approved', 'rejected'].includes(c?.outcome)) continue;
    const aKey = normalizeAuthorKey(post.platform, c.author);
    if (!aKey || seenAuthorsInThread.has(aKey)) continue;
    seenAuthorsInThread.add(aKey);
    const floor = Number(c.floor) || commentDrafts.length + 2;
    commentDrafts.push({
      id: `${baseId}#c${floor}`,
      source_platform: post.platform,
      source_url: canonUrl,
      posted_at: post.published_at,
      collected_at: nowIso,
      outcome: c.outcome,
      home_region: 'unknown',
      proxy_used: typeof c.proxy_used === 'boolean' ? c.proxy_used : null,
      proxy_region: 'unknown',
      ip_type: 'unknown',
      card_type: 'unknown',
      card_brand: 'unknown',
      card_region: 'unknown',
      preauth_note: '未提',
      info_fill_notes: '评论区跟风实测',
      error_code: c.error_code || (c.outcome === 'rejected' ? 'ABC' : '无'),
      arm_a1_note: '未提',
      key_tips: '未提',
      raw_summary: (c.raw_summary || `${c.author} 在评论区反馈跟风尝试${c.outcome === 'approved' ? '通过' : '遇 ABC 被拒'}。`).slice(0, 200),
      geo_match: 'unknown',
      card_issuer: c.card_issuer || 'unknown',
      card_product: 'unknown',
      email_type: 'unknown',
      preauth_status: 'unknown',
      failure_stage: c.outcome === 'rejected' ? 'final_abc' : 'none',
      attempt_bucket: 'unknown',
      cooldown_mentioned: ['none_rapid', 'within_24h', '1_to_3d', '4_to_7d', 'over_7d'].includes(c.cooldown_mentioned)
        ? c.cooldown_mentioned
        : 'unknown',
      is_realtime_post: true,
      sample_tier: 'comment',
      author_key: aKey,
      enrichment_sources: ['comment_followup'],
    });
  }

  const provisionDrafts = [];
  const seenProvAuthors = new Set();
  for (const p of rawProvs) {
    const floor = Number(p.floor) || 1;
    const pAuthor = normalizeAuthorKey(post.platform, p.author) || `floor:${floor}`;
    if (seenProvAuthors.has(pAuthor)) continue;
    seenProvAuthors.add(pAuthor);
    const pRegion = normalizeRegionName(p.region && p.region !== 'unknown' ? p.region : floor === 1 ? opRegion : 'unknown');
    const pOut = ['instant_success', 'script_success', 'out_of_capacity'].includes(p.provision_outcome)
      ? p.provision_outcome
      : 'out_of_capacity';
    provisionDrafts.push({
      id: floor === 1 ? `prov-${baseId}` : `prov-${baseId}#c${floor}`,
      source_platform: post.platform,
      source_url: canonUrl,
      posted_at: post.published_at,
      collected_at: nowIso,
      related_case_id: floor === 1 && caseDraft ? caseDraft.id : null,
      region: pRegion,
      account_tier: ['free', 'payg'].includes(p.account_tier)
        ? p.account_tier
        : floor === 1 && caseDraft?.outcome === 'upgraded_payg'
          ? 'payg'
          : 'unknown',
      shape_family: ['arm_a1', 'amd_micro', 'both'].includes(p.shape_family) ? p.shape_family : 'unknown',
      spec_label: p.spec_label && p.spec_label !== 'unknown' ? String(p.spec_label).toUpperCase().slice(0, 16) : 'unknown',
      provision_outcome: pOut,
      wait_bucket: ['instant', 'hours', '1_to_3d', '4_to_7d', 'over_7d'].includes(p.wait_bucket) ? p.wait_bucket : 'unknown',
      method: ['manual', 'script'].includes(p.method)
        ? p.method
        : pOut === 'script_success'
          ? 'script'
          : 'unknown',
      author_key: pAuthor.startsWith('floor:') ? opAuthorKey : pAuthor,
      raw_summary: (p.raw_summary || p.quote || post.title || '').slice(0, 220),
    });
  }

  const stillMissingCore =
    Boolean(caseDraft) &&
    isPassedOutcome(caseDraft.outcome) &&
    (caseDraft.home_region === 'unknown' || caseDraft.card_issuer === 'unknown');
  const needsFollowup = replyCount >= 8 || stillMissingCore || post.category !== 'signup';

  return {
    replyCount,
    needsFollowup,
    caseDraft,
    commentDrafts,
    provisionDrafts,
  };
}

function isPassedOutcome(outcome) {
  return outcome === 'approved' || outcome === 'upgraded_payg';
}

async function fetchExaThreadContents(apiKey, urls) {
  if (!apiKey || urls.length === 0) return new Map();
  const resp = await fetch('https://api.exa.ai/contents', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': apiKey },
    body: JSON.stringify({
      urls,
      text: { maxCharacters: 11000 },
      extras: { imageLinks: 6 },
      livecrawl: 'always',
      livecrawlTimeout: 11000,
    }),
  });
  if (!resp.ok) return new Map();
  const json = await resp.json();
  const map = new Map();
  for (const r of json.results || []) {
    if (r?.url) map.set(normalizeThreadUrl(r.url), r);
  }
  return map;
}

async function extractOfficialEventDrafts(env, incomingEvents) {
  if (!env.AI || !Array.isArray(incomingEvents) || incomingEvents.length === 0) return [];
  const prompt = `筛选下方候选链接，只保留真正与 Oracle 官方财报(earnings_quarter)、Oracle Cloud Always Free 政策/配额调整(policy_change)、OCI/Oracle Alloy 新区域上线扩容(region_expansion)、或官方免费促销(promo_campaign)直接相关的官方一手大事（优先 oracle.com / 合作方官方新闻稿 / 主流一手通稿，剔除第三方博客、日/英文小站二次转载水文与普通教程）。
若无合格事件，输出 {"events":[]}。若有，输出纯 JSON：
{"events":[{"date":"YYYY-MM-DD","type":"earnings_quarter|policy_change|region_expansion|promo_campaign","title_zh":"","title_en":"","summary_zh":"50字内客观中文摘要","summary_en":"1-sentence objective summary","source_url":""}]}

候选列表：
${JSON.stringify(incomingEvents.slice(0, 8).map((e) => ({ url: e.url, title: e.title, date: e.published_at, snippet: e.snippet })))}`;

  const parsed = await runGemmaJson(env, [{ role: 'user', content: prompt }], 900);
  const out = [];
  for (const ev of parsed?.events || []) {
    if (!ev?.source_url || !['earnings_quarter', 'policy_change', 'region_expansion', 'promo_campaign'].includes(ev.type)) {
      continue;
    }
    const dateStr = String(ev.date || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) continue;
    const slug = ev.source_url.replace(/^https?:\/\/[^/]+\//i, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 32).toLowerCase();
    out.push({
      id: `ora-${slug || ev.type}-${dateStr.replace(/-/g, '')}`,
      date: dateStr,
      type: ev.type,
      title_zh: String(ev.title_zh || '').slice(0, 120),
      title_en: String(ev.title_en || '').slice(0, 140),
      summary_zh: String(ev.summary_zh || '').slice(0, 240),
      summary_en: String(ev.summary_en || '').slice(0, 280),
      source_url: ev.source_url,
    });
  }
  return out;
}

function mergeDraftStore(existingStore, batchResults, eventDrafts, nowMs) {
  const trimRecent = (arr, maxLen) =>
    (Array.isArray(arr) ? arr : []).filter((x) => {
      const ts = Date.parse(x.collected_at || x.posted_at || x.date || 0) || nowMs;
      return nowMs - ts <= DRAFT_RETENTION_MS;
    }).slice(0, maxLen);

  const casesMap = new Map(trimRecent(existingStore?.cases, 220).map((x) => [x.id, x]));
  const commentsMap = new Map(trimRecent(existingStore?.comments, 320).map((x) => [x.id, x]));
  const provsMap = new Map(trimRecent(existingStore?.provisions, 220).map((x) => [x.id, x]));
  const eventsMap = new Map(trimRecent(existingStore?.events, 60).map((x) => [normUrlKey(x.source_url), x]));

  for (const res of batchResults) {
    if (res.caseDraft) {
      const prev = casesMap.get(res.caseDraft.id);
      if (!prev) {
        casesMap.set(res.caseDraft.id, res.caseDraft);
      } else {
        // Merge non-unknown fields from second enrichment pass
        const merged = { ...prev };
        for (const [k, v] of Object.entries(res.caseDraft)) {
          if (v !== 'unknown' && v !== '未提' && v !== null && v !== undefined) {
            merged[k] = v;
          }
        }
        casesMap.set(res.caseDraft.id, merged);
      }
    }
    for (const c of res.commentDrafts || []) {
      commentsMap.set(c.id, c);
    }
    for (const p of res.provisionDrafts || []) {
      provsMap.set(p.id, p);
    }
  }
  for (const ev of eventDrafts || []) {
    const k = normUrlKey(ev.source_url);
    if (k && !eventsMap.has(k)) eventsMap.set(k, ev);
  }

  // Enforce 24h User-Day deduplication across threads (post beats comment)
  const postAuthors = [...casesMap.values()].filter((c) => c.author_key);
  const seenCommentAuthorDay = [];
  const dedupedComments = [];
  for (const cm of [...commentsMap.values()].sort((a, b) => (Date.parse(a.posted_at) || 0) - (Date.parse(b.posted_at) || 0))) {
    const ts = Date.parse(cm.posted_at) || 0;
    if (cm.author_key) {
      const hasPostSameDay = postAuthors.some(
        (p) => p.author_key === cm.author_key && Math.abs((Date.parse(p.posted_at) || 0) - ts) <= 86400000
      );
      if (hasPostSameDay) continue;
      const hasCommentSameDay = seenCommentAuthorDay.some(
        (prev) => prev.author_key === cm.author_key && Math.abs(prev.ts - ts) <= 86400000
      );
      if (hasCommentSameDay) continue;
      seenCommentAuthorDay.push({ author_key: cm.author_key, ts });
    }
    dedupedComments.push(cm);
  }

  return {
    updated_at: new Date(nowMs).toISOString(),
    cases: [...casesMap.values()].sort((a, b) => (Date.parse(b.posted_at) || 0) - (Date.parse(a.posted_at) || 0)).slice(0, 220),
    comments: dedupedComments.sort((a, b) => (Date.parse(b.posted_at) || 0) - (Date.parse(a.posted_at) || 0)).slice(0, 320),
    provisions: [...provsMap.values()].sort((a, b) => (Date.parse(b.posted_at) || 0) - (Date.parse(a.posted_at) || 0)).slice(0, 220),
    events: [...eventsMap.values()].slice(0, 60),
  };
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

  for (let page = 0; page < MAX_TG_PAGES; page += 1) {
    const targetUrl = nextBefore ? `${channel.url}?before=${nextBefore}` : channel.url;
    const resp = await fetch(targetUrl, {
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; OracleFreeTracker/2.3)',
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
        const rawUrl = p.external_url || p.tg_url;
        collected.push({
          id: `${channel.id}:${p.msg_id}`,
          channel: channel.id,
          platform: channel.platform,
          category: hit.category,
          url: normalizeThreadUrl(rawUrl),
          tg_url: p.tg_url,
          published_at: p.published_at,
          collected_at: new Date().toISOString(),
          enrich_state: 'queued',
          title: p.title,
          snippet: p.snippet,
          matched: hit,
        });
      }
    }

    if (reachedCursor || (!lastCursorId && page >= 1)) {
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
  m = s.match(/reddit\.com\/r\/[^/]+\/comments\/([a-z0-9]+)/i);
  if (m) return `reddit:${m[1].toLowerCase()}`;
  m = s.match(/lowendtalk\.com\/discussion\/(\d+)/i);
  if (m) return `let:${m[1]}`;
  m = s.match(/lowendspirit\.com\/discussion\/(\d+)/i);
  if (m) return `les:${m[1]}`;
  m = s.match(/community\.oracle\.com\/[^/]+\/discussion\/(\d+)/i);
  if (m) return `oracle_cc:${m[1]}`;
  return normUrlKey(s);
}

function detectPlatformFromUrl(url) {
  if (/linux\.do/i.test(url)) return 'linuxdo';
  if (/nodeseek\.com/i.test(url)) return 'nodeseek';
  if (/nodeloc\.com/i.test(url)) return 'nodeloc';
  if (/v2ex\.com/i.test(url)) return 'v2ex';
  if (/reddit\.com/i.test(url)) return 'reddit';
  if (/lowendtalk\.com/i.test(url)) return 'lowendtalk';
  if (/lowendspirit\.com/i.test(url)) return 'lowendspirit';
  if (/community\.oracle\.com/i.test(url)) return 'oracle_community';
  return 'other';
}

async function fetchExaCommunityPosts(apiKey, now, matchers) {
  const queries = keywordsConfig.exa_community_queries || [];
  if (!apiKey || queries.length === 0) return [];

  const collected = [];
  for (const cfg of queries) {
    const lookbackHours = Number(cfg.lookbackHours) > 0 ? Number(cfg.lookbackHours) : 48;
    const startDate = new Date(now.getTime() - lookbackHours * 3600 * 1000).toISOString();
    const payload = {
      query: cfg.query,
      type: cfg.type || 'fast',
      numResults: cfg.numResults || 5,
      startPublishedDate: startDate,
      contents: {
        highlights: { numSentences: cfg.highlightSentences || 2 },
      },
    };
    if (Array.isArray(cfg.includeDomains) && cfg.includeDomains.length > 0) {
      payload.includeDomains = cfg.includeDomains;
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
    for (const item of Array.isArray(json.results) ? json.results : []) {
      if (!item?.url) continue;
      if (/reddit\.com\/r\/(?!oraclecloud\b)/i.test(item.url)) continue;
      const snippet = `${item.title || ''}\n${Array.isArray(item.highlights) ? item.highlights.join(' ') : ''}`.trim();
      const hit = matchPostText(snippet, matchers);
      if (!hit) continue;
      const normUrl = normalizeThreadUrl(item.url);
      collected.push({
        id: `exa:${canonicalThreadKey(normUrl)}`,
        channel: 'exa_community',
        platform: detectPlatformFromUrl(normUrl),
        url: normUrl,
        tg_url: null,
        title: (item.title || '').slice(0, 140),
        snippet: snippet.slice(0, 420),
        published_at: item.publishedDate || now.toISOString(),
        collected_at: now.toISOString(),
        matched: hit,
        category: hit.category,
        enrich_state: 'queued',
        needs_followup: false,
      });
    }
  }
  return collected;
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

export function isDuplicateEventDraft(candidate, existingEvents) {
  const candTs = Date.parse(candidate.date || '') || 0;
  const candTok = extractEventTokens(candidate);
  for (const ex of existingEvents || []) {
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

export function isCleanCaseDraft(c, postByThread) {
  if (!c || !c.id || !c.source_url) return false;
  const summary = String(c.raw_summary || '');
  const isApproved = c.outcome === 'approved' || c.outcome === 'upgraded_payg';
  if (isApproved && /(学生证|学生认证|github|gemini|claude|cursor|openai|aws).{0,24}(通过|过了|审核|认证)/i.test(summary)) {
    return false;
  }
  const tk = canonicalThreadKey(c.source_url);
  const srcPost = tk ? postByThread.get(tk) : null;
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

function bjtDayShard(postedAt) {
  const ms = Date.parse(postedAt || '');
  const dt = Number.isFinite(ms) ? new Date(ms + 8 * 3600000) : new Date(Date.now() + 8 * 3600000);
  return dt.toISOString().slice(0, 10);
}

export function buildPendingDraftsPayload(postsRaw, draftsRaw, ingested, matchers = compileKeywordMatchers(keywordsConfig)) {
  const dStore = draftsRaw && typeof draftsRaw === 'object' ? draftsRaw : {};
  const postByThread = new Map();
  for (const p of Array.isArray(postsRaw) ? postsRaw : []) {
    const tk = canonicalThreadKey(p?.url || p?.external_url || '');
    if (tk && !postByThread.has(tk)) postByThread.set(tk, p);
  }

  const caseIds = new Set(ingested.caseIds || []);
  const caseThreads = new Set(ingested.caseThreads || []);
  const provIds = new Set(ingested.provIds || []);
  const provThreads = new Set(ingested.provThreads || []);
  const provThreadAuthors = new Set(ingested.provThreadAuthors || []);
  const eventIds = new Set(ingested.eventIds || []);
  const eventUrls = new Set(ingested.eventUrls || []);
  const eventsList = [...(ingested.eventsList || [])];
  const authorWindows = [...(ingested.authorWindows || [])];

  const files = {};
  const pushFileItem = (relPath, item) => {
    if (!files[relPath]) files[relPath] = [];
    files[relPath].push(item);
  };

  let pendingCases = 0;
  let pendingComments = 0;
  let pendingProvs = 0;
  let pendingEvents = 0;

  // 1. Main post cases
  for (const raw of dStore.cases || []) {
    if (!isCleanCaseDraft(raw, postByThread)) continue;
    const tk = canonicalThreadKey(raw.source_url);
    if (caseIds.has(raw.id) || (tk && caseThreads.has(tk))) continue;
    const { ingested: _i, completeness: _c, ...clean } = raw;
    clean.home_region = normalizeRegionName(clean.home_region);
    clean.sample_tier = 'post';
    pushFileItem(`data/cases/${bjtDayShard(clean.posted_at)}.json`, clean);
    caseIds.add(clean.id);
    if (tk) caseThreads.add(tk);
    if (clean.author_key) {
      authorWindows.push({ author_key: String(clean.author_key).toLowerCase(), ts: Date.parse(clean.posted_at) || 0 });
    }
    pendingCases += 1;
  }

  // 2. Provisions (run before comments so cross-table floor guard sees newly pending provisions too)
  const pendingProvList = [];
  for (const raw of dStore.provisions || []) {
    if (!raw?.id || !raw?.source_url) continue;
    if (!isConcreteProvisionRecord(raw)) continue;
    const isSplit = String(raw.id).includes('#');
    const tk = canonicalThreadKey(raw.source_url);
    const srcPost = tk ? postByThread.get(tk) : null;
    if (srcPost && !isSplit) {
      const title = String(srcPost.title || '');
      if (matchers.provExclude.some((m) => m.re.test(title))) continue;
      if (/(拿来干啥|干什么用|做什么用|怎么玩)/i.test(title)) continue;
    }
    if (provIds.has(raw.id)) continue;
    if (!isSplit && tk && provThreads.has(tk)) continue;
    const taKey = tk && raw.author_key ? `${tk}|${String(raw.author_key).toLowerCase()}` : null;
    if (taKey && provThreadAuthors.has(taKey)) continue;

    const { ingested: _i, ...clean } = raw;
    clean.region = normalizeRegionName(clean.region);
    pendingProvList.push(clean);
    provIds.add(clean.id);
    if (!isSplit && tk) provThreads.add(tk);
    if (taKey) provThreadAuthors.add(taKey);
  }
  for (const p of pendingProvList) {
    pushFileItem(`data/provisions/${bjtDayShard(p.posted_at)}.json`, p);
    pendingProvs += 1;
  }

  // 3. Comment follow-up samples (24h User-Day dedup + cross-table floor guard)
  for (const raw of dStore.comments || []) {
    if (!isCleanCaseDraft(raw, postByThread)) continue;
    if (caseIds.has(raw.id)) continue;
    if (provIds.has(`prov-${raw.id}`)) continue;
    const ts = Date.parse(raw.posted_at) || 0;
    const aKey = raw.author_key ? String(raw.author_key).toLowerCase() : null;
    if (aKey) {
      const dup = authorWindows.some((w) => w.author_key === aKey && Math.abs(w.ts - ts) <= 86400000);
      if (dup) continue;
      authorWindows.push({ author_key: aKey, ts });
    }
    const { ingested: _i, completeness: _c, ...clean } = raw;
    clean.home_region = normalizeRegionName(clean.home_region);
    clean.sample_tier = 'comment';
    pushFileItem(`data/cases/${bjtDayShard(clean.posted_at)}.json`, clean);
    caseIds.add(clean.id);
    pendingComments += 1;
  }

  // 4. Official Oracle events
  for (const raw of dStore.events || []) {
    if (!raw?.id || !raw?.source_url) continue;
    const uKey = normUrlKey(raw.source_url);
    if (eventIds.has(raw.id) || eventUrls.has(uKey)) continue;
    if (isDuplicateEventDraft(raw, eventsList)) continue;
    const clean = {
      id: raw.id,
      date: raw.date,
      type: raw.type,
      title_zh: raw.title_zh,
      title_en: raw.title_en,
      summary_zh: raw.summary_zh || '',
      summary_en: raw.summary_en || '',
      source_url: raw.source_url,
    };
    pushFileItem('data/events.json', clean);
    eventIds.add(clean.id);
    eventUrls.add(uKey);
    eventsList.push(clean);
    pendingEvents += 1;
  }

  const totalPending = pendingCases + pendingComments + pendingProvs + pendingEvents;
  return {
    ok: true,
    has_pending: totalPending > 0,
    drafts_updated_at: dStore.updated_at || null,
    counts: {
      cases: pendingCases,
      comments: pendingComments,
      provisions: pendingProvs,
      events: pendingEvents,
    },
    files,
  };
}

async function loadIngestedSets(env, origin) {
  const caseIds = new Set();
  const caseUrls = new Set();
  const caseThreads = new Set();
  const caseCompByThread = new Map();
  const authorWindows = [];
  const provIds = new Set();
  const provThreads = new Set();
  const provThreadAuthors = new Set();
  const eventIds = new Set();
  const eventUrls = new Set();
  if (!env.ASSETS) {
    return {
      caseIds,
      caseUrls,
      caseThreads,
      caseCompByThread,
      authorWindows,
      provIds,
      provThreads,
      provThreadAuthors,
      eventIds,
      eventUrls,
      eventsList: [],
    };
  }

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

  const [caseIndex, provIndex, eventsList] = await Promise.all([
    readAssetJson('/data/case-index.json'),
    readAssetJson('/data/provision-index.json'),
    readAssetJson('/data/events.json'),
  ]);

  for (const c of caseIndex) {
    if (c?.id) caseIds.add(c.id);
    if (c?.author_key) {
      authorWindows.push({ author_key: String(c.author_key).toLowerCase(), ts: Date.parse(c.posted_at) || 0 });
    }
    if (!c?.source_url) continue;
    caseUrls.add(normUrlKey(c.source_url));
    const tk = canonicalThreadKey(c.source_url);
    if (!String(c.id || '').includes('#')) {
      caseThreads.add(tk);
      if (typeof c.completeness === 'number') caseCompByThread.set(tk, c.completeness);
    }
  }
  for (const p of provIndex) {
    if (p?.id) provIds.add(p.id);
    const tk = p?.source_url ? canonicalThreadKey(p.source_url) : '';
    if (tk && !String(p.id || '').includes('#')) {
      provThreads.add(tk);
    }
    if (tk && p?.author_key) {
      provThreadAuthors.add(`${tk}|${String(p.author_key).toLowerCase()}`);
    }
  }
  for (const e of eventsList) {
    if (e?.id) eventIds.add(e.id);
    if (!e?.source_url) continue;
    eventUrls.add(normUrlKey(e.source_url));
  }
  return {
    caseIds,
    caseUrls,
    caseThreads,
    caseCompByThread,
    authorWindows,
    provIds,
    provThreads,
    provThreadAuthors,
    eventIds,
    eventUrls,
    eventsList,
  };
}

function mergeAndTrim(existing, incoming, retentionMs, maxItems, nowMs) {
  const byKey = new Map();
  for (const item of existing) {
    const ts = Date.parse(item.collected_at || item.published_at || 0) || nowMs;
    if (nowMs - ts <= retentionMs) {
      byKey.set(canonicalThreadKey(item.url || item.id), item);
    }
  }
  let added = 0;
  for (const item of incoming) {
    const k = canonicalThreadKey(item.url || item.id);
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
  const nowIso = now.toISOString();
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

  let allPosts = (await env.INBOX_KV.get(KV_KEYS.POSTS, 'json')) || [];
  let postsAdded = 0;
  let postsDirty = false;

  if (newPosts.length > 0) {
    const { merged, added } = mergeAndTrim(allPosts, newPosts, POST_RETENTION_MS, MAX_INBOX_POSTS, nowMs);
    allPosts = merged;
    postsAdded = added;
    if (added > 0) postsDirty = true;
  }

  if (cursorChanged) {
    await env.INBOX_KV.put(KV_KEYS.TG_CURSOR, JSON.stringify(cursors));
  }

  // Exa scheduled fetch: official events once daily (02:00 UTC / 10:00 BJT), community fallback twice daily (02:00 & 14:00 UTC / 10:00 & 22:00 BJT)
  let eventsAdded = 0;
  let newOfficialEventDrafts = [];
  const utcHour = now.getUTCHours();
  const isFirstHalfHour = now.getUTCMinutes() < 30;
  const isExaEventWindow = utcHour === EXA_EVENT_UTC_HOUR && isFirstHalfHour;
  const isExaCommunityWindow = EXA_COMMUNITY_UTC_HOURS.includes(utcHour) && isFirstHalfHour;
  const isExaWindow = isExaEventWindow || isExaCommunityWindow;

  if (isExaEventWindow && env.EXA_API_KEY) {
    try {
      const incomingEvents = await fetchExaEvents(env.EXA_API_KEY, now);
      if (incomingEvents.length > 0) {
        const existingEvents = (await env.INBOX_KV.get(KV_KEYS.EVENTS, 'json')) || [];
        const { merged, added } = mergeAndTrim(existingEvents, incomingEvents, EVENT_RETENTION_MS, MAX_INBOX_EVENTS, nowMs);
        eventsAdded = added;
        if (added > 0) {
          await env.INBOX_KV.put(KV_KEYS.EVENTS, JSON.stringify(merged));
          newOfficialEventDrafts = await extractOfficialEventDrafts(env, incomingEvents);
        }
      }
    } catch {
      // Keep cron resilient if Exa temporarily errors
    }
  }

  if (isExaCommunityWindow && env.EXA_API_KEY) {
    try {
      const exaCommPosts = await fetchExaCommunityPosts(env.EXA_API_KEY, now, matchers);
      if (exaCommPosts.length > 0) {
        const { merged, added } = mergeAndTrim(allPosts, exaCommPosts, POST_RETENTION_MS, MAX_INBOX_POSTS, nowMs);
        allPosts = merged;
        postsAdded += added;
        if (added > 0) postsDirty = true;
      }
    } catch {
      // Keep cron resilient if Exa community search temporarily errors
    }
  }

  // Delayed thread + screenshot enrichment via Exa /contents + Workers AI Gemma 4 (max 2 posts per 30m tick)
  let enrichedCount = 0;
  const batchResults = [];
  if (env.EXA_API_KEY && env.AI && allPosts.length > 0) {
    const candidates = [];
    for (const p of allPosts) {
      if (candidates.length >= MAX_ENRICH_PER_TICK) break;
      if (!/^https?:\/\/(?:linux\.do|(?:www\.)?(?:nodeseek|nodeloc|v2ex|reddit|lowendtalk|lowendspirit)\.com)\//i.test(p.url || '')) continue;
      const pubMs = Date.parse(p.published_at) || 0;
      const ageMs = nowMs - pubMs;
      const state = p.enrich_state || 'queued';
      if (state === 'queued' && ageMs >= FIRST_ENRICH_DELAY_MS && ageMs <= 72 * 3600 * 1000) {
        candidates.push({ post: p, pass: 1 });
      } else if (
        state === 'enriched_1' &&
        p.needs_followup &&
        ageMs >= SECOND_ENRICH_AGE_MS &&
        nowMs - (Date.parse(p.enriched_at) || 0) >= SECOND_ENRICH_GAP_MS
      ) {
        candidates.push({ post: p, pass: 2 });
      }
    }

    if (candidates.length > 0) {
      try {
        const targetUrls = candidates.map((c) => normalizeThreadUrl(c.post.url));
        const exaMap = await fetchExaThreadContents(env.EXA_API_KEY, targetUrls);
        for (const { post, pass } of candidates) {
          const normU = normalizeThreadUrl(post.url);
          const exaRec = exaMap.get(normU);
          if (!exaRec || !exaRec.text) {
            post.enrich_state = pass === 1 ? 'enriched_1' : 'done';
            post.enriched_at = nowIso;
            postsDirty = true;
            continue;
          }
          let enriched = null;
          try {
            enriched = await enrichSinglePost(env, post, exaRec, nowIso);
          } catch {
            enriched = null;
          }
          if (enriched) {
            batchResults.push(enriched);
            post.reply_count = enriched.replyCount;
            post.needs_followup = pass === 1 && enriched.needsFollowup;
            post.enrich_state = pass === 1 && enriched.needsFollowup ? 'enriched_1' : 'done';
            post.enriched_at = nowIso;
            enrichedCount += 1;
            postsDirty = true;
          } else {
            // Prevent a single malformed/oversized thread from blocking the queue forever
            post.enrich_failures = (Number(post.enrich_failures) || 0) + 1;
            if (post.enrich_failures >= 2) {
              post.enrich_state = pass === 1 ? 'enriched_1' : 'done';
              post.needs_followup = false;
              post.enriched_at = nowIso;
            }
            postsDirty = true;
          }
        }
      } catch {
        // Keep scheduled tick resilient
      }
    }
  }

  if (postsDirty) {
    await env.INBOX_KV.put(KV_KEYS.POSTS, JSON.stringify(allPosts));
  }

  if (batchResults.length > 0 || newOfficialEventDrafts.length > 0) {
    const existingDrafts = (await env.INBOX_KV.get(KV_KEYS.DRAFTS, 'json')) || {};
    const mergedDrafts = mergeDraftStore(existingDrafts, batchResults, newOfficialEventDrafts, nowMs);
    await env.INBOX_KV.put(KV_KEYS.DRAFTS, JSON.stringify(mergedDrafts));
  }

  if (postsAdded > 0 || eventsAdded > 0 || enrichedCount > 0 || isExaWindow) {
    await env.INBOX_KV.put(
      KV_KEYS.LAST_RUN,
      JSON.stringify({
        ran_at: nowIso,
        posts_added: postsAdded,
        events_added: eventsAdded,
        posts_enriched: enrichedCount,
        exa_ran: isExaWindow && Boolean(env.EXA_API_KEY),
      })
    );
  }

  return {
    ok: true,
    posts_added: postsAdded,
    events_added: eventsAdded,
    posts_enriched: enrichedCount,
    cursor_changed: cursorChanged,
  };
}

function serveShardedAssetList(env, url, fullAssetPath, indexAssetPath, listKey) {
  const idsOnly = url.searchParams.get('ids') === '1' || url.searchParams.get('format') === 'ids';
  const daysParam = Number(url.searchParams.get('days'));
  const assetPath = idsOnly ? indexAssetPath : fullAssetPath;

  return (async () => {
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
      [listKey]: list,
    });
  })();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/health') {
      return jsonResponse(
        {
          ok: true,
          service: 'oracle-free-tracker',
          version: '2.3.0',
          kv_bound: Boolean(env.INBOX_KV),
          exa_configured: Boolean(env.EXA_API_KEY),
          ai_bound: Boolean(env.AI),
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
      return serveShardedAssetList(env, url, '/data/cases.json', '/data/case-index.json', 'cases');
    }

    if (url.pathname === '/api/provisions') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return jsonResponse({ error: 'Method Not Allowed' }, 405, 'no-store');
      }
      return serveShardedAssetList(env, url, '/data/provisions.json', '/data/provision-index.json', 'provisions');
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

    if (url.pathname === '/api/pending-drafts') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return jsonResponse({ error: 'Method Not Allowed' }, 405, 'no-store');
      }
      if (!env.INBOX_KV) {
        return jsonResponse(
          { ok: true, has_pending: false, counts: { cases: 0, comments: 0, provisions: 0, events: 0 }, files: {} },
          200,
          'no-store'
        );
      }
      const [postsRaw, draftsRaw, ingested] = await Promise.all([
        env.INBOX_KV.get(KV_KEYS.POSTS, 'json'),
        env.INBOX_KV.get(KV_KEYS.DRAFTS, 'json'),
        loadIngestedSets(env, url.origin),
      ]);
      const result = buildPendingDraftsPayload(postsRaw, draftsRaw, ingested);
      return jsonResponse(result, 200, 'no-store');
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
      const includeDrafts = url.searchParams.get('drafts') === '1';
      const categoryFilter = url.searchParams.get('category');

      const [postsRaw, eventsRaw, draftsRaw, lastRun, tgCursors, ingested] = await Promise.all([
        env.INBOX_KV.get(KV_KEYS.POSTS, 'json'),
        env.INBOX_KV.get(KV_KEYS.EVENTS, 'json'),
        includeDrafts ? env.INBOX_KV.get(KV_KEYS.DRAFTS, 'json') : Promise.resolve(null),
        env.INBOX_KV.get(KV_KEYS.LAST_RUN, 'json'),
        env.INBOX_KV.get(KV_KEYS.TG_CURSOR, 'json'),
        loadIngestedSets(env, url.origin),
      ]);

      const filterSince = (list) => {
        const arr = Array.isArray(list) ? list : [];
        if (!sinceMs || Number.isNaN(sinceMs)) return arr;
        return arr.filter((item) => (Date.parse(item.collected_at || item.published_at) || 0) >= sinceMs);
      };

      const taggedPosts = filterSince(postsRaw)
        .filter((item) => {
          if (!categoryFilter) return true;
          const cat = item.category || item.matched?.category || 'signup';
          return cat === categoryFilter || cat === 'both';
        })
        .map((item) => {
          const tk = canonicalThreadKey(item.url);
          const isIngested =
            ingested.caseUrls.has(normUrlKey(item.url)) ||
            ingested.caseThreads.has(tk) ||
            ingested.provThreads.has(tk);
          return { ...item, category: item.category || item.matched?.category || 'signup', ingested: isIngested };
        });

      const taggedEvents = filterSince(eventsRaw).map((item) => ({
        ...item,
        ingested: ingested.eventUrls.has(normUrlKey(item.url)),
      }));

      const pendingPostsCount = taggedPosts.filter((p) => !p.ingested).length;
      const pendingEventsCount = taggedEvents.filter((e) => !e.ingested).length;
      const posts = pendingOnly ? taggedPosts.filter((p) => !p.ingested) : taggedPosts;
      const events = pendingOnly ? taggedEvents.filter((e) => !e.ingested) : taggedEvents;

      const payload = {
        ok: true,
        kv_bound: true,
        ai_bound: Boolean(env.AI),
        pending_only: pendingOnly,
        last_run: lastRun || null,
        tg_cursors: tgCursors && typeof tgCursors === 'object' ? tgCursors : {},
        posts_count: posts.length,
        pending_posts_count: pendingPostsCount,
        events_count: events.length,
        pending_events_count: pendingEventsCount,
        posts,
        events,
      };

      if (includeDrafts) {
        const dStore = draftsRaw && typeof draftsRaw === 'object' ? draftsRaw : {};
        const tagCaseDraft = (c) => {
          const tk = canonicalThreadKey(c.source_url);
          const alreadyIn = ingested.caseIds.has(c.id) || ingested.caseThreads.has(tk);
          return { ...c, ingested: alreadyIn };
        };
        const tagCommentDraft = (c) => ({ ...c, ingested: ingested.caseIds.has(c.id) });
        const tagProvDraft = (p) => ({
          ...p,
          ingested:
            ingested.provIds.has(p.id) ||
            (!String(p.id || '').includes('#') && ingested.provThreads.has(canonicalThreadKey(p.source_url))),
        });
        const tagEventDraft = (e) => ({ ...e, ingested: ingested.eventUrls.has(normUrlKey(e.source_url)) });

        const dCases = (dStore.cases || []).map(tagCaseDraft);
        const dComments = (dStore.comments || []).map(tagCommentDraft);
        const dProvs = (dStore.provisions || []).map(tagProvDraft);
        const dEvents = (dStore.events || []).map(tagEventDraft);

        payload.drafts = {
          updated_at: dStore.updated_at || null,
          cases: pendingOnly ? dCases.filter((x) => !x.ingested) : dCases,
          comments: pendingOnly ? dComments.filter((x) => !x.ingested) : dComments,
          provisions: pendingOnly ? dProvs.filter((x) => !x.ingested) : dProvs,
          events: pendingOnly ? dEvents.filter((x) => !x.ingested) : dEvents,
        };
      }

      return jsonResponse(payload, 200, 'no-store');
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
