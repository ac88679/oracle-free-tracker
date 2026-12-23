// Oracle Free Tracker Dashboard (Vanilla ES Module, zero runtime deps)
// Real-data-only dashboard using transitions.dev CSS tokens + studio-motion.js

const OUTCOME_LABEL = {
  approved: '过审通过',
  upgraded_payg: '升级 PAYG',
  rejected: '拒审 / ABC',
  unknown: '未明确',
};

const OUTCOME_COLOR = {
  approved: 'var(--good)',
  upgraded_payg: 'var(--warn)',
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

const PREFLIGHT_ITEMS = [
  { id: 'net-clean', weight: 20, title: '关闭代理，使用本地直连 / 家宽或手机 5G 流量', desc: '避免机房 IP、机场节点或与账单国家不一致的出口 IP；提交全程保持网络稳定。' },
  { id: 'card-physical', weight: 20, title: '准备实体双币/外币信用卡（优先 Visa / Mastercard）', desc: '预付卡与虚拟卡拒审率极高；实体借记卡需确认已开启境外无卡支付权限。' },
  { id: 'billing-match', weight: 15, title: '姓名拼音与账单地址和发卡行留存信息一致', desc: '如实填写英文/拼音地址与邮编，不要随意编造海外虚假地址或免税州地址。' },
  { id: 'balance-ready', weight: 10, title: '卡内预留足够额度（注册 ~1.38 SGD / 升级 PAYG $100）', desc: '预授权仅为临时冻结验证，通常数分钟至数日内原路撤销，余额不足会直接报错。' },
  { id: 'email-phone', weight: 10, title: '使用常用主力邮箱（Gmail / Outlook）与真实实体手机号', desc: '避开临时邮箱、新注册小号邮箱与 VoIP 虚拟接码号。' },
  { id: 'region-choice', weight: 10, title: '主区域避开极度拥堵节点，兼顾过审与 ARM 容量', desc: '新加坡/首尔长期抢机紧张；大阪、凤凰城、圣何塞等区域通常体验更均衡。' },
  { id: 'browser-clean', weight: 10, title: '浏览器关闭广告拦截/指纹插件，单次自然填表', desc: '避免频繁刷新验证码、自动填表脚本或同一浏览器残留上次失败的 Cookie。' },
  { id: 'no-retry-spam', weight: 5, title: '同卡、同手机号、同设备近期无频繁 ABC 拒审记录', desc: '连续触发 ABC 后短时间硬刚通常只会加重风控标记，建议间隔后再换环境尝试。' },
];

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
      '本看板严格坚持零虚构数据原则：真实数据源 data/cases.json 仅收录来自 Reddit、NodeSeek、V2EX、Linux.do、Oracle Community 等公开社区的可回溯原帖，并附带原帖直达链接。',
      '双层关键词过滤：实体层（Oracle / OCI / 甲骨文 / 龟壳 / Always Free / A1.Flex / PAYG）× 动作结果层（过审 / 下号 / 升级号 / 二验 / ABC / 预付卡 / 虚拟卡 / approved / upgraded）。',
    ],
  },
];

const STORAGE_KEY = 'oft_preflight_checked_v1';

const state = {
  realCases: [],
  dataSourceLabel: 'data/cases.json',
  activeTab: 'analytics',
  sortBy: 'newest',
  filters: { outcome: 'all', region: 'all', card: 'all', network: 'all', window: 'all', search: '' },
  checkedIds: loadCheckedSet(),
  openPlaybooks: new Set(['pb-abc']),
  selectedCase: null,
};

function loadCheckedSet() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveCheckedSet() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.checkedIds]));
  } catch {}
}

