// Oracle Free Tracker Dashboard (Vanilla ES Module, zero runtime deps)
// Uses authentic free transitions.dev CSS tokens & patterns in ./styles/transitions.css

const OUTCOME_LABEL = {
  approved: '过审通过',
  upgraded_payg: '升级 PAYG',
  rejected: '拒审 / ABC',
  unknown: '未明确',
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

const PALETTE = ['#22c55e', '#818cf8', '#ef4444', '#f97316', '#38bdf8', '#eab308', '#94a3b8'];

// 仅供界面预览开关使用的示例数据（不会写入 data/cases.json）
const DEMO_CASES = [
  {
    id: 'demo-tokyo-001',
    source_platform: 'nodeseek',
    source_url: 'https://www.nodeseek.com/',
    posted_at: new Date(Date.now() - 2 * 86400e3).toISOString().slice(0, 10),
    collected_at: new Date().toISOString(),
    outcome: 'approved',
    home_region: 'Tokyo',
    proxy_used: false,
    proxy_region: 'direct',
    ip_type: 'direct',
    card_type: 'credit',
    card_brand: 'Visa',
    card_region: 'CN',
    preauth_note: '扣 1.38 SGD 约 3 分钟退回',
    info_fill_notes: '真实中文拼音 + 账单一致英文地址 + 常用 Gmail',
    error_code: '无',
    arm_a1_note: '默认未抢到，次日手动开出 2C12G',
    key_tips: '全程关闭代理直连，地址与发卡行账单保持一致',
    raw_summary: '【演示样本】国内家宽直连 + Visa 双币信用卡申请东京区一次过审',
  },
  {
    id: 'demo-sj-002',
    source_platform: 'reddit',
    source_url: 'https://www.reddit.com/r/oraclecloud/',
    posted_at: new Date(Date.now() - 5 * 86400e3).toISOString().slice(0, 10),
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
    info_fill_notes: '真实美国账单地址 + 运营商实体手机号',
    error_code: '无',
    arm_a1_note: '升级 PAYG 后秒开 4C24G ARM A1.Flex',
    key_tips: '升级时确保卡内可用余额大于 $100 临时预授权',
    raw_summary: '【演示样本】圣何塞区借记卡升级 PAYG 成功并秒开 4C24G ARM',
  },
  {
    id: 'demo-sg-003',
    source_platform: 'v2ex',
    source_url: 'https://www.v2ex.com/',
    posted_at: new Date(Date.now() - 11 * 86400e3).toISOString().slice(0, 10),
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
    info_fill_notes: '临时邮箱 + 代理出口与卡国家不一致',
    error_code: 'ABC',
    arm_a1_note: '未提',
    key_tips: '机房 IP + 虚拟卡触发风控概率极高',
    raw_summary: '【演示样本】新加坡机房代理叠加虚拟卡提交时直接触发 ABC 报错',
  },
  {
    id: 'demo-osaka-004',
    source_platform: 'linuxdo',
    source_url: 'https://linux.do/',
    posted_at: new Date(Date.now() - 18 * 86400e3).toISOString().slice(0, 10),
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
    arm_a1_note: '大阪区 ARM 容量相对宽松',
    key_tips: '尽量避开高峰区（如新加坡/首尔），尝试大阪或冷门美西区',
    raw_summary: '【演示样本】手机移动流量直连 + 港卡 Mastercard 顺利通过大阪区',
  },
];

const state = {
  realCases: [],
  demoMode: false,
  activeTab: 'overview',
  selectedCase: null,
  dataSourceLabel: '',
  filters: {
    outcome: 'all',
    region: 'all',
    card: 'all',
    network: 'all',
    window: 'all',
    search: '',
  },
};

const els = {
  tabs: [...document.querySelectorAll('.t-tab')],
  tabIndicator: document.getElementById('tabIndicator'),
  viewContainer: document.getElementById('viewContainer'),
  statusDot: document.getElementById('statusDot'),
  statusText: document.getElementById('statusText'),
  demoToggle: document.getElementById('demoToggle'),
  demoBanner: document.getElementById('demoBanner'),
  exitDemoBtn: document.getElementById('exitDemoBtn'),
  themeToggle: document.getElementById('themeToggle'),
  themeIcon: document.getElementById('themeIcon'),
  themeLabel: document.getElementById('themeLabel'),
  fOutcome: document.getElementById('fOutcome'),
  fRegion: document.getElementById('fRegion'),
  fCard: document.getElementById('fCard'),
  fNetwork: document.getElementById('fNetwork'),
  fWindow: document.getElementById('fWindow'),
  fSearch: document.getElementById('fSearch'),
  kpiTotal: document.getElementById('kpiTotal'),
  kpiTotalSub: document.getElementById('kpiTotalSub'),
  kpiPassRate: document.getElementById('kpiPassRate'),
  kpiPassSub: document.getElementById('kpiPassSub'),
  kpiRecent: document.getElementById('kpiRecent'),
  kpiTopRegion: document.getElementById('kpiTopRegion'),
  kpiTopRegionSub: document.getElementById('kpiTopRegionSub'),
  drawer: document.getElementById('caseDrawer'),
  drawerBackdrop: document.getElementById('drawerBackdrop'),
  drawerClose: document.getElementById('drawerClose'),
  drawerBadge: document.getElementById('drawerBadge'),
  drawerTitle: document.getElementById('drawerTitle'),
  drawerBody: document.getElementById('drawerBody'),
  drawerLink: document.getElementById('drawerLink'),
  copySourceBtn: document.getElementById('copySourceBtn'),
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

  return activeDataset()
    .filter((c) => {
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
    })
    .sort((a, b) => (parseDate(b.posted_at) || 0) - (parseDate(a.posted_at) || 0));
}

function countBy(items, keyFn) {
  const map = new Map();
  for (const item of items) {
    const k = keyFn(item) || 'unknown';
    map.set(k, (map.get(k) || 0) + 1);
  }
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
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
  els.fRegion.innerHTML = `<option value="all">全部区域</option>` +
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
  if (state.demoMode) {
    els.statusDot.classList.remove('is-empty');
    els.statusText.textContent = `演示预览模式 · ${DEMO_CASES.length} 条示例样本`;
    return;
  }
  const n = state.realCases.length;
  els.statusDot.classList.toggle('is-empty', n === 0);
  els.statusText.textContent = n === 0
    ? `真实数据 0 条（${state.dataSourceLabel || 'data/cases.json'} 已就绪）`
    : `真实数据 ${n} 条（来源：${state.dataSourceLabel}）`;
}

function renderKPIs(list) {
  const total = list.length;
  const approved = list.filter((c) => c.outcome === 'approved').length;
  const upgraded = list.filter((c) => c.outcome === 'upgraded_payg').length;
  const passCount = approved + upgraded;
  const passRate = total ? `${Math.round((passCount / total) * 100)}%` : '—';

  const now = Date.now();
  const d7 = list.filter((c) => {
    const ts = parseDate(c.posted_at);
    return ts && now - ts <= 7 * 86400e3;
  }).length;
  const d30 = list.filter((c) => {
    const ts = parseDate(c.posted_at);
    return ts && now - ts <= 30 * 86400e3;
  }).length;

  const topRegions = countBy(list, (c) => c.home_region);
  const topRegion = topRegions[0];

  animateNumber(els.kpiTotal, String(total));
  els.kpiTotalSub.textContent = total ? `共收录 ${activeDataset().length} 条中的匹配项` : '等待监控任务采集真实案例';
  animateNumber(els.kpiPassRate, passRate);
  els.kpiPassSub.textContent = `${approved} 通过 · ${upgraded} 升级 PAYG`;
  animateNumber(els.kpiRecent, `${d7} / ${d30}`);
  animateNumber(els.kpiTopRegion, topRegion ? topRegion[0] : '—');
  els.kpiTopRegionSub.textContent = topRegion ? `占筛选样本 ${Math.round((topRegion[1] / total) * 100)}% (${topRegion[1]} 条)` : '暂无区域统计';
}

function buildDonutCard(title, sub, entries, total, labelMap = {}) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  const circles = total === 0
    ? `<circle cx="72" cy="72" r="${r}" fill="none" stroke="var(--border-strong)" stroke-width="16" stroke-dasharray="4 6" />`
    : entries.map(([key, count], idx) => {
        const len = (count / total) * circ;
        const color = PALETTE[idx % PALETTE.length];
        const seg = `<circle class="t-donut-seg" cx="72" cy="72" r="${r}" fill="none" stroke="${color}" stroke-width="16" stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 72 72)" />`;
        offset += len;
        return seg;
      }).join('');

  const legend = total === 0
    ? `<div style="font-size:13px;color:var(--text-subtle);">暂无可统计数据</div>`
    : entries.map(([key, count], idx) => `
        <div class="legend-item">
          <span class="legend-left">
            <span class="legend-swatch" style="background:${PALETTE[idx % PALETTE.length]}"></span>
            ${esc(labelMap[key] || key)}
          </span>
          <span class="legend-val">${count} (${Math.round((count / total) * 100)}%)</span>
        </div>
      `).join('');

  return `
    <section class="panel">
      <div class="panel-header">
        <h3 class="panel-title">${esc(title)}</h3>
        <span class="panel-sub">${esc(sub)}</span>
      </div>
      <div class="donut-wrap">
        <svg class="donut-svg" viewBox="0 0 144 144" aria-label="${esc(title)}">
          ${circles}
          <text x="72" y="68" text-anchor="middle" fill="var(--text)" font-size="22" font-weight="700">${total}</text>
          <text x="72" y="86" text-anchor="middle" fill="var(--text-subtle)" font-size="11">样本数</text>
        </svg>
        <div class="legend-list">${legend}</div>
      </div>
    </section>
  `;
}

