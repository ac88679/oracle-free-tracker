// Oracle Free Tracker Dashboard (Vanilla ES Module, zero runtime deps)
// Uses authentic free transitions.dev CSS tokens & patterns in ./styles/transitions.css

const OUTCOME_LABEL = {
  approved: '过审通过',
  upgraded_payg: '升级 PAYG',
  rejected: '拒审 / ABC',
  unknown: '未明确',
};

const OUTCOME_COLOR = {
  approved: 'var(--good)',
  upgraded_payg: 'var(--info)',
  rejected: 'var(--bad)',
  unknown: 'var(--text-subtle)',
};

const CARD_LABEL = {
  credit: '信用卡',
  debit: '借记卡',
  prepaid: '预付卡',
  virtual: '虚拟卡',
  unknown: '未提及',
};

const IP_LABEL = {
  direct: '直连',
  residential: '家宽/住宅',
  mobile: '移动流量',
  datacenter: '机房代理',
  unknown: '未提及',
};

const ICON_SUN = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
const ICON_MOON = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
const ICON_CHEVRON = `<svg class="t-accordion-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;

// 仅供“演示样本”预览开关使用，绝不会写入 data/cases.json
const DEMO_CASES = [
  {
    id: 'demo-tokyo-001',
    source_platform: 'nodeseek',
    source_url: 'https://www.nodeseek.com/',
    posted_at: daysAgo(1),
    collected_at: new Date().toISOString(),
    outcome: 'approved',
    home_region: 'Tokyo',
    proxy_used: false,
    proxy_region: 'direct',
    ip_type: 'direct',
    card_type: 'credit',
    card_brand: 'Visa',
    card_region: 'CN',
    preauth_note: '扣 1.38 SGD，约 3 分钟自动撤销',
    info_fill_notes: '真实中文拼音 + 账单一致英文地址 + 常用 Gmail',
    error_code: '无',
    arm_a1_note: '默认未抢到，次日手动开出 2C12G',
    key_tips: '全程关闭代理直连，账单地址与发卡行完全一致',
    raw_summary: '【演示】国内宽带直连 + Visa 双币信用卡申请东京区一次过审',
  },
  {
    id: 'demo-sj-002',
    source_platform: 'reddit',
    source_url: 'https://www.reddit.com/r/oraclecloud/',
    posted_at: daysAgo(3),
    collected_at: new Date().toISOString(),
    outcome: 'upgraded_payg',
    home_region: 'San Jose',
    proxy_used: false,
    proxy_region: 'direct',
    ip_type: 'direct',
    card_type: 'debit',
    card_brand: 'Mastercard',
    card_region: 'US',
    preauth_note: '升级按量扣 $100 预授权后秒解冻',
    info_fill_notes: '真实美国账单地址 + 实体运营商手机号',
    error_code: '无',
    arm_a1_note: '升级 PAYG 后秒开 4C24G ARM A1.Flex',
    key_tips: '升级 PAYG 需确保卡内可用余额大于 $100 临时预授权',
    raw_summary: '【演示】圣何塞区借记卡升级 PAYG 成功并秒开 4C24G ARM',
  },
  {
    id: 'demo-sg-003',
    source_platform: 'v2ex',
    source_url: 'https://www.v2ex.com/',
    posted_at: daysAgo(4),
    collected_at: new Date().toISOString(),
    outcome: 'rejected',
    home_region: 'Singapore',
    proxy_used: true,
    proxy_region: 'SG',
    ip_type: 'datacenter',
    card_type: 'virtual',
    card_brand: 'Visa',
    card_region: 'US',
    preauth_note: '未扣款直接提示报错',
    info_fill_notes: '临时邮箱 + 代理出口与卡归属地不一致',
    error_code: 'ABC',
    arm_a1_note: '未提',
    key_tips: '机房 IP 叠加虚拟卡几乎必触发 ABC 风控',
    raw_summary: '【演示】新加坡机房代理叠加虚拟卡提交时直接触发 ABC 报错',
  },
  {
    id: 'demo-osaka-004',
    source_platform: 'linuxdo',
    source_url: 'https://linux.do/',
    posted_at: daysAgo(6),
    collected_at: new Date().toISOString(),
    outcome: 'approved',
    home_region: 'Osaka',
    proxy_used: false,
    proxy_region: 'direct',
    ip_type: 'mobile',
    card_type: 'credit',
    card_brand: 'Mastercard',
    card_region: 'HK',
    preauth_note: '扣 1 USD 次日自动撤销',
    info_fill_notes: '手机 5G 流量 + 真实姓名地址 + Outlook 邮箱',
    error_code: '无',
    arm_a1_note: '大阪区 ARM 容量相对宽松，当晚开出 4C24G',
    key_tips: '避开新加坡/首尔热门区，尝试大阪或美西冷门区',
    raw_summary: '【演示】手机 5G 流量直连 + 港卡 Mastercard 顺利通过大阪区',
  },
  {
    id: 'demo-phoenix-005',
    source_platform: 'lowendtalk',
    source_url: 'https://lowendtalk.com/',
    posted_at: daysAgo(9),
    collected_at: new Date().toISOString(),
    outcome: 'approved',
    home_region: 'Phoenix',
    proxy_used: false,
    proxy_region: 'direct',
    ip_type: 'residential',
    card_type: 'credit',
    card_brand: 'Visa',
    card_region: 'CN',
    preauth_note: '扣 1 USD 几分钟退回',
    info_fill_notes: '家庭宽带原生 IP + 招商 Visa 全币卡 + Chrome 无痕',
    error_code: '无',
    arm_a1_note: '凤凰城 ARM 与 AMD 均有余量',
    key_tips: '冷门美西区（Phoenix）不仅过审率较高，ARM 抢机压力也小',
    raw_summary: '【演示】家宽原生 IP + 全币种 Visa 申请凤凰城一次下号',
  },
  {
    id: 'demo-seoul-006',
    source_platform: 'nodeseek',
    source_url: 'https://www.nodeseek.com/',
    posted_at: daysAgo(12),
    collected_at: new Date().toISOString(),
    outcome: 'rejected',
    home_region: 'Seoul',
    proxy_used: true,
    proxy_region: 'JP',
    ip_type: 'datacenter',
    card_type: 'prepaid',
    card_brand: 'Mastercard',
    card_region: 'US',
    preauth_note: '扣款校验阶段即被拦截',
    info_fill_notes: '日本机场节点 + 预付卡 + 乱填英文地址',
    error_code: 'Transaction Error',
    arm_a1_note: '未提',
    key_tips: '预付卡在 OCI 校验阶段极易报 Transaction Error',
    raw_summary: '【演示】机场节点 + 预付卡申请首尔区在绑卡阶段报 Transaction Error',
  },
  {
    id: 'demo-frankfurt-007',
    source_platform: 'reddit',
    source_url: 'https://www.reddit.com/r/oraclecloud/',
    posted_at: daysAgo(16),
    collected_at: new Date().toISOString(),
    outcome: 'upgraded_payg',
    home_region: 'Frankfurt',
    proxy_used: false,
    proxy_region: 'direct',
    ip_type: 'residential',
    card_type: 'credit',
    card_brand: 'Mastercard',
    card_region: 'EU',
    preauth_note: '升级扣 €93 预授权 10 分钟解冻',
    info_fill_notes: '欧洲本地住宅 IP + 实体信用卡',
    error_code: '无',
    arm_a1_note: '免费层一直 Out of host capacity，升级 PAYG 后秒开',
    key_tips: '欧洲区长期无 ARM 免费库存，升级 PAYG 是最稳解法',
    raw_summary: '【演示】法兰克福住宅 IP 实体卡升级 PAYG 解除 ARM 抢机限制',
  },
  {
    id: 'demo-sg-008',
    source_platform: 'linuxdo',
    source_url: 'https://linux.do/',
    posted_at: daysAgo(21),
    collected_at: new Date().toISOString(),
    outcome: 'rejected',
    home_region: 'Singapore',
    proxy_used: false,
    proxy_region: 'direct',
    ip_type: 'direct',
    card_type: 'debit',
    card_brand: 'Visa',
    card_region: 'CN',
    preauth_note: '短信扣 1.38 SGD 后仍提示 ABC',
    info_fill_notes: '同设备上周刚失败过一次，换邮箱未清缓存再试',
    error_code: 'ABC',
    arm_a1_note: '未提',
    key_tips: '同卡/同设备短时间重复提交大概率连坐 ABC，建议更换干净环境',
    raw_summary: '【演示】同设备短期内二次提交，即使直连扣了预授权仍被 ABC 拒审',
  },
];

// 申请前风控自检清单（Day 1 即刻可用）
const PREFLIGHT_ITEMS = [
  {
    id: 'net-clean',
    weight: 20,
    title: '关闭代理，使用本地直连 / 家宽或手机 5G 流量',
    desc: '避免机房 IP、机场节点或与账单国家不一致的出口 IP；提交全程保持网络稳定。',
  },
  {
    id: 'card-physical',
    weight: 20,
    title: '准备实体双币/外币信用卡（优先 Visa / Mastercard）',
    desc: '预付卡与虚拟卡拒审率极高；实体借记卡需确认已开启境外无卡支付权限。',
  },
  {
    id: 'billing-match',
    weight: 15,
    title: '姓名拼音与账单地址和发卡行留存信息一致',
    desc: '如实填写英文/拼音地址与邮编，不要随意编造海外虚假地址或免税州地址。',
  },
  {
    id: 'balance-ready',
    weight: 10,
    title: '卡内预留足够额度（注册 ~1.38 SGD / 升级 PAYG $100）',
    desc: '预授权仅为临时冻结验证，通常数分钟至数日内原路撤销，余额不足会直接报错。',
  },
  {
    id: 'email-phone',
    weight: 10,
    title: '使用常用主力邮箱（Gmail / Outlook）与真实实体手机号',
    desc: '避开临时邮箱、新注册小号邮箱与 VoIP 虚拟接码号。',
  },
  {
    id: 'region-choice',
    weight: 10,
    title: '主区域避开极度拥堵节点，兼顾过审与 ARM 容量',
    desc: '新加坡/首尔长期抢机紧张；大阪、凤凰城、圣何塞等区域通常体验更均衡。',
  },
  {
    id: 'browser-clean',
    weight: 10,
    title: '浏览器关闭广告拦截/指纹插件，单次自然填表',
    desc: '避免频繁刷新验证码、自动填表脚本或同一浏览器残留上次失败的 Cookie。',
  },
  {
    id: 'no-retry-spam',
    weight: 5,
    title: '同卡、同手机号、同设备近期无频繁 ABC 拒审记录',
    desc: '连续触发 ABC 后短时间硬刚通常只会加重风控标记，建议间隔后再换环境尝试。',
  },
];

// 高频拒审与实战排错手册（#21 Accordion）
const PLAYBOOK_ITEMS = [
  {
    id: 'pb-abc',
    code: 'ABC',
    title: '经典 ABC 报错（Error processing transaction）常见诱因与排查',
    paragraphs: [
      'ABC 是 Oracle 注册风控的通用拦截提示，通常不是单一原因，而是「IP 声誉 + 卡 BIN 类型 + 账单一致性 + 浏览器环境」综合评分未过。',
      '排查顺序：① 彻底关闭代理并用手机流量或家宽直连；② 更换实体全币种信用卡（放弃虚拟卡/预付卡）；③ 核对姓名拼音、地址、邮编与银行账单一致；④ 清理浏览器缓存或更换干净设备，避免同一张卡在 24 小时内反复重试。',
    ],
  },
  {
    id: 'pb-tx',
    code: 'TX-ERR',
    title: 'Transaction Error / 预授权扣款失败怎么办？',
    paragraphs: [
      '若银行未收到任何扣款短信，多为发卡行默认关闭了「境外线上无卡交易」或卡组织不支持 OCI 校验（常见于部分银联单标卡与预付卡）。',
      '建议先在银行 App 开启境外无卡支付与小额免密/3DS 验证；若已扣 1 USD / 1.38 SGD 仍被拒，则说明银行侧已放行，问题出在 Oracle 风控侧（同上按 ABC 排查）。',
    ],
  },
  {
    id: 'pb-arm',
    code: 'A1.Flex',
    title: '过审后开不出 ARM（Out of host capacity）的稳妥解法',
    paragraphs: [
      'Always Free 免费层在热门区域（东京、首尔、新加坡、法兰克福）经常出现 ARM A1.Flex 库存不足。先建 2C12G 往往比一次拉满 4C24G 更容易成功。',
      '若长期无货，社区验证最有效的方法是升级 PAYG（按量付费）：升级时会临时冻结约 $100 预授权后解冻，升级后只要资源保持在 Always Free 额度内（4 OCPU / 24 GB RAM / 200 GB 存储）依然不产生费用，且几乎秒开 ARM。',
    ],
  },
  {
    id: 'pb-schema',
    code: 'PIPELINE',
    title: '数据来源与双层监控过滤规范',
    paragraphs: [
      '本看板严格坚持零虚构数据原则：真实数据源 data/cases.json 仅收录来自 Reddit、NodeSeek、V2EX、Linux.do、LowEndTalk 等公开社区的可回溯原帖，并附带原帖直达链接。',
      '双层关键词过滤：实体层（Oracle / OCI / 甲骨文 / 龟壳 / Always Free / A1.Flex / PAYG）× 动作结果层（过审 / 下号 / 升级号 / 二验 / ABC / 预付卡 / 虚拟卡 / approved / upgraded）。',
    ],
  },
];

function daysAgo(n) {
  return new Date(Date.now() - n * 86400e3).toISOString().slice(0, 10);
}

const state = {
  realCases: [],
  demoMode: false,
  activeTab: 'analytics',
  sortBy: 'newest',
  selectedCase: null,
  dataSourceLabel: '',
  checkedSet: loadCheckedSet(),
  openAccordions: new Set(['pb-abc']),
  filters: {
    outcome: 'all',
    region: 'all',
    card: 'all',
    network: 'all',
    window: 'all',
    search: '',
  },
};

function loadCheckedSet() {
  try {
    const raw = localStorage.getItem('oft_preflight_v1');
    if (raw) return new Set(JSON.parse(raw));
  } catch {
    // ignore storage errors
  }
  return new Set();
}

function saveCheckedSet() {
  try {
    localStorage.setItem('oft_preflight_v1', JSON.stringify([...state.checkedSet]));
  } catch {
    // ignore
  }
}

const els = {
  tabs: [...document.querySelectorAll('.t-tab')],
  tabIndicator: document.getElementById('tabIndicator'),
  casesTabCount: document.getElementById('casesTabCount'),
  viewContainer: document.getElementById('viewContainer'),
  missionStrip: document.getElementById('missionStrip'),
  quickDemoBtn: document.getElementById('quickDemoBtn'),
  quickChecklistBtn: document.getElementById('quickChecklistBtn'),
  statusDot: document.getElementById('statusDot'),
  statusText: document.getElementById('statusText'),
  demoToggle: document.getElementById('demoToggle'),
  demoBanner: document.getElementById('demoBanner'),
  exitDemoBtn: document.getElementById('exitDemoBtn'),
  themeToggle: document.getElementById('themeToggle'),
  themeIcon: document.getElementById('themeIcon'),
  themeLabel: document.getElementById('themeLabel'),
  filtersWrap: document.getElementById('filtersWrap'),
  activeChips: document.getElementById('activeChips'),
  kpiGrid: document.getElementById('kpiGrid'),
  fOutcome: document.getElementById('fOutcome'),
  fRegion: document.getElementById('fRegion'),
  fCard: document.getElementById('fCard'),
  fNetwork: document.getElementById('fNetwork'),
  fWindow: document.getElementById('fWindow'),
  fSearch: document.getElementById('fSearch'),
  kpiTotal: document.getElementById('kpiTotal'),
  kpiTotalSub: document.getElementById('kpiTotalSub'),
  kpiRecentTag: document.getElementById('kpiRecentTag'),
  kpiPassRate: document.getElementById('kpiPassRate'),
  kpiPassSub: document.getElementById('kpiPassSub'),
  kpiTopRegion: document.getElementById('kpiTopRegion'),
  kpiTopRegionSub: document.getElementById('kpiTopRegionSub'),
  kpiRisk: document.getElementById('kpiRisk'),
  kpiRiskSub: document.getElementById('kpiRiskSub'),
  drawer: document.getElementById('caseDrawer'),
  drawerBackdrop: document.getElementById('drawerBackdrop'),
  drawerClose: document.getElementById('drawerClose'),
  drawerBadge: document.getElementById('drawerBadge'),
  drawerTitle: document.getElementById('drawerTitle'),
  drawerBody: document.getElementById('drawerBody'),
  drawerLink: document.getElementById('drawerLink'),
  copySourceBtn: document.getElementById('copySourceBtn'),
  copySourceLabel: document.getElementById('copySourceLabel'),
  toast: document.getElementById('toast'),
};

function esc(value) {
  return String(value ?? '未提')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function isPassed(c) {
  return c.outcome === 'approved' || c.outcome === 'upgraded_payg';
}

function activeDataset() {
  return state.demoMode ? DEMO_CASES : state.realCases;
}

function parseDate(d) {
  if (!d) return null;
  const ts = Date.parse(d);
  return Number.isNaN(ts) ? null : ts;
}

function getFilteredCases() {
  const { outcome, region, card, network, window: win, search } = state.filters;
  const now = Date.now();
  const q = search.trim().toLowerCase();

  const list = activeDataset().filter((c) => {
    if (outcome !== 'all' && c.outcome !== outcome) return false;
    if (region !== 'all' && c.home_region !== region) return false;
    if (card !== 'all' && c.card_type !== card) return false;
    if (network !== 'all' && c.ip_type !== network) return false;
    if (win !== 'all') {
      const ts = parseDate(c.posted_at);
      if (!ts || now - ts > Number(win) * 86400e3) return false;
    }
    if (q) {
      const hay = [
        c.source_platform, c.home_region, c.proxy_region, c.card_type,
        c.card_brand, c.card_region, c.error_code, c.info_fill_notes,
        c.key_tips, c.raw_summary, c.arm_a1_note,
      ].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return list.sort((a, b) => {
    if (state.sortBy === 'passed') {
      const diff = Number(isPassed(b)) - Number(isPassed(a));
      if (diff !== 0) return diff;
    } else if (state.sortBy === 'rejected') {
      const diff = Number(b.outcome === 'rejected') - Number(a.outcome === 'rejected');
      if (diff !== 0) return diff;
    }
    return (parseDate(b.posted_at) || 0) - (parseDate(a.posted_at) || 0);
  });
}

function countBy(items, keyFn) {
  const map = new Map();
  for (const item of items) {
    const k = keyFn(item) || 'unknown';
    map.set(k, (map.get(k) || 0) + 1);
  }
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}

function statsByRegion(items) {
  const map = new Map();
  for (const c of items) {
    const key = c.home_region || 'unknown';
    const cur = map.get(key) || { region: key, total: 0, passed: 0, rejected: 0 };
    cur.total += 1;
    if (isPassed(c)) cur.passed += 1;
    if (c.outcome === 'rejected') cur.rejected += 1;
    map.set(key, cur);
  }
  return [...map.values()]
    .map((r) => ({ ...r, rate: r.total ? Math.round((r.passed / r.total) * 100) : 0 }))
    .sort((a, b) => b.rate - a.rate || b.passed - a.passed || b.total - a.total);
}

function animateNumber(el, nextText) {
  if (el.textContent === nextText) return;
  el.textContent = nextText;
  el.classList.remove('t-num-update');
  void el.offsetWidth;
  el.classList.add('t-num-update');
}

function syncRegionOptions() {
  const prev = state.filters.region;
  const regions = [...new Set(activeDataset().map((c) => c.home_region).filter(Boolean))].sort();
  els.fRegion.innerHTML = `<option value="all">全部主区域</option>` +
    regions.map((r) => `<option value="${esc(r)}">${esc(r)}</option>`).join('');
  if (regions.includes(prev)) {
    els.fRegion.value = prev;
  } else {
    state.filters.region = 'all';
    els.fRegion.value = 'all';
  }
}

function updateTabIndicator() {
  const active = els.tabs.find((t) => t.dataset.tab === state.activeTab);
  if (!active) return;
  els.tabIndicator.style.width = `${active.offsetWidth}px`;
  els.tabIndicator.style.transform = `translateX(${active.offsetLeft - 4}px)`;
}

function renderStatus() {
  els.statusText.classList.remove('t-shimmer');
  if (state.demoMode) {
    els.statusDot.classList.remove('is-empty');
    els.statusText.textContent = `演示样本模式 · ${DEMO_CASES.length} 条典型案例`;
    els.quickDemoBtn.textContent = '退出演示模式';
    return;
  }
  const n = state.realCases.length;
  els.statusDot.classList.toggle('is-empty', n === 0);
  els.quickDemoBtn.textContent = n === 0 ? '载入演示样本体验' : '切换演示样本';
  if (n === 0) {
    els.statusText.classList.add('t-shimmer');
    els.statusText.textContent = '真实案例库 0 条 · 等待每日监控入库';
  } else {
    els.statusText.textContent = `真实样本 ${n} 条（来源：${state.dataSourceLabel}）`;
  }
}

function renderFilterChips() {
  const f = state.filters;
  const chips = [];
  if (f.search.trim()) chips.push({ key: 'search', label: `关键词：${f.search.trim()}` });
  if (f.outcome !== 'all') chips.push({ key: 'outcome', label: `结果：${OUTCOME_LABEL[f.outcome] || f.outcome}` });
  if (f.region !== 'all') chips.push({ key: 'region', label: `区域：${f.region}` });
  if (f.card !== 'all') chips.push({ key: 'card', label: `卡种：${CARD_LABEL[f.card] || f.card}` });
  if (f.network !== 'all') chips.push({ key: 'network', label: `网络：${IP_LABEL[f.network] || f.network}` });
  if (f.window !== 'all') chips.push({ key: 'window', label: `近 ${f.window} 天` });

  if (!chips.length) {
    els.activeChips.innerHTML = '';
    return;
  }

  els.activeChips.innerHTML = chips.map((ch) => `
    <span class="filter-chip t-chip-enter">
      <span>${esc(ch.label)}</span>
      <button type="button" data-clear-filter="${esc(ch.key)}" aria-label="移除 ${esc(ch.label)}">×</button>
    </span>
  `).join('') + `<button type="button" class="chip-clear-all" id="clearAllChipsBtn">清空筛选</button>`;

  els.activeChips.querySelectorAll('[data-clear-filter]').forEach((btn) => {
    btn.addEventListener('click', () => clearSingleFilter(btn.dataset.clearFilter));
  });
  const clearAll = document.getElementById('clearAllChipsBtn');
  if (clearAll) clearAll.addEventListener('click', resetFilters);
}

function clearSingleFilter(key) {
  state.filters[key] = key === 'search' ? '' : 'all';
  if (key === 'search') els.fSearch.value = '';
  if (key === 'outcome') els.fOutcome.value = 'all';
  if (key === 'region') els.fRegion.value = 'all';
  if (key === 'card') els.fCard.value = 'all';
  if (key === 'network') els.fNetwork.value = 'all';
  if (key === 'window') els.fWindow.value = 'all';
  renderView();
}

function renderKPIs(list) {
  const total = list.length;
  const approved = list.filter((c) => c.outcome === 'approved').length;
  const upgraded = list.filter((c) => c.outcome === 'upgraded_payg').length;
  const rejected = list.filter((c) => c.outcome === 'rejected');
  const passCount = approved + upgraded;
  const passNum = total ? Math.round((passCount / total) * 100) : null;
  const passRate = passNum !== null ? `${passNum}%` : '—';

  const now = Date.now();
  const d7 = list.filter((c) => {
    const ts = parseDate(c.posted_at);
    return ts && now - ts <= 7 * 86400e3;
  }).length;
  const d30 = list.filter((c) => {
    const ts = parseDate(c.posted_at);
    return ts && now - ts <= 30 * 86400e3;
  }).length;

  const regionStats = statsByRegion(list);
  const bestRegion = regionStats.find((r) => r.passed > 0) || regionStats[0];

  const errCounts = countBy(
    rejected.filter((c) => c.error_code && c.error_code !== '无' && c.error_code !== '未提'),
    (c) => c.error_code,
  );
  const topErr = errCounts[0];

  els.casesTabCount.textContent = String(total);
  els.kpiRecentTag.textContent = `7d: ${d7} · 30d: ${d30}`;
  animateNumber(els.kpiTotal, String(total));
  els.kpiTotalSub.textContent = total
    ? `总收录 ${activeDataset().length} 条中的匹配项`
    : '可先切至“演示样本”或“申请自检”';

  els.kpiPassRate.classList.toggle('is-good', passNum !== null && passNum >= 60);
  els.kpiPassRate.classList.toggle('is-bad', passNum !== null && passNum < 40);
  animateNumber(els.kpiPassRate, passRate);
  els.kpiPassSub.textContent = `${approved} 过审 · ${upgraded} PAYG · ${rejected.length} 拒审`;

  animateNumber(els.kpiTopRegion, bestRegion ? bestRegion.region : '—');
  els.kpiTopRegionSub.textContent = bestRegion
    ? `通过率 ${bestRegion.rate}%（${bestRegion.passed}/${bestRegion.total}）`
    : '暂无区域样本';

  els.kpiRisk.classList.toggle('is-bad', Boolean(topErr));
  animateNumber(els.kpiRisk, topErr ? topErr[0] : (rejected.length ? `${rejected.length} 例拒审` : '—'));
  els.kpiRiskSub.textContent = topErr
    ? `占拒审样本 ${Math.round((topErr[1] / rejected.length) * 100)}%（${topErr[1]}/${rejected.length}）`
    : (rejected.length ? '未记录具体报错码' : '当前筛选无拒审样本');
}

function buildOutcomeDonut(list) {
  const total = list.length;
  const order = ['approved', 'upgraded_payg', 'rejected', 'unknown'];
  const counts = order
    .map((k) => [k, list.filter((c) => c.outcome === k).length])
    .filter(([, n]) => n > 0);

  const r = 50;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  const circles = total === 0
    ? `<circle cx="70" cy="70" r="${r}" fill="none" stroke="var(--border-strong)" stroke-width="15" stroke-dasharray="4 6" />`
    : counts.map(([key, count]) => {
        const len = (count / total) * circ;
        const color = OUTCOME_COLOR[key] || 'var(--text-subtle)';
        const seg = `<circle class="t-donut-seg" cx="70" cy="70" r="${r}" fill="none" stroke="${color}" stroke-width="15" stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 70 70)" />`;
        offset += len;
        return seg;
      }).join('');

  const passPct = total ? Math.round((list.filter(isPassed).length / total) * 100) : 0;

  const legend = counts.map(([key, count]) => `
    <div class="legend-item">
      <span class="legend-left">
        <span class="legend-swatch" style="background:${OUTCOME_COLOR[key]}"></span>
        ${esc(OUTCOME_LABEL[key] || key)}
      </span>
      <span class="legend-val">${count} (${Math.round((count / total) * 100)}%)</span>
    </div>
  `).join('');

  return `
    <section class="panel">
      <div class="panel-header">
        <h3 class="panel-title">结果语义分布</h3>
        <span class="panel-sub">过审 / PAYG / 拒审</span>
      </div>
      <div class="donut-wrap">
        <svg class="donut-svg" viewBox="0 0 140 140" aria-label="结果语义分布">
          ${circles}
          <text x="70" y="66" text-anchor="middle" fill="var(--text)" font-size="22" font-weight="700">${passPct}%</text>
          <text x="70" y="84" text-anchor="middle" fill="var(--text-subtle)" font-size="11">综合过审率</text>
        </svg>
        <div class="legend-list">${legend}</div>
      </div>
    </section>
  `;
}