const els = {
  tabs: [...document.querySelectorAll('.t-tab')],
  tabIndicator: document.getElementById('tabIndicator'),
  casesTabCount: document.getElementById('casesTabCount'),
  statusDot: document.getElementById('statusDot'),
  statusText: document.getElementById('statusText'),
  quickChecklistBtn: document.getElementById('quickChecklistBtn'),
  themeToggle: document.getElementById('themeToggle'),
  themeIcon: document.getElementById('themeIcon'),
  themeLabel: document.getElementById('themeLabel'),
  filtersWrap: document.getElementById('filtersWrap'),
  fSearch: document.getElementById('fSearch'),
  fOutcome: document.getElementById('fOutcome'),
  fRegion: document.getElementById('fRegion'),
  fCard: document.getElementById('fCard'),
  fNetwork: document.getElementById('fNetwork'),
  fWindow: document.getElementById('fWindow'),
  activeChips: document.getElementById('activeChips'),
  kpiGrid: document.getElementById('kpiGrid'),
  kpiTotal: document.getElementById('kpiTotal'),
  kpiRecentTag: document.getElementById('kpiRecentTag'),
  kpiTotalSub: document.getElementById('kpiTotalSub'),
  kpiPassRate: document.getElementById('kpiPassRate'),
  kpiPassSub: document.getElementById('kpiPassSub'),
  kpiTopRegion: document.getElementById('kpiTopRegion'),
  kpiTopRegionSub: document.getElementById('kpiTopRegionSub'),
  kpiRisk: document.getElementById('kpiRisk'),
  kpiRiskSub: document.getElementById('kpiRiskSub'),
  viewContainer: document.getElementById('viewContainer'),
  drawerBackdrop: document.getElementById('drawerBackdrop'),
  drawer: document.getElementById('caseDrawer'),
  drawerBadge: document.getElementById('drawerBadge'),
  drawerTitle: document.getElementById('drawerTitle'),
  drawerBody: document.getElementById('drawerBody'),
  drawerLink: document.getElementById('drawerLink'),
  drawerClose: document.getElementById('drawerClose'),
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

function parseDate(d) {
  if (!d || d === 'unknown') return 0;
  const ts = Date.parse(d);
  return Number.isNaN(ts) ? 0 : ts;
}

function getFilteredCases() {
  const now = Date.now();
  const q = state.filters.search.trim().toLowerCase();
  const list = state.realCases.filter((c) => {
    if (state.filters.outcome !== 'all' && c.outcome !== state.filters.outcome) return false;
    if (state.filters.region !== 'all' && c.home_region !== state.filters.region) return false;
    if (state.filters.card !== 'all' && c.card_type !== state.filters.card) return false;
    if (state.filters.network !== 'all' && c.ip_type !== state.filters.network) return false;
    if (state.filters.window !== 'all') {
      const days = Number(state.filters.window);
      const ts = parseDate(c.posted_at);
      if (!ts || now - ts > days * 86400000) return false;
    }
    if (q) {
      const hay = [
        c.home_region, c.source_platform, c.card_brand, c.card_region,
        c.error_code, c.key_tips, c.raw_summary, c.info_fill_notes, c.arm_a1_note,
      ].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (state.sortBy === 'pass_first') {
    list.sort((a, b) => Number(isPassed(b)) - Number(isPassed(a)) || parseDate(b.posted_at) - parseDate(a.posted_at));
  } else if (state.sortBy === 'reject_first') {
    list.sort((a, b) => Number(b.outcome === 'rejected') - Number(a.outcome === 'rejected') || parseDate(b.posted_at) - parseDate(a.posted_at));
  } else {
    list.sort((a, b) => parseDate(b.posted_at) - parseDate(a.posted_at));
  }
  return list;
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
    const r = c.home_region && c.home_region !== 'unknown' ? c.home_region : '未提及区域';
    const cur = map.get(r) || { region: r, total: 0, passed: 0, rejected: 0 };
    cur.total += 1;
    if (isPassed(c)) cur.passed += 1;
    if (c.outcome === 'rejected') cur.rejected += 1;
    map.set(r, cur);
  }
  return [...map.values()]
    .map((s) => ({ ...s, rate: s.total ? Math.round((s.passed / s.total) * 100) : 0 }))
    .sort((a, b) => b.rate - a.rate || b.total - a.total);
}

function animateNumber(el, nextText) {
  if (!el || el.textContent === nextText) return;
  el.classList.remove('t-num-update');
  void el.offsetWidth;
  el.textContent = nextText;
  el.classList.add('t-num-update');
}

function syncRegionOptions() {
  const regions = [...new Set(state.realCases.map((c) => c.home_region).filter((r) => r && r !== 'unknown'))].sort();
  const prev = state.filters.region;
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
  if (!active || !els.tabIndicator) return;
  els.tabIndicator.style.width = `${active.offsetWidth}px`;
  els.tabIndicator.style.transform = `translateX(${active.offsetLeft}px)`;
}

function renderStatus() {
  const n = state.realCases.length;
  els.statusText.classList.remove('t-shimmer');
  if (n > 0) {
    els.statusDot.className = 'status-dot';
    els.statusText.textContent = `已同步 ${n} 条真实案例 · ${state.dataSourceLabel}`;
  } else {
    els.statusDot.className = 'status-dot is-empty';
    els.statusText.classList.add('t-shimmer');
    els.statusText.textContent = `已连接 ${state.dataSourceLabel} · 当前 0 条真实案例`;
  }
}

function renderFilterChips() {
  const chips = [];
  if (state.filters.outcome !== 'all') chips.push({ key: 'outcome', label: `结果: ${OUTCOME_LABEL[state.filters.outcome] || state.filters.outcome}` });
  if (state.filters.region !== 'all') chips.push({ key: 'region', label: `区域: ${state.filters.region}` });
  if (state.filters.card !== 'all') chips.push({ key: 'card', label: `卡种: ${CARD_LABEL[state.filters.card] || state.filters.card}` });
  if (state.filters.network !== 'all') chips.push({ key: 'network', label: `网络: ${IP_LABEL[state.filters.network] || state.filters.network}` });
  if (state.filters.window !== 'all') chips.push({ key: 'window', label: `时间: 近 ${state.filters.window} 天` });
  if (state.filters.search.trim()) chips.push({ key: 'search', label: `关键词: "${state.filters.search.trim()}"` });

  if (!chips.length) {
    els.activeChips.innerHTML = '';
    return;
  }
  els.activeChips.innerHTML = chips.map((c) => `
    <button class="filter-chip t-chip-enter" type="button" data-clear-key="${c.key}">
      <span>${esc(c.label)}</span><span aria-hidden="true">×</span>
    </button>
  `).join('') + `<button class="filter-chip-clear" type="button" id="clearAllFiltersBtn">清空全部</button>`;

  els.activeChips.querySelectorAll('[data-clear-key]').forEach((btn) => {
    btn.addEventListener('click', () => clearSingleFilter(btn.dataset.clearKey));
  });
  const clearBtn = document.getElementById('clearAllFiltersBtn');
  if (clearBtn) clearBtn.addEventListener('click', resetFilters);
}

function clearSingleFilter(key) {
  if (key === 'search') {
    state.filters.search = '';
    els.fSearch.value = '';
  } else {
    state.filters[key] = 'all';
    const map = { outcome: els.fOutcome, region: els.fRegion, card: els.fCard, network: els.fNetwork, window: els.fWindow };
    if (map[key]) map[key].value = 'all';
  }
  renderView();
}

function renderKPIs(list) {
  const total = list.length;
  const now = Date.now();
  const d7 = list.filter((c) => { const ts = parseDate(c.posted_at); return ts && now - ts <= 7 * 86400000; }).length;
  const d30 = list.filter((c) => { const ts = parseDate(c.posted_at); return ts && now - ts <= 30 * 86400000; }).length;
  const approved = list.filter((c) => c.outcome === 'approved').length;
  const payg = list.filter((c) => c.outcome === 'upgraded_payg').length;
  const rejected = list.filter((c) => c.outcome === 'rejected').length;
  const passed = approved + payg;

  els.casesTabCount.textContent = String(total);
  animateNumber(els.kpiTotal, String(total));
  els.kpiRecentTag.textContent = `7d: ${d7} · 30d: ${d30}`;
  els.kpiTotalSub.textContent = total
    ? `覆盖 ${new Set(list.map((c) => c.source_platform)).size} 个社区来源`
    : '等待定时监控同步真实案例';

  if (total > 0) {
    const rate = Math.round((passed / total) * 100);
    animateNumber(els.kpiPassRate, `${rate}%`);
    els.kpiPassSub.textContent = `${approved} 直接过审 · ${payg} 升级 PAYG · ${rejected} 拒审`;
  } else {
    animateNumber(els.kpiPassRate, '—');
    els.kpiPassSub.textContent = '暂无样本统计';
  }

  const regionStats = statsByRegion(list).filter((r) => r.region !== '未提及区域');
  if (regionStats.length) {
    const best = regionStats[0];
    animateNumber(els.kpiTopRegion, best.region);
    els.kpiTopRegionSub.textContent = `过审率 ${best.rate}%（${best.passed}/${best.total}）`;
  } else {
    animateNumber(els.kpiTopRegion, '—');
    els.kpiTopRegionSub.textContent = '暂无区域样本';
  }

  const rejList = list.filter((c) => c.outcome === 'rejected');
  if (rejList.length) {
    const topErr = countBy(rejList, (c) => (c.error_code && c.error_code !== '无' ? c.error_code : '未注明报错'))[0];
    const topNet = countBy(rejList, (c) => IP_LABEL[c.ip_type] || c.ip_type)[0];
    animateNumber(els.kpiRisk, topErr[0]);
    els.kpiRiskSub.textContent = `${topErr[1]}/${rejList.length} 拒审 · 高频网络：${topNet[0]}`;
  } else if (total > 0) {
    animateNumber(els.kpiRisk, '0 拒审');
    els.kpiRiskSub.textContent = '当前筛选样本全部通过';
  } else {
    animateNumber(els.kpiRisk, '—');
    els.kpiRiskSub.textContent = '暂无拒审统计';
  }
}

function buildOutcomeDonut(list) {
  const total = list.length;
  const order = ['approved', 'upgraded_payg', 'rejected', 'unknown'];
  const counts = order
    .map((k) => ({ key: k, label: OUTCOME_LABEL[k], color: OUTCOME_COLOR[k], val: list.filter((c) => c.outcome === k).length }))
    .filter((d) => d.val > 0);

  const r = 52;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  const segments = counts.map((d) => {
    const len = total ? (d.val / total) * circ : 0;
    const seg = `<circle class="t-donut-seg" cx="72" cy="72" r="${r}" fill="none" stroke="${d.color}" stroke-width="14" stroke-dasharray="${len.toFixed(2)} ${(circ - len).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 72 72)" />`;
    offset += len;
    return seg;
  }).join('');

  const passRate = total ? Math.round((list.filter(isPassed).length / total) * 100) : 0;

  return `
    <div class="donut-wrap">
      <svg class="donut-svg" viewBox="0 0 144 144" aria-label="注册结果分布环形图">
        <circle cx="72" cy="72" r="${r}" fill="none" stroke="var(--card-border)" stroke-width="14" />
        ${segments}
        <text x="72" y="69" text-anchor="middle" fill="var(--text)" font-size="22" font-weight="600">${passRate}%</text>
        <text x="72" y="88" text-anchor="middle" fill="var(--text-muted)" font-size="11">综合过审</text>
      </svg>
      <div class="donut-legend">
        ${counts.map((d) => `
          <div class="legend-row">
            <span class="legend-left">
              <span class="legend-swatch" style="background:${d.color};"></span>
              <span>${esc(d.label)}</span>
            </span>
            <span class="legend-val">${d.val} (${Math.round((d.val / total) * 100)}%)</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function buildRegionWinBars(list) {
  const stats = statsByRegion(list).slice(0, 6);
  if (!stats.length) return `<p class="panel-sub">暂无区域数据</p>`;
  return `
    <div class="bar-list">
      ${stats.map((s) => {
        const tone = s.rate >= 65 ? 'is-good' : s.rate >= 35 ? 'is-warn' : 'is-bad';
        return `
          <div class="bar-row">
            <div class="bar-meta">
              <span class="bar-name">${esc(s.region)}</span>
              <span class="bar-stat">${s.rate}%（${s.passed}/${s.total}）</span>
            </div>
            <div class="bar-track">
              <div class="bar-fill ${tone}" style="width:${Math.max(s.rate, 6)}%;"></div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function buildWinMatrix(list) {
  const baseCards = ['credit', 'debit', 'prepaid', 'virtual'];
  const baseIps = ['direct', 'residential', 'mobile', 'datacenter'];
  const normCard = (v) => (baseCards.includes(v) ? v : 'unknown');
  const normIp = (v) => (baseIps.includes(v) ? v : 'unknown');

  const cards = [...baseCards];
  if (list.some((c) => normCard(c.card_type) === 'unknown')) cards.push('unknown');
  const ips = [...baseIps];
  if (list.some((c) => normIp(c.ip_type) === 'unknown')) ips.push('unknown');

  const rowsHtml = cards.map((card) => {
    const cells = ips.map((ip) => {
      const subset = list.filter((c) => normCard(c.card_type) === card && normIp(c.ip_type) === ip);
      if (!subset.length) return `<td class="matrix-cell-empty">—</td>`;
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
        <div class="panel-title-group">
          <span class="panel-index">01</span>
          <h3 class="panel-title">「卡种 × 网络」过审胜率矩阵</h3>
          <span class="panel-sub">格式：过审率 (通过/样本数)</span>
        </div>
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
    const directLike = passed.filter((c) => c.proxy_used === false || ['direct', 'residential', 'mobile'].includes(c.ip_type)).length;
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
      body: '可清空筛选条件，或切至“申请自检 & 排错”提前核对风控要点。',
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
      tone: 'is-good',
      tag: '风控平稳',
      title: '当前筛选无拒审记录',
      body: '建议仍按申请前自检清单逐项确认，避免同设备短期重复提交。',
    });
  }

  const armMentioned = list.filter((c) => c.arm_a1_note && c.arm_a1_note !== '未提' && c.arm_a1_note !== 'unknown');
  const paygCount = list.filter((c) => c.outcome === 'upgraded_payg').length;
  signals.push({
    tone: 'is-warn',
    tag: 'ARM & PAYG',
    title: paygCount ? `已有 ${paygCount} 例通过升级 PAYG 解锁容量` : '热门区 ARM 缺货时优先考虑 PAYG',
    body: armMentioned.length
      ? `${armMentioned.length} 条案例记录了 ARM 开机反馈，可切至“案例库”点击单条查看实操细节。`
      : '东京、首尔、新加坡免费层常年缺货，建议优先备选大阪/凤凰城或升级 PAYG。',
  });

  return `
    <section class="signal-grid" aria-label="关键情报结论">
      ${signals.map((s) => `
        <article class="signal-card ${s.tone}">
          <span class="signal-tag">${esc(s.tag)}</span>
          <h3 class="signal-title">${esc(s.title)}</h3>
          <p class="signal-body">${esc(s.body)}</p>
        </article>
      `).join('')}
    </section>
  `;
}

function buildEmptyState() {
  const isNoRealData = state.realCases.length === 0;
  return `
    <section class="panel">
      <div class="empty-state">
        <h3>${isNoRealData ? '真实案例库暂未入库（0 条）' : '没有符合当前筛选条件的案例'}</h3>
        <p>${isNoRealData
          ? '为保证数据真实可靠，仓库不会自动写入虚构样本。等待定时监控同步真实帖子期间，你可以先完成申请前风控自检。'
          : '请尝试放宽筛选条件，或点击下方按钮一键重置。'}</p>
        <div class="empty-actions">
          ${isNoRealData
            ? `<button id="goPlaybookBtn" class="btn-primary t-press" type="button">去做申请前风控自检</button>`
            : `<button id="resetFiltersBtn" class="btn-primary t-press" type="button">重置全部筛选</button>`}
        </div>
      </div>
    </section>
  `;
}

function outcomeBadgeClass(o) {
  if (o === 'approved') return 'is-approved';
  if (o === 'upgraded_payg') return 'is-payg';
  if (o === 'rejected') return 'is-rejected';
  return 'is-unknown';
}

function buildCasesTable(list) {
  if (!list.length) return buildEmptyState();
  return `
    <section class="panel">
      <div class="panel-header">
        <div class="panel-title-group">
          <span class="panel-index">02</span>
          <h3 class="panel-title">已核验案例明细（${list.length}）</h3>
          <span class="panel-sub">点击任意一行查看完整卡种、预授权、填表细节与原帖链接</span>
        </div>
        <select id="sortSelect" aria-label="排序方式" style="height:30px;padding:0 10px;border-radius:999px;border:1px solid var(--card-border);background:var(--chip-bg);color:var(--text);font-size:12px;cursor:pointer;">
          <option value="newest" ${state.sortBy === 'newest' ? 'selected' : ''}>按最新发布</option>
          <option value="pass_first" ${state.sortBy === 'pass_first' ? 'selected' : ''}>过审优先</option>
          <option value="reject_first" ${state.sortBy === 'reject_first' ? 'selected' : ''}>拒审/ABC 优先</option>
        </select>
      </div>
      <div class="table-wrap">
        <table class="cases-table">
          <thead>
            <tr>
              <th>结果</th>
              <th>主区域</th>
              <th>卡种 / 品牌</th>
              <th>网络类型</th>
              <th>报错码</th>
              <th>摘要与要点</th>
              <th>来源 / 日期</th>
            </tr>
          </thead>
          <tbody>
            ${list.map((c, idx) => `
              <tr class="t-row-enter" data-case-id="${esc(c.id)}" style="animation-delay:${Math.min(idx * 25, 220)}ms;">
                <td><span class="badge ${outcomeBadgeClass(c.outcome)}">${esc(OUTCOME_LABEL[c.outcome] || c.outcome)}</span></td>
                <td><strong>${esc(c.home_region && c.home_region !== 'unknown' ? c.home_region : '未提及')}</strong></td>
                <td>${esc(CARD_LABEL[c.card_type] || c.card_type)}${c.card_brand && c.card_brand !== 'unknown' ? ` · ${esc(c.card_brand)}` : ''}</td>
                <td>${esc(IP_LABEL[c.ip_type] || c.ip_type)}</td>
                <td><span class="mono-chip">${esc(c.error_code || '无')}</span></td>
                <td class="summary-cell" title="${esc(c.raw_summary || c.key_tips)}">${esc(c.raw_summary || c.key_tips)}</td>
                <td><span class="mono-chip">${esc(c.source_platform)} · ${esc(c.posted_at)}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function buildPlaybookView() {
  return `
    <section class="playbook-grid">
      <div class="panel">
        <div class="panel-header">
          <div class="panel-title-group">
            <span class="panel-index">01</span>
            <h3 class="panel-title">申请前风控自检清单</h3>
            <span class="panel-sub">勾选自动保存在本地浏览器</span>
          </div>
          <button id="resetChecklistBtn" class="btn-secondary btn-sm t-press" type="button">重置清单</button>
        </div>

        <div class="score-bar-wrap">
          <div class="score-top">
            <div>
              <span id="readinessScore" class="score-num">0</span>
              <span style="font-size:13px;color:var(--text-muted);"> / 100 分</span>
            </div>
            <span id="readinessVerdict" class="score-verdict">请先勾选已确认项</span>
          </div>
          <div class="bar-track" style="height:8px;">
            <div id="readinessFill" class="bar-fill" style="width:0%;"></div>
          </div>
        </div>

        <div class="checklist">
          ${PREFLIGHT_ITEMS.map((item) => {
            const done = state.checkedIds.has(item.id);
            return `
              <div class="check-item ${done ? 'is-done' : ''}" role="checkbox" tabindex="0" aria-checked="${done}" data-check-id="${item.id}">
                <span class="check-box" aria-hidden="true">
                  ${done ? `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>` : ''}
                </span>
                <div>
                  <p class="check-title">${esc(item.title)}</p>
                  <p class="check-desc">${esc(item.desc)}</p>
                </div>
                <span class="check-weight">+${item.weight}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <div class="panel-title-group">
            <span class="panel-index">02</span>
            <h3 class="panel-title">高频报错与排错手册</h3>
          </div>
        </div>
        <div class="accordion-list">
          ${PLAYBOOK_ITEMS.map((pb) => {
            const open = state.openPlaybooks.has(pb.id);
            return `
              <div class="accordion-item ${open ? 'is-open' : ''}" data-pb-id="${pb.id}">
                <button class="accordion-trigger" type="button" aria-expanded="${open}">
                  <span><span class="mono-chip" style="margin-right:8px;">${esc(pb.code)}</span>${esc(pb.title)}</span>
                  ${ICON_CHEVRON}
                </button>
                <div class="accordion-body" ${open ? '' : 'hidden'}>
                  ${pb.paragraphs.map((p) => `<p style="margin:0 0 8px;">${esc(p)}</p>`).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </section>
  `;
}

function updateReadinessMeter() {
  const scoreEl = document.getElementById('readinessScore');
  const verdictEl = document.getElementById('readinessVerdict');
  const fillEl = document.getElementById('readinessFill');
  if (!scoreEl || !verdictEl || !fillEl) return;

  const score = PREFLIGHT_ITEMS.reduce((sum, item) => sum + (state.checkedIds.has(item.id) ? item.weight : 0), 0);
  scoreEl.textContent = String(score);
  fillEl.style.width = `${score}%`;
  fillEl.className = `bar-fill ${score >= 80 ? 'is-good' : score >= 50 ? 'is-warn' : 'is-bad'}`;
  verdictEl.textContent = score >= 85
    ? '风控准备充分，建议直接提交'
    : score >= 60
      ? '基本达标，建议补齐剩余关键项'
      : '高风险状态，直接提交极易触发 ABC';
}

function renderView() {
  const list = getFilteredCases();
  renderStatus();
  renderFilterChips();
  renderKPIs(list);
  updateTabIndicator();

  const isPlaybook = state.activeTab === 'playbook';
  els.filtersWrap.hidden = isPlaybook;
  els.kpiGrid.hidden = isPlaybook;

  if (state.activeTab === 'analytics') {
    if (!list.length) {
      els.viewContainer.innerHTML = buildEmptyState();
    } else {
      els.viewContainer.innerHTML = `
        ${buildActionableSignals(list)}
        ${buildWinMatrix(list)}
        <div class="analytics-grid">
          <section class="panel">
            <div class="panel-header">
              <div class="panel-title-group">
                <span class="panel-index">02</span>
                <h3 class="panel-title">结果语义分布</h3>
              </div>
            </div>
            ${buildOutcomeDonut(list)}
          </section>
          <section class="panel">
            <div class="panel-header">
              <div class="panel-title-group">
                <span class="panel-index">03</span>
                <h3 class="panel-title">主区域过审胜率排行</h3>
              </div>
            </div>
            ${buildRegionWinBars(list)}
          </section>
        </div>
      `;
    }
  } else if (state.activeTab === 'cases') {
    els.viewContainer.innerHTML = buildCasesTable(list);
  } else {
    els.viewContainer.innerHTML = buildPlaybookView();
    updateReadinessMeter();
  }

  bindDynamicEvents();
}

function bindDynamicEvents() {
  const goPlaybookBtn = document.getElementById('goPlaybookBtn');
  if (goPlaybookBtn) goPlaybookBtn.addEventListener('click', () => switchTab('playbook'));

  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  if (resetFiltersBtn) resetFiltersBtn.addEventListener('click', resetFilters);

  const sortSelect = document.getElementById('sortSelect');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderView();
    });
  }

  els.viewContainer.querySelectorAll('[data-case-id]').forEach((row) => {
    row.addEventListener('click', () => {
      const found = state.realCases.find((c) => c.id === row.dataset.caseId);
      if (found) openDrawer(found);
    });
  });

  els.viewContainer.querySelectorAll('[data-check-id]').forEach((item) => {
    const toggle = () => {
      const id = item.dataset.checkId;
      if (state.checkedIds.has(id)) state.checkedIds.delete(id);
      else state.checkedIds.add(id);
      saveCheckedSet();
      renderView();
    };
    item.addEventListener('click', toggle);
    item.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        toggle();
      }
    });
  });

  const resetChecklistBtn = document.getElementById('resetChecklistBtn');
  if (resetChecklistBtn) {
    resetChecklistBtn.addEventListener('click', () => {
      state.checkedIds.clear();
      saveCheckedSet();
      renderView();
    });
  }

  els.viewContainer.querySelectorAll('[data-pb-id] .accordion-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.closest('[data-pb-id]').dataset.pbId;
      if (state.openPlaybooks.has(id)) state.openPlaybooks.delete(id);
      else state.openPlaybooks.add(id);
      renderView();
    });
  });
}

function openDrawer(c) {
  state.selectedCase = c;
  els.drawerBadge.innerHTML = `<span class="badge ${outcomeBadgeClass(c.outcome)}">${esc(OUTCOME_LABEL[c.outcome] || c.outcome)}</span>`;
  els.drawerTitle.textContent = `${c.home_region && c.home_region !== 'unknown' ? c.home_region : '未提及区域'} · ${c.source_platform}`;
  els.drawerLink.href = c.source_url || '#';
  els.drawerBody.innerHTML = `
    <div class="detail-text"><strong>原帖摘要</strong>${esc(c.raw_summary)}</div>
    <div class="detail-grid">
      <div class="detail-box"><span>主区域</span><strong>${esc(c.home_region)}</strong></div>
      <div class="detail-box"><span>代理情况</span><strong>${c.proxy_used === true ? `使用代理 (${esc(c.proxy_region)})` : c.proxy_used === false ? '未用代理 / 直连' : '未提及'}</strong></div>
      <div class="detail-box"><span>网络 / IP 类型</span><strong>${esc(IP_LABEL[c.ip_type] || c.ip_type)}</strong></div>
      <div class="detail-box"><span>卡种 / 品牌 / 发卡地</span><strong>${esc(CARD_LABEL[c.card_type] || c.card_type)} · ${esc(c.card_brand)} · ${esc(c.card_region)}</strong></div>
      <div class="detail-box"><span>报错代码</span><strong>${esc(c.error_code)}</strong></div>
      <div class="detail-box"><span>发布日期</span><strong>${esc(c.posted_at)}</strong></div>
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
  if (document.startViewTransition) document.startViewTransition(run);
  else run();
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
    } catch {}
  }
  state.realCases = [];
  state.dataSourceLabel = 'data/cases.json';
}

function bindEvents() {
  els.tabs.forEach((tab) => tab.addEventListener('click', () => switchTab(tab.dataset.tab)));
  window.addEventListener('resize', updateTabIndicator);

  if (els.quickChecklistBtn) {
    els.quickChecklistBtn.addEventListener('click', () => switchTab('playbook'));
  }

  els.themeToggle.addEventListener('click', () => {
    const html = document.documentElement;
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    try { localStorage.setItem('oft_theme', next); } catch {}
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
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });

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
  requestAnimationFrame(updateTabIndicator);
  if (document.fonts?.ready) document.fonts.ready.then(updateTabIndicator).catch(() => {});
})();