function buildBarCard(title, sub, entries, total, color = 'var(--accent)', labelMap = {}) {
  const max = entries[0]?.[1] || 1;
  const rows = total === 0
    ? `<div style="font-size:13px;color:var(--text-subtle);">暂无可统计数据</div>`
    : entries.slice(0, 8).map(([key, count]) => `
        <div class="bar-row">
          <div class="bar-meta">
            <span>${esc(labelMap[key] || key)}</span>
            <span style="font-variant-numeric:tabular-nums;color:var(--text-muted);">${count} (${Math.round((count / total) * 100)}%)</span>
          </div>
          <div class="bar-track">
            <div class="t-bar-fill" style="width:${Math.max(4, (count / max) * 100)}%;background:${color};"></div>
          </div>
        </div>
      `).join('');

  return `
    <section class="panel">
      <div class="panel-header">
        <h3 class="panel-title">${esc(title)}</h3>
        <span class="panel-sub">${esc(sub)}</span>
      </div>
      <div class="bar-list">${rows}</div>
    </section>
  `;
}

function computeInsights(list) {
  if (!list.length) return [];
  const passed = list.filter((c) => c.outcome === 'approved' || c.outcome === 'upgraded_payg');
  const rejected = list.filter((c) => c.outcome === 'rejected');
  const insights = [];

  if (passed.length) {
    const topReg = countBy(passed, (c) => c.home_region)[0];
    const topCard = countBy(passed, (c) => c.card_type)[0];
    const directPass = passed.filter((c) => c.proxy_used === false || c.ip_type === 'direct' || c.ip_type === 'mobile').length;
    insights.push({
      title: '高频过审主区域',
      body: `已通过样本中，${topReg[0]} 出现次数最多（${topReg[1]}/${passed.length}，占 ${Math.round((topReg[1] / passed.length) * 100)}%）。`,
    });
    insights.push({
      title: '常见过审卡种与网络',
      body: `最常见卡类型为「${CARD_LABEL[topCard[0]] || topCard[0]}」（${topCard[1]} 例）；直连或移动流量占比 ${Math.round((directPass / passed.length) * 100)}%（${directPass}/${passed.length}）。`,
    });
  } else {
    insights.push({
      title: '暂无过审样本',
      body: '当前筛选下没有过审或升级 PAYG 案例，可放宽筛选条件或等待每日监控同步。',
    });
  }

  if (rejected.length) {
    const errTop = countBy(rejected, (c) => c.error_code && c.error_code !== '无' ? c.error_code : '未提')[0];
    const riskCard = countBy(rejected, (c) => c.card_type)[0];
    insights.push({
      title: '高频拒审与报错特征',
      body: `拒审案例中最高频报错为「${errTop[0]}」（${errTop[1]} 例），常见卡种为「${CARD_LABEL[riskCard[0]] || riskCard[0]}」。`,
    });
  }

  const knownPreauth = list.filter((c) => c.preauth_note && c.preauth_note !== '未提');
  if (knownPreauth.length) {
    insights.push({
      title: '预授权实测反馈',
      body: `共 ${knownPreauth.length} 条案例记录了扣款与退回细节，点击任意案例卡片可在详情抽屉中核对原文链接。`,
    });
  }

  return insights;
}