function buildRegionWinBars(list) {
  const stats = statsByRegion(list).slice(0, 7);
  const rows = stats.map((r) => {
    const color = r.rate >= 65 ? 'var(--good)' : r.rate >= 40 ? 'var(--warn)' : 'var(--bad)';
    return `
      <div class="bar-row">
        <div class="bar-meta">
          <span><strong>${esc(r.region)}</strong></span>
          <span class="bar-meta-right">${r.rate}% · ${r.passed}/${r.total} 通过</span>
        </div>
        <div class="bar-track">
          <div class="t-bar-fill" style="width:${Math.max(6, r.rate)}%;background:${color};"></div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <section class="panel">
      <div class="panel-header">
        <h3 class="panel-title">主区域过审胜率排行</h3>
        <span class="panel-sub">按通过率排序（优先看高胜率区）</span>
      </div>
      <div class="bar-list">${rows}</div>
    </section>
  `;
}

function buildWinMatrix(list) {
  const cards = ['credit', 'debit', 'prepaid', 'virtual'];
  const ips = ['direct', 'residential', 'mobile', 'datacenter'];

  const rowsHtml = cards.map((card) => {
    const cells = ips.map((ip) => {
      const subset = list.filter((c) => c.card_type === card && c.ip_type === ip);
      if (!subset.length) {
        return `<td class="matrix-cell-empty">—</td>`;
      }
      const passed = subset.filter(isPassed).length;
      const rate = Math.round((passed / subset.length) * 100);
      const cls = rate >= 65 ? 'matrix-cell-high' : rate >= 35 ? 'matrix-cell-mid' : 'matrix-cell-low';
      return `<td class="${cls}" title="${CARD_LABEL[card]} + ${IP_LABEL[ip]}：${passed}/${subset.length} 通过">${rate}% <span style="opacity:.75;font-weight:500;">(${passed}/${subset.length})</span></td>`;
    }).join('');
    return `<tr><td class="row-label">${esc(CARD_LABEL[card])}</td>${cells}</tr>`;
  }).join('');

  return `
    <section class="panel" style="margin-bottom:16px;">
      <div class="panel-header">
        <h3 class="panel-title">「卡种 × 网络」过审胜率矩阵</h3>
        <span class="panel-sub">单元格格式：过审率 (通过/样本数) · 一眼定位高胜率与高危雷区</span>
      </div>
      <div class="matrix-wrap">
        <table class="matrix-table">
          <thead>
            <tr>
              <th>卡类型 \\ 网络</th>
              ${ips.map((ip) => `<th>${esc(IP_LABEL[ip])}</th>`).join('')}
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    </section>
  `;
}

function buildActionableSignals(list) {
  const passed = list.filter(isPassed);
  const rejected = list.filter((c) => c.outcome === 'rejected');
  const signals = [];

  if (passed.length) {
    const topCard = countBy(passed, (c) => c.card_type)[0];
    const directLike = passed.filter((c) => c.proxy_used === false || c.ip_type === 'direct' || c.ip_type === 'residential' || c.ip_type === 'mobile').length;
    signals.push({
      tone: 'is-good',
      tag: '推荐组合',
      title: `${CARD_LABEL[topCard[0]] || topCard[0]} + 非机房直连最稳`,
      body: `过审样本中「${CARD_LABEL[topCard[0]] || topCard[0]}」占比最高（${topCard[1]}/${passed.length}），直连/家宽/移动流量占比达 ${Math.round((directLike / passed.length) * 100)}%。`,
    });
  } else {
    signals.push({
      tone: 'is-info',
      tag: '等待过审样本',
      title: '当前筛选下暂无过审案例',
      body: '可点击上方清空筛选条件，或切至“申请自检 & 排错”提前核对风控要点。',
    });
  }

  if (rejected.length) {
    const riskNet = countBy(rejected, (c) => c.ip_type)[0];
    const riskCard = countBy(rejected, (c) => c.card_type)[0];
    signals.push({
      tone: 'is-bad',
      tag: '高危雷区',
      title: `警惕「${CARD_LABEL[riskCard[0]] || riskCard[0]} / ${IP_LABEL[riskNet[0]] || riskNet[0]}」触发风控`,
      body: `共 ${rejected.length} 例拒审中，${CARD_LABEL[riskCard[0]] || riskCard[0]} 出现 ${riskCard[1]} 次，${IP_LABEL[riskNet[0]] || riskNet[0]} 出现 ${riskNet[1]} 次。`,
    });
  } else {
    signals.push({
      tone: 'is-info',
      tag: '风控状态',
      title: '当前筛选无拒审记录',
      body: '该条件下暂无 ABC / Transaction Error 拒审案例，点击任意案例可核对原帖细节。',
    });
  }

  const paygCount = list.filter((c) => c.outcome === 'upgraded_payg').length;
  const armCount = list.filter((c) => c.arm_a1_note && c.arm_a1_note !== '未提').length;
  signals.push({
    tone: 'is-info',
    tag: 'ARM & PAYG',
    title: paygCount ? `升级 PAYG 案例 ${paygCount} 例` : 'ARM A1.Flex 实测记录',
    body: armCount
      ? `共 ${armCount} 条案例记录了 ARM 抢机与容量反馈；热门区无货时，升级 PAYG（$100 临时预授权）仍是最高效路径。`
      : '暂无 ARM A1.Flex 开机记录，后续入库后将自动在此汇总各区余量规律。',
  });

  return `
    <section class="panel" style="margin-bottom:16px;">
      <div class="panel-header">
        <h3 class="panel-title">基于当前样本的决策结论</h3>
        <span class="panel-sub">随筛选实时重算</span>
      </div>
      <div class="signal-grid">
        ${signals.map((s) => `
          <article class="signal-card">
            <span class="signal-tag ${s.tone}">${esc(s.tag)}</span>
            <h4>${esc(s.title)}</h4>
            <p>${esc(s.body)}</p>
          </article>
        `).join('')}
      </div>
    </section>
  `;
}

function buildEmptyState() {
  const isNoRealData = !state.demoMode && state.realCases.length === 0;
  return `
    <div class="empty-state t-view">
      <h2>${isNoRealData ? '真实案例库已就绪，正在等待首批公开案例入库' : '没有符合当前筛选条件的案例'}</h2>
      <p>
        ${isNoRealData
          ? '为保证数据可信，<code>data/cases.json</code> 严禁写入虚构数据。你可以立即载入内置的 8 条演示样本体验完整胜率矩阵与详情抽屉，或先使用「申请自检 & 排错」评估自己的注册条件。'
          : '当前组合筛选过于严格，试试清空部分筛选标签查看完整样本。'}
      </p>
      <div class="empty-actions">
        ${isNoRealData
          ? `
            <button id="tryDemoBtn" class="btn-primary t-press" type="button">载入 8 条演示样本体验</button>
            <button id="goPlaybookBtn" class="btn-ghost t-press" type="button">去做申请前风控自检</button>
          `
          : `<button id="resetFiltersBtn" class="btn-primary t-press" type="button">清空全部筛选</button>`}
      </div>
    </div>
  `;
}

function buildCaseCards(list) {
  if (!list.length) return buildEmptyState();
  return `
    <div class="cases-list">
      ${list.map((c, idx) => `
        <button class="case-card t-row-enter" data-outcome="${esc(c.outcome)}" style="--row-index:${Math.min(idx, 10)}" type="button" data-case-id="${esc(c.id)}">
          <div>
            <p class="case-summary">${esc(c.raw_summary)}</p>
            ${c.key_tips && c.key_tips !== '未提' ? `<p class="case-tip">要点：${esc(c.key_tips)}</p>` : ''}
            <div class="case-tags">
              <span class="tag-chip is-mono">${esc(c.source_platform)}</span>
              <span class="tag-chip">${esc(c.home_region)}</span>
              <span class="tag-chip">${esc(CARD_LABEL[c.card_type] || c.card_type)}${c.card_brand && c.card_brand !== 'unknown' ? ` · ${esc(c.card_brand)}` : ''}${c.card_region && c.card_region !== 'unknown' ? ` (${esc(c.card_region)})` : ''}</span>
              <span class="tag-chip">${esc(IP_LABEL[c.ip_type] || c.ip_type)}</span>
              ${c.error_code && c.error_code !== '无' && c.error_code !== '未提' ? `<span class="tag-chip is-mono is-bad">${esc(c.error_code)}</span>` : ''}
            </div>
          </div>
          <div class="case-right">
            <span class="badge badge-${esc(c.outcome)}">${esc(OUTCOME_LABEL[c.outcome] || c.outcome)}</span>
            <span class="case-date">${esc(c.posted_at)}</span>
          </div>
        </button>
      `).join('')}
    </div>
  `;
}

function buildPlaybookView() {
  const totalWeight = PREFLIGHT_ITEMS.reduce((acc, it) => acc + it.weight, 0);
  const score = PREFLIGHT_ITEMS.reduce((acc, it) => acc + (state.checkedSet.has(it.id) ? it.weight : 0), 0);
  const pct = Math.round((score / totalWeight) * 100);
  const verdict = pct >= 85
    ? { text: '准备充分 · 低风控风险，可尝试提交', color: 'var(--good)' }
    : pct >= 55
      ? { text: '中等风险 · 建议先补齐未勾选项再提交', color: 'var(--warn)' }
      : { text: '高风险状态 · 直接提交极易触发 ABC', color: 'var(--bad)' };

  const checklistHtml = PREFLIGHT_ITEMS.map((item) => {
    const checked = state.checkedSet.has(item.id);
    return `
      <label class="check-row ${checked ? 'is-checked' : ''}">
        <span class="t-checkbox">
          <input type="checkbox" data-check-id="${esc(item.id)}" ${checked ? 'checked' : ''} />
          <span class="t-checkbox-box">
            <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true">
              <path class="t-checkbox-path" d="M3 8.5 6.5 12 13 4.5" />
            </svg>
          </span>
        </span>
        <span class="check-content">
          <span class="check-title-row">
            <span class="check-title">${esc(item.title)}</span>
            <span class="check-weight">+${item.weight}分</span>
          </span>
          <p class="check-desc">${esc(item.desc)}</p>
        </span>
      </label>
    `;
  }).join('');

  const accordionHtml = PLAYBOOK_ITEMS.map((item) => {
    const isOpen = state.openAccordions.has(item.id);
    return `
      <div class="t-accordion-item" data-acc-id="${esc(item.id)}" data-open="${isOpen}">
        <button class="t-accordion-trigger" type="button" aria-expanded="${isOpen}">
          <span class="acc-title-wrap">
            <span class="acc-code">${esc(item.code)}</span>
            <span class="acc-title">${esc(item.title)}</span>
          </span>
          ${ICON_CHEVRON}
        </button>
        <div class="t-accordion-panel">
          <div class="t-accordion-inner">
            <div class="acc-body">
              ${item.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="t-view grid-sidebar">
      <section class="panel">
        <div class="panel-header">
          <h3 class="panel-title">申请前风控自检清单</h3>
          <button id="resetChecklistBtn" class="btn-ghost btn-sm t-press" type="button">重置勾选</button>
        </div>
        <div class="readiness-box">
          <div class="readiness-top">
            <span id="readinessScore" class="readiness-score" style="color:${verdict.color};">${pct}%</span>
            <span id="readinessVerdict" class="readiness-verdict" style="color:${verdict.color};">${esc(verdict.text)}</span>
          </div>
          <div class="bar-track">
            <div id="readinessBar" class="t-bar-fill" style="width:${Math.max(4, pct)}%;background:${verdict.color};"></div>
          </div>
        </div>
        <div class="checklist-list">${checklistHtml}</div>
      </section>

      <section class="panel">
        <div class="panel-header">
          <h3 class="panel-title">高频报错与避坑排错手册</h3>
          <span class="panel-sub">点击展开详情</span>
        </div>
        <div class="accordion-list">${accordionHtml}</div>
      </section>
    </div>
  `;
}

function renderView() {
  const list = getFilteredCases();
  const showDataChrome = state.activeTab !== 'playbook';

  els.filtersWrap.hidden = !showDataChrome || activeDataset().length === 0;
  els.kpiGrid.hidden = !showDataChrome;
  els.missionStrip.hidden = state.demoMode || state.realCases.length > 0;

  renderStatus();
  renderFilterChips();
  renderKPIs(list);
  updateTabIndicator();

  let html = '';

  if (state.activeTab === 'analytics') {
    if (!list.length) {
      html = buildEmptyState();
    } else {
      html = `
        <div class="t-view">
          ${buildWinMatrix(list)}
          <div class="grid-2">
            ${buildOutcomeDonut(list)}
            ${buildRegionWinBars(list)}
          </div>
          ${buildActionableSignals(list)}
          <section class="panel">
            <div class="panel-header">
              <h3 class="panel-title">最新匹配案例</h3>
              <button id="viewAllCasesBtn" class="btn-ghost btn-sm t-press" type="button">查看全部 ${list.length} 条</button>
            </div>
            ${buildCaseCards(list.slice(0, 4))}
          </section>
        </div>
      `;
    }
  } else if (state.activeTab === 'cases') {
    if (!list.length) {
      html = buildEmptyState();
    } else {
      html = `
        <div class="t-view">
          <div class="cases-toolbar">
            <span class="cases-count">共匹配 <strong>${list.length}</strong> 条案例 · 点击任意卡片查看完整字段与原帖</span>
            <div class="sort-pills" role="group" aria-label="排序方式">
              <button class="sort-pill t-press ${state.sortBy === 'newest' ? 'is-active' : ''}" type="button" data-sort="newest">最新发布</button>
              <button class="sort-pill t-press ${state.sortBy === 'passed' ? 'is-active' : ''}" type="button" data-sort="passed">过审优先</button>
              <button class="sort-pill t-press ${state.sortBy === 'rejected' ? 'is-active' : ''}" type="button" data-sort="rejected">拒审优先</button>
            </div>
          </div>
          ${buildCaseCards(list)}
        </div>
      `;
    }
  } else if (state.activeTab === 'playbook') {
    html = buildPlaybookView();
  }

  els.viewContainer.innerHTML = html;
  bindDynamicEvents();
}

function bindDynamicEvents() {
  const tryDemoBtn = document.getElementById('tryDemoBtn');
  if (tryDemoBtn) tryDemoBtn.addEventListener('click', () => setDemoMode(true));

  const goPlaybookBtn = document.getElementById('goPlaybookBtn');
  if (goPlaybookBtn) goPlaybookBtn.addEventListener('click', () => switchTab('playbook'));

  const resetBtn = document.getElementById('resetFiltersBtn');
  if (resetBtn) resetBtn.addEventListener('click', resetFilters);

  const viewAllBtn = document.getElementById('viewAllCasesBtn');
  if (viewAllBtn) viewAllBtn.addEventListener('click', () => switchTab('cases'));

  els.viewContainer.querySelectorAll('[data-sort]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.sortBy = btn.dataset.sort;
      renderView();
    });
  });

  els.viewContainer.querySelectorAll('[data-case-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = activeDataset().find((c) => c.id === btn.dataset.caseId);
      if (target) openDrawer(target);
    });
  });

  els.viewContainer.querySelectorAll('[data-check-id]').forEach((input) => {
    input.addEventListener('change', () => {
      const id = input.dataset.checkId;
      if (input.checked) state.checkedSet.add(id);
      else state.checkedSet.delete(id);
      saveCheckedSet();
      input.closest('.check-row')?.classList.toggle('is-checked', input.checked);
      updateReadinessMeter();
    });
  });

  const resetChecklistBtn = document.getElementById('resetChecklistBtn');
  if (resetChecklistBtn) {
    resetChecklistBtn.addEventListener('click', () => {
      state.checkedSet.clear();
      saveCheckedSet();
      renderView();
    });
  }

  els.viewContainer.querySelectorAll('.t-accordion-item').forEach((item) => {
    const trigger = item.querySelector('.t-accordion-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const id = item.dataset.accId;
      const next = !state.openAccordions.has(id);
      if (next) state.openAccordions.add(id);
      else state.openAccordions.delete(id);
      item.setAttribute('data-open', String(next));
      trigger.setAttribute('aria-expanded', String(next));
    });
  });
}