function buildEmptyState() {
  const isNoRealData = !state.demoMode && state.realCases.length === 0;
  return `
    <div class="empty-state t-view">
      <h2>${isNoRealData ? '真实案例库当前为空（0 条虚构数据）' : '没有符合当前筛选条件的案例'}</h2>
      <p>
        ${isNoRealData
          ? '<code>data/cases.json</code> 已按规范初始化为空数组。每日定时监控任务检索到可验证的公开新帖后，会自动提交到 GitHub <code>main</code> 分支并同步到本看板。'
          : '请尝试放宽结果、主区域、卡种或时间范围筛选条件。'}
      </p>
      <div class="empty-actions">
        ${isNoRealData
          ? `<button id="tryDemoBtn" class="btn-primary" type="button">开启演示预览体验界面</button>`
          : `<button id="resetFiltersBtn" class="btn-primary" type="button">重置全部筛选</button>`}
      </div>
    </div>
  `;
}

function buildCaseCards(list) {
  if (!list.length) return buildEmptyState();
  return `
    <div class="cases-list">
      ${list.map((c, idx) => `
        <button class="case-card t-row-enter" style="--row-index:${Math.min(idx, 12)}" type="button" data-case-id="${esc(c.id)}">
          <div>
            <p class="case-summary">${esc(c.raw_summary)}</p>
            <div class="case-tags">
              <span class="tag-chip">${esc(c.source_platform)}</span>
              <span class="tag-chip">区域：${esc(c.home_region)}</span>
              <span class="tag-chip">卡种：${esc(CARD_LABEL[c.card_type] || c.card_type)}${c.card_brand && c.card_brand !== 'unknown' ? ` · ${esc(c.card_brand)}` : ''}</span>
              <span class="tag-chip">网络：${esc(IP_LABEL[c.ip_type] || c.ip_type)}</span>
              ${c.error_code && c.error_code !== '无' && c.error_code !== '未提' ? `<span class="tag-chip" style="color:var(--bad);">报错：${esc(c.error_code)}</span>` : ''}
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

function renderView() {
  const list = getFilteredCases();
  renderStatus();
  renderKPIs(list);
  updateTabIndicator();

  const total = list.length;
  let html = '';

  if (state.activeTab === 'overview') {
    const outcomes = countBy(list, (c) => c.outcome);
    const regions = countBy(list, (c) => c.home_region);
    const insights = computeInsights(list);
    html = `
      <div class="t-view">
        ${total === 0 ? buildEmptyState() : `
          <div class="grid-2">
            ${buildDonutCard('结果分布', '过审 / PAYG / 拒审', outcomes, total, OUTCOME_LABEL)}
            ${buildBarCard('热门主区域', '按样本数量排序', regions, total, 'var(--accent)')}
          </div>
          <section class="panel" style="margin-bottom:20px;">
            <div class="panel-header">
              <h3 class="panel-title">策略洞察（基于当前真实筛选样本自动计算）</h3>
              <span class="panel-sub">${total} 条样本</span>
            </div>
            <div class="insight-grid">
              ${insights.map((it) => `
                <div class="insight-card">
                  <h3>${esc(it.title)}</h3>
                  <p>${esc(it.body)}</p>
                </div>
              `).join('')}
            </div>
          </section>
          <section class="panel">
            <div class="panel-header">
              <h3 class="panel-title">最新案例</h3>
              <span class="panel-sub">点击查看完整字段与原帖链接</span>
            </div>
            ${buildCaseCards(list.slice(0, 6))}
          </section>
        `}
      </div>
    `;
  } else if (state.activeTab === 'cases') {
    html = `<div class="t-view">${buildCaseCards(list)}</div>`;
  } else if (state.activeTab === 'charts') {
    if (!total) {
      html = buildEmptyState();
    } else {
      const outcomes = countBy(list, (c) => c.outcome);
      const cards = countBy(list, (c) => c.card_type);
      const regions = countBy(list, (c) => c.home_region);
      const network = countBy(list, (c) => (c.proxy_used === true ? '使用代理' : c.proxy_used === false ? '直连 / 未用代理' : '未提及'));
      const errors = countBy(list, (c) => c.error_code && c.error_code !== '无' ? c.error_code : '无报错 / 未提');
      html = `
        <div class="t-view">
          <div class="grid-2">
            ${buildDonutCard('结果分布', 'Outcome 占比', outcomes, total, OUTCOME_LABEL)}
            ${buildDonutCard('卡种分布', 'Credit / Debit / Prepaid / Virtual', cards, total, CARD_LABEL)}
          </div>
          <div class="grid-2">
            ${buildBarCard('主区域分布', 'Home Region', regions, total, 'var(--accent)')}
            ${buildBarCard('直连 vs 代理', 'Network / Proxy', network, total, 'var(--accent-2)')}
          </div>
          <div class="grid-2">
            ${buildBarCard('常见报错 / ABC 统计', 'Error Code', errors, total, 'var(--bad)')}
            ${buildBarCard('来源平台分布', 'Source Platform', countBy(list, (c) => c.source_platform), total, 'var(--info)')}
          </div>
        </div>
      `;
    }
  } else if (state.activeTab === 'insights') {
    const insights = computeInsights(list);
    html = !total
      ? buildEmptyState()
      : `
        <div class="t-view">
          <section class="panel" style="margin-bottom:20px;">
            <div class="panel-header">
              <h3 class="panel-title">自动策略洞察</h3>
              <span class="panel-sub">实时聚合当前 ${total} 条匹配样本</span>
            </div>
            <div class="insight-grid">
              ${insights.map((it) => `
                <div class="insight-card">
                  <h3>${esc(it.title)}</h3>
                  <p>${esc(it.body)}</p>
                </div>
              `).join('')}
            </div>
          </section>
          <section class="panel">
            <div class="panel-header">
              <h3 class="panel-title">监控覆盖关键词矩阵</h3>
              <span class="panel-sub">双层过滤 · 仅采真实可回溯原帖</span>
            </div>
            <div class="insight-grid">
              <div class="insight-card">
                <h3>实体 / 别称层</h3>
                <p>Oracle、OCI、甲骨文、龟壳、乌龟壳、Always Free、Free Tier、A1.Flex、PAYG</p>
              </div>
              <div class="insight-card">
                <h3>动作 / 结果层</h3>
                <p>过审、通过、下号、撬开、开出、上车、升级号、二验、ABC、预付卡、虚拟卡、外币卡、approved、succeeded、upgraded、prepaid、virtual card</p>
              </div>
            </div>
          </section>
        </div>
      `;
  }

  els.viewContainer.innerHTML = html;

  const tryDemoBtn = document.getElementById('tryDemoBtn');
  if (tryDemoBtn) tryDemoBtn.addEventListener('click', () => setDemoMode(true));
  const resetBtn = document.getElementById('resetFiltersBtn');
  if (resetBtn) resetBtn.addEventListener('click', resetFilters);
  els.viewContainer.querySelectorAll('[data-case-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = activeDataset().find((c) => c.id === btn.dataset.caseId);
      if (target) openDrawer(target);
    });
  });
}

function openDrawer(c) {
  state.selectedCase = c;
  els.drawerBadge.innerHTML = `<span class="badge badge-${esc(c.outcome)}">${esc(OUTCOME_LABEL[c.outcome] || c.outcome)}</span>`;
  els.drawerTitle.textContent = `${c.home_region} · ${c.source_platform} (${c.posted_at})`;
  els.drawerLink.href = c.source_url || '#';
  els.drawerBody.innerHTML = `
    <div class="detail-text">
      <strong>摘要</strong>
      ${esc(c.raw_summary)}
    </div>
    <div class="detail-grid">
      <div class="detail-box"><span>主区域</span><strong>${esc(c.home_region)}</strong></div>
      <div class="detail-box"><span>代理情况</span><strong>${c.proxy_used === true ? `使用代理 (${esc(c.proxy_region)})` : c.proxy_used === false ? '未用代理 / 直连' : '未提及'}</strong></div>
      <div class="detail-box"><span>IP 类型</span><strong>${esc(IP_LABEL[c.ip_type] || c.ip_type)}</strong></div>
      <div class="detail-box"><span>卡种 / 品牌 / 发卡地</span><strong>${esc(CARD_LABEL[c.card_type] || c.card_type)} · ${esc(c.card_brand)} · ${esc(c.card_region)}</strong></div>
      <div class="detail-box"><span>报错代码</span><strong>${esc(c.error_code)}</strong></div>
      <div class="detail-box"><span>采集时间</span><strong>${esc(c.collected_at)}</strong></div>
    </div>
    <div class="detail-text"><strong>预授权扣款说明</strong>${esc(c.preauth_note)}</div>
    <div class="detail-text"><strong>邮箱 / 地址 / 手机等填写细节</strong>${esc(c.info_fill_notes)}</div>
    <div class="detail-text"><strong>ARM A1.Flex 开机说明</strong>${esc(c.arm_a1_note)}</div>
    <div class="detail-text"><strong>关键经验提示</strong>${esc(c.key_tips)}</div>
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
  state.dataSourceLabel = 'data/cases.json (离线空集)';
}

function bindEvents() {
  els.tabs.forEach((tab) => tab.addEventListener('click', () => switchTab(tab.dataset.tab)));
  window.addEventListener('resize', updateTabIndicator);

  els.demoToggle.addEventListener('click', () => setDemoMode(!state.demoMode));
  els.exitDemoBtn.addEventListener('click', () => setDemoMode(false));

  els.themeToggle.addEventListener('click', () => {
    const html = document.documentElement;
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    els.themeIcon.textContent = next === 'dark' ? '☀️' : '🌙';
    els.themeLabel.textContent = next === 'dark' ? '浅色' : '深色';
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
      showToast('已复制原帖链接');
    } catch {
      showToast('复制失败，请手动复制');
    }
  });
}

(async function init() {
  bindEvents();
  await loadCases();
  syncRegionOptions();
  renderView();
})();