function updateReadinessMeter() {
  const scoreEl = document.getElementById('readinessScore');
  const verdictEl = document.getElementById('readinessVerdict');
  const barEl = document.getElementById('readinessBar');
  if (!scoreEl || !verdictEl || !barEl) return;

  const totalWeight = PREFLIGHT_ITEMS.reduce((acc, it) => acc + it.weight, 0);
  const score = PREFLIGHT_ITEMS.reduce((acc, it) => acc + (state.checkedSet.has(it.id) ? it.weight : 0), 0);
  const pct = Math.round((score / totalWeight) * 100);
  const verdict = pct >= 85
    ? { text: '准备充分 · 低风控风险，可尝试提交', color: 'var(--good)' }
    : pct >= 55
      ? { text: '中等风险 · 建议先补齐未勾选项再提交', color: 'var(--warn)' }
      : { text: '高风险状态 · 直接提交极易触发 ABC', color: 'var(--bad)' };

  scoreEl.style.color = verdict.color;
  animateNumber(scoreEl, `${pct}%`);
  verdictEl.style.color = verdict.color;
  verdictEl.textContent = verdict.text;
  barEl.style.width = `${Math.max(4, pct)}%`;
  barEl.style.background = verdict.color;
}

function openDrawer(c) {
  state.selectedCase = c;
  els.drawerBadge.innerHTML = `<span class="badge badge-${esc(c.outcome)}">${esc(OUTCOME_LABEL[c.outcome] || c.outcome)}</span>`;
  els.drawerTitle.textContent = `${c.home_region} · ${c.source_platform} (${c.posted_at})`;
  els.drawerLink.href = c.source_url || '#';
  els.copySourceBtn.classList.remove('is-copied');
  els.copySourceLabel.textContent = '复制原帖链接';
  els.drawerBody.innerHTML = `
    <div class="detail-text">
      <strong>案例摘要</strong>
      ${esc(c.raw_summary)}
    </div>
    <div class="detail-grid">
      <div class="detail-box"><span>主区域</span><strong>${esc(c.home_region)}</strong></div>
      <div class="detail-box"><span>代理情况</span><strong>${c.proxy_used === true ? `使用代理 (${esc(c.proxy_region)})` : c.proxy_used === false ? '未用代理 / 直连' : '未提及'}</strong></div>
      <div class="detail-box"><span>网络 / IP 类型</span><strong>${esc(IP_LABEL[c.ip_type] || c.ip_type)}</strong></div>
      <div class="detail-box"><span>卡种 / 品牌 / 发卡地</span><strong>${esc(CARD_LABEL[c.card_type] || c.card_type)} · ${esc(c.card_brand)} · ${esc(c.card_region)}</strong></div>
      <div class="detail-box"><span>报错代码</span><strong>${esc(c.error_code)}</strong></div>
      <div class="detail-box"><span>采集时间</span><strong>${esc(c.collected_at)}</strong></div>
    </div>
    <div class="detail-text"><strong>关键经验与避坑</strong>${esc(c.key_tips)}</div>
    <div class="detail-text"><strong>预授权扣款说明</strong>${esc(c.preauth_note)}</div>
    <div class="detail-text"><strong>邮箱 / 地址 / 手机填写细节</strong>${esc(c.info_fill_notes)}</div>
    <div class="detail-text"><strong>ARM A1.Flex 开机与容量说明</strong>${esc(c.arm_a1_note)}</div>
  `;
  els.drawer.classList.add('is-open');
  els.drawerBackdrop.classList.add('is-open');
}

function closeDrawer() {
  els.drawer.classList.remove('is-open');
  els.drawerBackdrop.classList.remove('is-open');
}

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add('is-visible');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => els.toast.classList.remove('is-visible'), 2000);
}

function setDemoMode(on) {
  state.demoMode = Boolean(on);
  els.demoToggle.setAttribute('aria-checked', String(state.demoMode));
  els.demoBanner.hidden = !state.demoMode;
  syncRegionOptions();
  renderView();
}

function resetFilters() {
  state.filters = { outcome: 'all', region: 'all', card: 'all', network: 'all', window: 'all', search: '' };
  els.fOutcome.value = 'all';
  els.fRegion.value = 'all';
  els.fCard.value = 'all';
  els.fNetwork.value = 'all';
  els.fWindow.value = 'all';
  els.fSearch.value = '';
  renderView();
}

function switchTab(nextTab) {
  if (state.activeTab === nextTab) return;
  const run = () => {
    state.activeTab = nextTab;
    els.tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === nextTab)));
    renderView();
  };
  if (document.startViewTransition) {
    document.startViewTransition(run);
  } else {
    run();
  }
}

function syncThemeIcon() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  els.themeIcon.innerHTML = isDark ? ICON_SUN : ICON_MOON;
  els.themeLabel.textContent = isDark ? '浅色' : '深色';
}

async function loadCases() {
  const candidates = [
    { url: '/api/cases', label: '/api/cases' },
    { url: './data/cases.json', label: 'data/cases.json' },
  ];
  for (const cand of candidates) {
    try {
      const res = await fetch(cand.url, { headers: { accept: 'application/json' } });
      if (!res.ok) continue;
      const json = await res.json();
      const arr = Array.isArray(json) ? json : Array.isArray(json.cases) ? json.cases : null;
      if (arr !== null) {
        state.realCases = arr;
        state.dataSourceLabel = cand.label;
        return;
      }
    } catch {
      // Try next fallback
    }
  }
  state.realCases = [];
  state.dataSourceLabel = 'data/cases.json';
}

function bindEvents() {
  els.tabs.forEach((tab) => tab.addEventListener('click', () => switchTab(tab.dataset.tab)));
  window.addEventListener('resize', updateTabIndicator);

  els.demoToggle.addEventListener('click', () => setDemoMode(!state.demoMode));
  els.quickDemoBtn.addEventListener('click', () => {
    setDemoMode(!state.demoMode);
    if (state.demoMode && state.activeTab === 'playbook') switchTab('analytics');
  });
  els.quickChecklistBtn.addEventListener('click', () => switchTab('playbook'));
  els.exitDemoBtn.addEventListener('click', () => setDemoMode(false));

  els.themeToggle.addEventListener('click', () => {
    const html = document.documentElement;
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    syncThemeIcon();
    updateTabIndicator();
  });

  els.fOutcome.addEventListener('change', (e) => { state.filters.outcome = e.target.value; renderView(); });
  els.fRegion.addEventListener('change', (e) => { state.filters.region = e.target.value; renderView(); });
  els.fCard.addEventListener('change', (e) => { state.filters.card = e.target.value; renderView(); });
  els.fNetwork.addEventListener('change', (e) => { state.filters.network = e.target.value; renderView(); });
  els.fWindow.addEventListener('change', (e) => { state.filters.window = e.target.value; renderView(); });
  els.fSearch.addEventListener('input', (e) => { state.filters.search = e.target.value; renderView(); });

  els.drawerClose.addEventListener('click', closeDrawer);
  els.drawerBackdrop.addEventListener('click', closeDrawer);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  els.copySourceBtn.addEventListener('click', async () => {
    const url = state.selectedCase?.source_url;
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      els.copySourceBtn.classList.add('is-copied');
      els.copySourceLabel.textContent = '已复制链接';
      showToast('已复制原帖链接');
      clearTimeout(els.copySourceBtn._timer);
      els.copySourceBtn._timer = setTimeout(() => {
        els.copySourceBtn.classList.remove('is-copied');
        els.copySourceLabel.textContent = '复制原帖链接';
      }, 1500);
    } catch {
      showToast('复制失败，请手动复制');
    }
  });
}

(async function init() {
  syncThemeIcon();
  bindEvents();
  await loadCases();
  syncRegionOptions();
  renderView();
})();
