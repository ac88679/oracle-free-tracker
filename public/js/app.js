// Oracle Free Tracker V2 Dashboard (Vanilla ES Module, zero runtime deps)
// Bilingual (auto zh-CN / en + manual toggle), 3-Tab architecture, transitions.dev aesthetic

const I18N = {
  zh: {
    docTitle: 'Oracle Free Tracker · 甲骨文永久免费过审规律看板',
    heroTitle: '甲骨文永久免费过审规律看板',
    heroDesc:
      '聚合 NodeSeek、Linux.do、Oracle 官方社区、Reddit 与 LowEndTalk 可验证实测案例，结合 CUSUM 放水雷达、外部事件检验与干净资料对照组，一眼看懂当前过审走势。',
    replay: '重播生成',
    themeDark: '深色',
    themeLight: '浅色',
    langSwitch: 'EN',
    tabOverview: '规律总览',
    tabReports: '周报/月报复盘',
    tabCases: '可验证案例库',
    kpi1: '01 · 初审有效样本',
    kpi2: '02 · 90天衰减过审率',
    kpi3: '03 · 放水雷达状态',
    kpi4: '04 · 干净资料对照组',
    radarSurge: '疑似放水',
    radarNormal: '常态观察',
    radarTight: '明显收紧',
    coldStartEyebrow: 'COLD-START GUARD · 冷启动保护中',
    coldStartText: (cur, target, app, rej) =>
      `当前初审有效样本 ${cur}/${target}（通过 ${app} · 拒审 ${rej}）。达到 30 条且正/负各 ≥8 条后自动解锁完整显著性检验，目前展示真实原始分布与贝叶斯平滑参考。`,
    outlookEyebrow: 'LATEST OUTLOOK · 最新复盘展望',
    outlookFallback: '模型已进入常态运行状态，持续追踪放水变点与外部事件对过审率的影响。',
    goldenTag: '黄金组合',
    riskTag: '高雷区',
    confHigh: '高置信',
    confMedium: '中置信',
    confLow: '低置信',
    noGolden: '暂无满足样本量门槛的显著黄金组合，等待更多有效案例入库。',
    noRisk: '暂无满足样本量门槛的高雷区组合。',
    trendTitle: '过审率周度走势 × 外部事件锚点',
    trendSub: '仅统计首次注册（approved / rejected），已隔离升级 PAYG',
    noTrend: '暂无足够带日期的初审案例绘制周度走势图。',
    noEvents: '尚未收录外部事件（待 Exa 每日采集与去噪入库）。',
    cleanTitle: '干净资料对照组 · 隐性差异（IV 排序）',
    cleanSubStrict: '直连 + 三地完全一致 + 实体信用卡/借记卡',
    cleanSubRelaxed: '兼容历史样本：直连 + 实体信用卡/借记卡（geo_match 积累中）',
    funnelTitle: '预授权与失败阶段漏斗诊断',
    funnelSub: '区分发卡行拒付与 Oracle 风控侧 ABC 拦截',
    preauthHeading: '预授权状态分布（preauth_status）',
    failureHeading: '拒审失败阶段（failure_stage）',
    periodTitle: '日历周期性检验（月初/月末 · 工作日/周末）',
    periodWaiting: (span, req) => `当前数据时间跨度 ${span} 天（需满 ${req} 天且达有效样本门槛后激活卡方检验）`,
    periodReady: (span) => `已满足 ${span} 天跨度，以下为各日历窗口历史过审率对比`,
    reportsTitle: '周报 / 月报深度复盘归档',
    noReports: '暂无已发布的周报或月报。部署完成并启用周/月复盘任务后，这里将自动呈现中英双语深度分析归档。',
    searchPlaceholder: '搜索区域、发卡行、报错码 ABC、关键词…',
    allOutcome: '全部结果',
    allRegion: '全部主区域',
    allIssuer: '全部发卡行',
    allGeo: '全部三地一致性',
    allPreauth: '全部预授权状态',
    allWindow: '全部时间',
    win7: '近 7 天',
    win30: '近 30 天',
    win90: '近 90 天',
    cleanOnly: '仅看干净资料',
    highComp: '高完整度 ≥5',
    noCasesMatch: '没有符合当前筛选条件的真实案例。',
    resourcesTitle: '实用工具 & 社区高质量攻略',
    resourcesSub: '配置文件驱动（config/resources.json），方便注册前检测环境与查阅实测经验',
    toolsLabel: '实用检测工具',
    guidesLabel: '精选社区攻略',
    drawerTitle: '案例详情',
    drawerClose: '关闭',
    copyLink: '复制原帖链接',
    copied: '已复制到剪贴板',
    openSource: '打开原帖',
    completeness: '完整度',
    paygNote: (n) => `另含 ${n} 条升级 PAYG（已隔离）`,
    statusSynced: (n) => `已加载 ${n} 条可验证案例`,
    statusEmpty: '等待真实案例同步',
    buckets: {
      month_start: '月初 (1–7日)',
      month_mid: '月中 (8–23日)',
      month_end: '月末 (24–31日)',
      weekday: '工作日',
      weekend: '周末',
    },
    dims: {
      card_issuer: '发卡行',
      email_type: '邮箱类型',
      home_region: '主区域',
      card_brand: '卡组织',
      card_type: '卡种',
      ip_type: '网络类型',
      geo_match: '三地一致性',
      card_region: '发卡地区',
    },
  },
  en: {
    docTitle: 'Oracle Free Tracker · OCI Always Free Intelligence',
    heroTitle: 'Oracle Cloud Always Free Pattern Tracker',
    heroDesc:
      'Aggregating verifiable signup reports from NodeSeek, Linux.do, Oracle Community, Reddit & LowEndTalk—with CUSUM surge radar, external event studies, and clean-profile control analysis.',
    replay: 'Replay Motion',
    themeDark: 'Dark',
    themeLight: 'Light',
    langSwitch: '中文',
    tabOverview: 'Overview',
    tabReports: 'Reports',
    tabCases: 'Verified Cases',
    kpi1: '01 · Initial Signup Cases',
    kpi2: '02 · 90d Decayed Pass Rate',
    kpi3: '03 · Surge Radar',
    kpi4: '04 · Clean Control Group',
    radarSurge: 'Likely Surge',
    radarNormal: 'Normal',
    radarTight: 'Tightening',
    coldStartEyebrow: 'COLD-START GUARD · ACCUMULATING',
    coldStartText: (cur, target, app, rej) =>
      `Currently ${cur}/${target} initial signup cases (${app} approved · ${rej} rejected). Full significance tests unlock at 30+ cases with ≥8 per class; showing raw distributions and Bayesian-smoothed estimates.`,
    outlookEyebrow: 'LATEST OUTLOOK',
    outlookFallback: 'Models are active—continuously monitoring approval regime shifts and external Oracle events.',
    goldenTag: 'Golden Combo',
    riskTag: 'High-Risk Zone',
    confHigh: 'High Conf.',
    confMedium: 'Med Conf.',
    confLow: 'Low Conf.',
    noGolden: 'No statistically distinct golden combo yet—waiting for more verified cases.',
    noRisk: 'No high-risk combo threshold triggered yet.',
    trendTitle: 'Weekly Approval Trend × External Events',
    trendSub: 'Initial signups only (approved / rejected); PAYG upgrades isolated',
    noTrend: 'Not enough dated initial signup cases yet to plot a weekly trend.',
    noEvents: 'No external events recorded yet (populated by daily Exa ingestion).',
    cleanTitle: 'Clean-Profile Control · Hidden Differences (IV)',
    cleanSubStrict: 'Direct IP + Full Geo Match + Physical Credit/Debit',
    cleanSubRelaxed: 'Legacy fallback: Direct IP + Credit/Debit (geo_match accumulating)',
    funnelTitle: 'Pre-Auth & Failure Stage Funnel',
    funnelSub: 'Separating bank-side declines from Oracle ABC risk blocks',
    preauthHeading: 'Pre-Authorization Status',
    failureHeading: 'Rejection Failure Stage',
    periodTitle: 'Calendar Periodicity (Month Start/End · Weekday/Weekend)',
    periodWaiting: (span, req) => `Current data span: ${span} days (chi-square periodicity unlocks at ${req} days)`,
    periodReady: (span) => `Data span ${span} days — historical approval rate across calendar windows`,
    reportsTitle: 'Weekly & Monthly Analysis Archive',
    noReports: 'No published reports yet. Bilingual deep-dive reviews will appear here once weekly/monthly reporting runs.',
    searchPlaceholder: 'Search region, issuer, ABC error, keywords…',
    allOutcome: 'All Outcomes',
    allRegion: 'All Regions',
    allIssuer: 'All Issuers',
    allGeo: 'All Geo Match',
    allPreauth: 'All Pre-Auth',
    allWindow: 'All Time',
    win7: 'Last 7d',
    win30: 'Last 30d',
    win90: 'Last 90d',
    cleanOnly: 'Clean Profile Only',
    highComp: 'Completeness ≥5',
    noCasesMatch: 'No verified cases match the current filters.',
    resourcesTitle: 'Curated Tools & Community Guides',
    resourcesSub: 'Powered by config/resources.json for quick pre-signup checks and real community guides',
    toolsLabel: 'Practical Tools',
    guidesLabel: 'Community Guides',
    drawerTitle: 'Case Details',
    drawerClose: 'Close',
    copyLink: 'Copy Source URL',
    copied: 'Copied to clipboard',
    openSource: 'Open Source Post',
    completeness: 'Completeness',
    paygNote: (n) => `+ ${n} PAYG upgrades (isolated)`,
    statusSynced: (n) => `${n} verified cases loaded`,
    statusEmpty: 'Waiting for verified cases',
    buckets: {
      month_start: 'Month Start (1–7)',
      month_mid: 'Mid Month (8–23)',
      month_end: 'Month End (24–31)',
      weekday: 'Weekday',
      weekend: 'Weekend',
    },
    dims: {
      card_issuer: 'Card Issuer',
      email_type: 'Email Type',
      home_region: 'Home Region',
      card_brand: 'Card Brand',
      card_type: 'Card Type',
      ip_type: 'IP Type',
      geo_match: 'Geo Match',
      card_region: 'Card Region',
    },
  },
};

const ICON_SUN = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
const ICON_MOON = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;

function detectInitialLang() {
  try {
    const saved = localStorage.getItem('oft_lang');
    if (saved === 'zh' || saved === 'en') return saved;
  } catch {}
  const langs = Array.isArray(navigator.languages) && navigator.languages.length ? navigator.languages : [navigator.language || 'zh-CN'];
  return String(langs[0]).toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

const state = {
  lang: detectInitialLang(),
  activeTab: 'overview',
  cases: [],
  insights: null,
  reports: [],
  taxonomy: {},
  resources: { tools: [], guides: [] },
  selectedEventId: null,
  selectedCase: null,
  filters: {
    search: '',
    outcome: 'all',
    region: 'all',
    issuer: 'all',
    geo: 'all',
    preauth: 'all',
    window: 'all',
    cleanOnly: false,
    highComp: false,
  },
};

const els = {
  tabs: [...document.querySelectorAll('.t-tab')],
  tabIndicator: document.getElementById('tabIndicator'),
  langToggle: document.getElementById('langToggle'),
  langLabel: document.getElementById('langLabel'),
  replayLabel: document.getElementById('replayLabel'),
  themeToggle: document.getElementById('themeToggle'),
  themeIcon: document.getElementById('themeIcon'),
  themeLabel: document.getElementById('themeLabel'),
  heroTitle: document.getElementById('heroTitle'),
  heroDesc: document.getElementById('heroDesc'),
  heroRadarPill: document.getElementById('heroRadarPill'),
  heroRadarText: document.getElementById('heroRadarText'),
  tabOverviewLabel: document.getElementById('tabOverviewLabel'),
  tabReportsLabel: document.getElementById('tabReportsLabel'),
  tabCasesLabel: document.getElementById('tabCasesLabel'),
  reportsTabCount: document.getElementById('reportsTabCount'),
  casesTabCount: document.getElementById('casesTabCount'),
  statusDot: document.getElementById('statusDot'),
  statusText: document.getElementById('statusText'),
  kpiLabel1: document.getElementById('kpiLabel1'),
  kpiLabel2: document.getElementById('kpiLabel2'),
  kpiLabel3: document.getElementById('kpiLabel3'),
  kpiLabel4: document.getElementById('kpiLabel4'),
  kpiTotal: document.getElementById('kpiTotal'),
  kpiRecentTag: document.getElementById('kpiRecentTag'),
  kpiTotalSub: document.getElementById('kpiTotalSub'),
  kpiPassRate: document.getElementById('kpiPassRate'),
  kpiPassSub: document.getElementById('kpiPassSub'),
  kpiRadarVal: document.getElementById('kpiRadarVal'),
  kpiRadarSub: document.getElementById('kpiRadarSub'),
  kpiCleanVal: document.getElementById('kpiCleanVal'),
  kpiCleanSub: document.getElementById('kpiCleanSub'),
  viewContainer: document.getElementById('viewContainer'),
  resourcesSection: document.getElementById('resourcesSection'),
  drawerBackdrop: document.getElementById('drawerBackdrop'),
  drawer: document.getElementById('caseDrawer'),
  drawerBadge: document.getElementById('drawerBadge'),
  drawerTitle: document.getElementById('drawerTitle'),
  drawerClose: document.getElementById('drawerClose'),
  drawerCloseLabel: document.getElementById('drawerCloseLabel'),
  drawerBody: document.getElementById('drawerBody'),
  drawerLink: document.getElementById('drawerLink'),
  drawerLinkLabel: document.getElementById('drawerLinkLabel'),
  copySourceBtn: document.getElementById('copySourceBtn'),
  copySourceLabel: document.getElementById('copySourceLabel'),
  toast: document.getElementById('toast'),
};

function t(key) {
  return I18N[state.lang][key];
}

function esc(v) {
  return String(v ?? '—')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function fmtPct(rate) {
  if (rate === null || rate === undefined || Number.isNaN(rate)) return '—';
  return `${Math.round(rate * 100)}%`;
}

function taxLabel(field, value) {
  if (!value) return state.lang === 'zh' ? '未提及' : 'Unknown';
  const sec = state.taxonomy[field];
  if (!sec) return value;
  const entry = sec.labels ? sec.labels[value] : sec[value];
  if (entry && entry[state.lang]) return entry[state.lang];
  return value;
}

function radarLabel(status) {
  if (status === 'surge') return t('radarSurge');
  if (status === 'tight') return t('radarTight');
  return t('radarNormal');
}

function confBadge(tier) {
  if (tier === 'high') return `<span class="v2-badge good">${t('confHigh')}</span>`;
  if (tier === 'medium') return `<span class="v2-badge warn">${t('confMedium')}</span>`;
  return `<span class="v2-badge">${t('confLow')}</span>`;
}

function syncThemeUI() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  els.themeIcon.innerHTML = isDark ? ICON_SUN : ICON_MOON;
  els.themeLabel.textContent = isDark ? t('themeLight') : t('themeDark');
}

function syncStaticChrome() {
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
  document.title = t('docTitle');
  els.langLabel.textContent = t('langSwitch');
  els.replayLabel.textContent = t('replay');
  els.heroTitle.textContent = t('heroTitle');
  els.heroDesc.textContent = t('heroDesc');
  els.tabOverviewLabel.textContent = t('tabOverview');
  els.tabReportsLabel.textContent = t('tabReports');
  els.tabCasesLabel.textContent = t('tabCases');
  els.kpiLabel1.textContent = t('kpi1');
  els.kpiLabel2.textContent = t('kpi2');
  els.kpiLabel3.textContent = t('kpi3');
  els.kpiLabel4.textContent = t('kpi4');
  els.drawerCloseLabel.textContent = t('drawerClose');
  els.copySourceLabel.textContent = t('copyLink');
  els.drawerLinkLabel.textContent = t('openSource');
  syncThemeUI();
}

function updateTabIndicator() {
  const activeEl = els.tabs.find((b) => b.dataset.tab === state.activeTab);
  if (!activeEl || !els.tabIndicator) return;
  els.tabIndicator.style.width = `${activeEl.offsetWidth}px`;
  els.tabIndicator.style.transform = `translateX(${activeEl.offsetLeft}px)`;
}

function renderKPIs() {
  const ins = state.insights;
  const counts = ins?.counts || { total_cases: state.cases.length, initial_signup_cases: 0, approved: 0, rejected: 0, upgraded_payg: 0 };
  const radar = ins?.module1_radar?.radar || { status: 'normal', baseline_rate: 0, recent_14d_rate: null, recent_14d_n: 0 };
  const combos = ins?.module2_combos || { global_weighted_rate: 0 };
  const clean = ins?.module3_clean_diff || { cohort_n: 0, cohort_pass_rate: null };

  els.casesTabCount.textContent = String(counts.total_cases);
  els.reportsTabCount.textContent = String(state.reports.length);

  els.statusDot.className = `status-dot ${counts.total_cases > 0 ? 'is-live' : 'is-empty'}`;
  els.statusText.classList.remove('t-shimmer');
  els.statusText.textContent = counts.total_cases > 0 ? t('statusSynced')(counts.total_cases) : t('statusEmpty');

  els.heroRadarPill.className = `radar-pill radar-${radar.status}`;
  els.heroRadarText.textContent = radarLabel(radar.status);

  els.kpiTotal.textContent = String(counts.initial_signup_cases);
  els.kpiRecentTag.textContent = `14d: ${radar.recent_14d_n}`;
  els.kpiTotalSub.textContent = counts.upgraded_payg > 0 ? t('paygNote')(counts.upgraded_payg) : `${counts.approved} / ${counts.rejected}`;

  els.kpiPassRate.textContent = counts.initial_signup_cases ? fmtPct(combos.global_weighted_rate) : '—';
  els.kpiPassSub.textContent =
    radar.recent_14d_rate !== null
      ? `14d: ${fmtPct(radar.recent_14d_rate)} (n=${radar.recent_14d_n})`
      : `Baseline: ${fmtPct(radar.baseline_rate)}`;

  els.kpiRadarVal.textContent = radarLabel(radar.status);
  els.kpiRadarSub.textContent = `CUSUM +${radar.cusum_pos ?? 0} / -${radar.cusum_neg ?? 0}`;

  els.kpiCleanVal.textContent = clean.cohort_pass_rate !== null ? fmtPct(clean.cohort_pass_rate) : '—';
  els.kpiCleanSub.textContent = `n=${clean.cohort_n}`;
}

function renderTrendSvg(trend, events) {
  if (!trend || trend.length === 0) {
    return `<div class="v2-empty">${esc(t('noTrend'))}</div>`;
  }
  const W = 720;
  const H = 200;
  const padL = 38;
  const padR = 20;
  const padT = 18;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const pts = trend.map((pt, i) => {
    const x = trend.length === 1 ? padL + plotW / 2 : padL + (i / (trend.length - 1)) * plotW;
    const y = padT + (1 - pt.rate) * plotH;
    return { ...pt, x, y };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)} L${pts[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

  const gridLines = [0, 0.25, 0.5, 0.75, 1]
    .map((v) => {
      const y = padT + (1 - v) * plotH;
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--card-border)" stroke-dasharray="3 3" />
              <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10" fill="var(--text-faint)" font-family="var(--font-mono)">${Math.round(v * 100)}%</text>`;
    })
    .join('');

  const xLabels = pts
    .filter((_, i) => i === 0 || i === pts.length - 1 || i % Math.max(1, Math.floor(pts.length / 5)) === 0)
    .map(
      (p) =>
        `<text x="${p.x.toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="10" fill="var(--text-faint)" font-family="var(--font-mono)">${esc(p.week.slice(5))}</text>`
    )
    .join('');

  const dots = pts
    .map(
      (p) =>
        `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="var(--ink-primary)" stroke="var(--card-bg)" stroke-width="2">
           <title>${esc(p.week)}: ${fmtPct(p.rate)} (${p.approved}/${p.total})</title>
         </circle>`
    )
    .join('');

  const eventChips =
    events && events.length > 0
      ? `<div class="v2-event-list">${events
          .map((ev) => {
            const title = state.lang === 'zh' ? ev.title_zh : ev.title_en;
            const deltaStr = ev.delta !== null ? ` (${ev.delta >= 0 ? '+' : ''}${Math.round(ev.delta * 100)}%)` : '';
            return `<button type="button" class="v2-event-chip t-press" data-event-id="${esc(ev.id)}">
                      <span>${esc(ev.date)}</span> · <span>${esc(title)}${esc(deltaStr)}</span>
                    </button>`;
          })
          .join('')}</div>`
      : `<div class="v2-bar-sub" style="margin-top:10px">${esc(t('noEvents'))}</div>`;

  const selectedEv = (events || []).find((e) => e.id === state.selectedEventId);
  const eventDetail = selectedEv
    ? `<div class="v2-event-detail">
         <strong>${esc(state.lang === 'zh' ? selectedEv.title_zh : selectedEv.title_en)}</strong>
         <span class="v2-badge" style="margin-left:6px">${esc(taxLabel('event_type', selectedEv.type))}</span>
         <div style="margin-top:6px">${esc(state.lang === 'zh' ? selectedEv.summary_zh : selectedEv.summary_en)}</div>
         <div class="v2-bar-sub" style="margin-top:6px">
           ±14d: ${selectedEv.before_rate !== null ? fmtPct(selectedEv.before_rate) : '—'} (n=${selectedEv.before_n})
           → ${selectedEv.after_rate !== null ? fmtPct(selectedEv.after_rate) : '—'} (n=${selectedEv.after_n})
           ${selectedEv.p_value !== null ? ` · p=${selectedEv.p_value}` : ''}
           ${selectedEv.source_url ? ` · <a href="${esc(selectedEv.source_url)}" target="_blank" rel="noopener noreferrer">${esc(t('openSource'))}</a>` : ''}
         </div>
       </div>`
    : '';

  return `
    <div class="v2-chart-wrap">
      <svg class="v2-trend-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
        ${gridLines}
        <path d="${areaPath}" fill="var(--t-accent-soft)" />
        <path d="${linePath}" fill="none" stroke="var(--ink-primary)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        ${dots}
        ${xLabels}
      </svg>
    </div>
    ${eventChips}
    ${eventDetail}
  `;
}

function renderComboCard(combo, kind) {
  const isRisk = kind === 'risk';
  if (!combo) {
    return `<div class="v2-combo-card ${isRisk ? 'is-risk' : 'is-golden'}">
      <div class="v2-combo-head"><span class="v2-badge ${isRisk ? 'bad' : 'good'}">${esc(isRisk ? t('riskTag') : t('goldenTag'))}</span></div>
      <div class="v2-empty" style="margin:auto 0">${esc(isRisk ? t('noRisk') : t('noGolden'))}</div>
    </div>`;
  }
  const dimsHtml = Object.entries(combo.dims || {})
    .map(([k, v]) => `<span class="v2-dim-chip">${esc(t('dims')[k] || k)}: ${esc(taxLabel(k, v))}</span>`)
    .join('');

  return `
    <div class="v2-combo-card ${isRisk ? 'is-risk' : 'is-golden'} ${combo.confidence === 'low' ? 'is-low-conf' : ''}">
      <div class="v2-combo-head">
        <span class="v2-badge ${isRisk ? 'bad' : 'good'}">${esc(isRisk ? t('riskTag') : t('goldenTag'))}</span>
        ${confBadge(combo.confidence)}
      </div>
      <div class="v2-combo-rate" style="color:${isRisk ? 'var(--bad)' : 'var(--good)'}">${fmtPct(combo.bayes_rate)}</div>
      <div class="v2-combo-dims">${dimsHtml}</div>
      <div class="v2-combo-foot">n=${combo.n} · raw ${fmtPct(combo.raw_rate)} · lift ${combo.lift >= 0 ? '+' : ''}${Math.round(combo.lift * 100)}%</div>
    </div>
  `;
}

function renderOverview() {
  const ins = state.insights;
  const counts = ins?.counts || { initial_signup_cases: 0, cold_start_target: 30, approved: 0, rejected: 0 };
  const isCold = !ins || ins.mode === 'cold_start';
  const latestReport = state.reports[0];

  const bannerHtml = isCold
    ? `<div class="v2-banner">
         <div class="v2-banner-main">
           <span class="v2-banner-eyebrow">${esc(t('coldStartEyebrow'))}</span>
           <div class="v2-banner-text">${esc(t('coldStartText')(counts.initial_signup_cases, counts.cold_start_target, counts.approved, counts.rejected))}</div>
         </div>
         <div class="v2-progress-wrap">
           <div class="v2-progress-meta"><span>Progress</span><span>${counts.initial_signup_cases} / ${counts.cold_start_target}</span></div>
           <div class="v2-progress-track"><div class="v2-progress-fill" style="width:${Math.min(100, Math.round((counts.initial_signup_cases / counts.cold_start_target) * 100))}%"></div></div>
         </div>
       </div>`
    : `<div class="v2-banner">
         <div class="v2-banner-main">
           <span class="v2-banner-eyebrow">${esc(t('outlookEyebrow'))}</span>
           <div class="v2-banner-text">${esc(
             latestReport
               ? state.lang === 'zh'
                 ? latestReport.outlook_zh || latestReport.summary_zh
                 : latestReport.outlook_en || latestReport.summary_en
               : t('outlookFallback')
           )}</div>
         </div>
       </div>`;

  const golden = ins?.module2_combos?.golden_combos || [];
  const risks = ins?.module2_combos?.risk_minefields || [];

  const clean = ins?.module3_clean_diff || { cohort_type: 'relaxed_legacy', iv_ranking: [], preauth_breakdown: [], failure_stage_breakdown: [] };
  const maxIv = Math.max(0.05, ...clean.iv_ranking.map((x) => x.iv || 0));

  const ivHtml =
    clean.iv_ranking.length > 0 && clean.iv_ranking.some((x) => x.distinct_values > 0)
      ? `<div class="v2-bar-list">${clean.iv_ranking
          .map((item) => {
            const topStr = (item.top_values || [])
              .slice(0, 3)
              .map((v) => `${taxLabel(item.dimension, v.value)} ${fmtPct(v.rate)} (n=${v.n})`)
              .join(' · ');
            return `<div class="v2-bar-row">
              <div class="v2-bar-top">
                <strong>${esc(t('dims')[item.dimension] || item.dimension)}</strong>
                <span class="v2-bar-sub">IV ${item.iv.toFixed(3)}</span>
              </div>
              <div class="v2-bar-track"><div class="v2-bar-fill" style="width:${Math.min(100, Math.round((item.iv / maxIv) * 100))}%"></div></div>
              <div class="v2-bar-sub">${esc(topStr || '—')}</div>
            </div>`;
          })
          .join('')}</div>`
      : `<div class="v2-empty">—</div>`;

  const renderShareList = (rows, field, tone) => {
    if (!rows || rows.length === 0) return `<div class="v2-bar-sub">—</div>`;
    return `<div class="v2-bar-list">${rows
      .slice(0, 5)
      .map(
        (r) => `<div class="v2-bar-row">
          <div class="v2-bar-top">
            <span>${esc(taxLabel(field, r.value))}</span>
            <span class="v2-bar-sub">${r.count} (${fmtPct(r.share)})</span>
          </div>
          <div class="v2-bar-track"><div class="v2-bar-fill ${tone}" style="width:${Math.round(r.share * 100)}%"></div></div>
        </div>`
      )
      .join('')}</div>`;
  };

  els.viewContainer.innerHTML = `
    ${bannerHtml}
    <section class="v2-trio-grid">
      ${renderComboCard(golden[0], 'golden')}
      ${renderComboCard(golden[1], 'golden')}
      ${renderComboCard(risks[0], 'risk')}
    </section>

    <section class="panel">
      <div class="panel-header">
        <div>
          <h2 class="panel-title">${esc(t('trendTitle'))}</h2>
          <p class="panel-sub">${esc(t('trendSub'))}</p>
        </div>
      </div>
      ${renderTrendSvg(ins?.module1_radar?.trend || [], ins?.module1_radar?.event_studies || [])}
    </section>

    <section class="v2-two-col">
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">${esc(t('cleanTitle'))}</h2>
            <p class="panel-sub">${esc(clean.cohort_type === 'strict_clean' ? t('cleanSubStrict') : t('cleanSubRelaxed'))}</p>
          </div>
        </div>
        ${ivHtml}
      </div>

      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">${esc(t('funnelTitle'))}</h2>
            <p class="panel-sub">${esc(t('funnelSub'))}</p>
          </div>
        </div>
        <div class="v2-bar-sub" style="margin-bottom:8px;font-weight:600">${esc(t('preauthHeading'))}</div>
        ${renderShareList(clean.preauth_breakdown, 'preauth_status', 'warn')}
        <div class="v2-bar-sub" style="margin:16px 0 8px;font-weight:600">${esc(t('failureHeading'))}</div>
        ${renderShareList(clean.failure_stage_breakdown, 'failure_stage', 'bad')}
      </div>
    </section>
  `;

  els.viewContainer.querySelectorAll('[data-event-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-event-id');
      state.selectedEventId = state.selectedEventId === id ? null : id;
      renderOverview();
    });
  });
}

function renderReports() {
  const cal = state.insights?.module1_radar?.calendar_periodicity || { ready: false, span_days: 0, required_days: 60, buckets: {} };
  const bucketKeys = ['month_start', 'month_mid', 'month_end', 'weekday', 'weekend'];

  const periodHtml = `
    <section class="panel" style="margin-bottom:18px">
      <div class="panel-header">
        <div>
          <h2 class="panel-title">${esc(t('periodTitle'))}</h2>
          <p class="panel-sub">${esc(cal.ready ? t('periodReady')(cal.span_days) : t('periodWaiting')(cal.span_days, cal.required_days))}</p>
        </div>
      </div>
      <div class="v2-period-grid">
        ${bucketKeys
          .map((k) => {
            const b = cal.buckets?.[k] || { total: 0, rate: null };
            return `<div class="v2-period-cell">
              <div class="label">${esc(t('buckets')[k])}</div>
              <div class="val">${fmtPct(b.rate)}</div>
              <div class="v2-bar-sub">n=${b.total}</div>
            </div>`;
          })
          .join('')}
      </div>
    </section>
  `;

  const feedHtml =
    state.reports.length > 0
      ? state.reports
          .map(
            (r) => `<article class="v2-report-card">
              <div class="v2-case-tags">
                <span class="v2-badge">${esc(r.period_type?.toUpperCase() || 'REPORT')}</span>
                <span class="v2-bar-sub">${esc(r.period_label)} · ${esc(r.published_at?.slice(0, 10))}</span>
              </div>
              <h3>${esc(state.lang === 'zh' ? r.title_zh || r.period_label : r.title_en || r.period_label)}</h3>
              <p>${esc(state.lang === 'zh' ? r.summary_zh : r.summary_en)}</p>
              ${r.outlook_zh || r.outlook_en ? `<div class="v2-bar-sub">→ ${esc(state.lang === 'zh' ? r.outlook_zh : r.outlook_en)}</div>` : ''}
            </article>`
          )
          .join('')
      : `<div class="v2-empty">${esc(t('noReports'))}</div>`;

  els.viewContainer.innerHTML = `
    ${periodHtml}
    <section class="panel">
      <div class="panel-header">
        <h2 class="panel-title">${esc(t('reportsTitle'))}</h2>
      </div>
      ${feedHtml}
    </section>
  `;
}

function getFilteredCases() {
  const f = state.filters;
  const q = f.search.trim().toLowerCase();
  const now = Date.now();
  return state.cases
    .filter((c) => {
      if (f.outcome !== 'all' && c.outcome !== f.outcome) return false;
      if (f.region !== 'all' && c.home_region !== f.region) return false;
      if (f.issuer !== 'all' && (c.card_issuer || 'unknown') !== f.issuer) return false;
      if (f.geo !== 'all' && (c.geo_match || 'unknown') !== f.geo) return false;
      if (f.preauth !== 'all' && (c.preauth_status || 'unknown') !== f.preauth) return false;
      if (f.cleanOnly) {
        const cleanCard = c.card_type === 'credit' || c.card_type === 'debit';
        if (c.proxy_used !== false || !cleanCard) return false;
      }
      if (f.highComp && (c.completeness || 0) < 5) return false;
      if (f.window !== 'all') {
        const ts = Date.parse(c.posted_at);
        if (!ts || now - ts > Number(f.window) * 86400000) return false;
      }
      if (q) {
        const hay = [
          c.home_region, c.source_platform, c.card_issuer, c.card_brand, c.card_region,
          c.error_code, c.key_tips, c.raw_summary, c.info_fill_notes,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => (Date.parse(b.posted_at) || 0) - (Date.parse(a.posted_at) || 0));
}

function renderCases() {
  const regions = [...new Set(state.cases.map((c) => c.home_region).filter((r) => r && r !== 'unknown'))].sort();
  const issuers = [...new Set(state.cases.map((c) => c.card_issuer).filter((r) => r && r !== 'unknown'))].sort();
  const filtered = getFilteredCases();

  const opt = (val, label, cur) => `<option value="${esc(val)}" ${val === cur ? 'selected' : ''}>${esc(label)}</option>`;

  els.viewContainer.innerHTML = `
    <section class="v2-case-filters">
      <div class="v2-filter-row">
        <input id="v2Search" type="search" value="${esc(state.filters.search)}" placeholder="${esc(t('searchPlaceholder'))}" />
        <select id="v2Outcome">
          ${opt('all', t('allOutcome'), state.filters.outcome)}
          ${['approved', 'rejected', 'upgraded_payg', 'unknown'].map((k) => opt(k, taxLabel('outcome', k), state.filters.outcome)).join('')}
        </select>
        <select id="v2Region">
          ${opt('all', t('allRegion'), state.filters.region)}
          ${regions.map((r) => opt(r, r, state.filters.region)).join('')}
        </select>
        <select id="v2Issuer">
          ${opt('all', t('allIssuer'), state.filters.issuer)}
          ${issuers.map((i) => opt(i, taxLabel('card_issuer', i), state.filters.issuer)).join('')}
        </select>
        <select id="v2Geo">
          ${opt('all', t('allGeo'), state.filters.geo)}
          ${['full_match', 'partial', 'mismatch', 'unknown'].map((k) => opt(k, taxLabel('geo_match', k), state.filters.geo)).join('')}
        </select>
        <select id="v2Preauth">
          ${opt('all', t('allPreauth'), state.filters.preauth)}
          ${['passed_refunded', 'charged_then_abc', 'no_charge_abc', 'bank_declined', 'unknown'].map((k) => opt(k, taxLabel('preauth_status', k), state.filters.preauth)).join('')}
        </select>
        <select id="v2Window">
          ${opt('all', t('allWindow'), state.filters.window)}
          ${opt('7', t('win7'), state.filters.window)}
          ${opt('30', t('win30'), state.filters.window)}
          ${opt('90', t('win90'), state.filters.window)}
        </select>
      </div>
      <div class="v2-filter-row">
        <button id="v2CleanToggle" type="button" class="v2-toggle-pill ${state.filters.cleanOnly ? 'is-active' : ''}">${esc(t('cleanOnly'))}</button>
        <button id="v2CompToggle" type="button" class="v2-toggle-pill ${state.filters.highComp ? 'is-active' : ''}">${esc(t('highComp'))}</button>
        <span class="v2-bar-sub" style="margin-left:auto">${filtered.length} / ${state.cases.length}</span>
      </div>
    </section>

    <section class="v2-cases-list">
      ${
        filtered.length === 0
          ? `<div class="v2-empty">${esc(t('noCasesMatch'))}</div>`
          : filtered
              .map((c) => {
                const badgeTone = c.outcome === 'approved' ? 'good' : c.outcome === 'rejected' ? 'bad' : 'warn';
                return `<article class="v2-case-row" data-case-id="${esc(c.id)}">
                  <div class="v2-case-top">
                    <div class="v2-case-tags">
                      <span class="v2-badge ${badgeTone}">${esc(taxLabel('outcome', c.outcome))}</span>
                      <span class="v2-badge">${esc(c.home_region || 'unknown')}</span>
                      ${c.card_issuer && c.card_issuer !== 'unknown' ? `<span class="v2-badge">${esc(taxLabel('card_issuer', c.card_issuer))}</span>` : ''}
                      ${c.geo_match && c.geo_match !== 'unknown' ? `<span class="v2-badge">${esc(taxLabel('geo_match', c.geo_match))}</span>` : ''}
                      <span class="v2-badge">${esc(t('completeness'))} ${c.completeness ?? 0}/7</span>
                    </div>
                    <span class="v2-bar-sub">${esc(c.source_platform)} · ${esc(String(c.posted_at || '').slice(0, 10))}</span>
                  </div>
                  <div class="v2-case-summary">${esc(c.raw_summary || c.key_tips)}</div>
                  <div class="v2-case-meta">
                    <span>${esc(taxLabel('card_type', c.card_type))} · ${esc(taxLabel('ip_type', c.ip_type))} · ${esc(taxLabel('preauth_status', c.preauth_status))}</span>
                    <a href="${esc(c.source_url)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">${esc(t('openSource'))} ↗</a>
                  </div>
                </article>`;
              })
              .join('')
      }
    </section>
  `;

  document.getElementById('v2Search')?.addEventListener('input', (e) => {
    state.filters.search = e.target.value;
    renderCases();
  });
  for (const [id, key] of [
    ['v2Outcome', 'outcome'],
    ['v2Region', 'region'],
    ['v2Issuer', 'issuer'],
    ['v2Geo', 'geo'],
    ['v2Preauth', 'preauth'],
    ['v2Window', 'window'],
  ]) {
    document.getElementById(id)?.addEventListener('change', (e) => {
      state.filters[key] = e.target.value;
      renderCases();
    });
  }
  document.getElementById('v2CleanToggle')?.addEventListener('click', () => {
    state.filters.cleanOnly = !state.filters.cleanOnly;
    renderCases();
  });
  document.getElementById('v2CompToggle')?.addEventListener('click', () => {
    state.filters.highComp = !state.filters.highComp;
    renderCases();
  });
  els.viewContainer.querySelectorAll('[data-case-id]').forEach((row) => {
    row.addEventListener('click', () => {
      const target = state.cases.find((x) => x.id === row.getAttribute('data-case-id'));
      if (target) openDrawer(target);
    });
  });
}

function renderResources() {
  const tools = state.resources.tools || [];
  const guides = state.resources.guides || [];
  const all = [...tools, ...guides];
  if (all.length === 0) {
    els.resourcesSection.hidden = true;
    return;
  }
  els.resourcesSection.hidden = false;
  els.resourcesSection.innerHTML = `
    <div class="v2-res-head">
      <h2>${esc(t('resourcesTitle'))}</h2>
      <span class="v2-bar-sub">${esc(t('resourcesSub'))}</span>
    </div>
    <div class="v2-res-grid">
      ${all
        .map(
          (item) => `<a class="v2-res-card" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">
            <div class="v2-res-card-top">
              <span>${esc(state.lang === 'zh' ? item.name_zh : item.name_en)}</span>
              <span class="v2-badge">${esc(state.lang === 'zh' ? item.tag_zh : item.tag_en)}</span>
            </div>
            <p>${esc(state.lang === 'zh' ? item.desc_zh : item.desc_en)}</p>
          </a>`
        )
        .join('')}
    </div>
  `;
}

function openDrawer(c) {
  state.selectedCase = c;
  const tone = c.outcome === 'approved' ? 'good' : c.outcome === 'rejected' ? 'bad' : 'warn';
  els.drawerBadge.innerHTML = `<span class="v2-badge ${tone}">${esc(taxLabel('outcome', c.outcome))}</span>`;
  els.drawerTitle.textContent = `${c.home_region || 'OCI'} · ${c.source_platform}`;
  els.drawerLink.href = c.source_url || '#';

  const rows = [
    ['Posted', c.posted_at],
    [t('dims').card_issuer, taxLabel('card_issuer', c.card_issuer)],
    [t('dims').card_type, `${taxLabel('card_type', c.card_type)} / ${c.card_brand || '—'} (${c.card_region || '—'})`],
    [t('dims').geo_match, taxLabel('geo_match', c.geo_match)],
    [t('dims').ip_type, `${taxLabel('ip_type', c.ip_type)} (proxy: ${c.proxy_used === null ? '—' : String(c.proxy_used)})`],
    [t('dims').email_type, taxLabel('email_type', c.email_type)],
    ['Pre-Auth', `${taxLabel('preauth_status', c.preauth_status)} · ${c.preauth_note || '—'}`],
    ['Failure Stage', `${taxLabel('failure_stage', c.failure_stage)} · ${c.error_code || '—'}`],
    ['Summary', c.raw_summary],
    ['Key Tips', c.key_tips],
  ];

  els.drawerBody.innerHTML = rows
    .map(
      ([k, v]) => `<div style="margin-bottom:12px">
        <div class="v2-bar-sub" style="margin-bottom:2px">${esc(k)}</div>
        <div style="font-size:13px;line-height:1.6">${esc(v)}</div>
      </div>`
    )
    .join('');

  els.drawerBackdrop.classList.add('is-open');
  els.drawer.classList.add('is-open');
}

function closeDrawer() {
  els.drawerBackdrop.classList.remove('is-open');
  els.drawer.classList.remove('is-open');
}

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add('is-visible');
  setTimeout(() => els.toast.classList.remove('is-visible'), 1800);
}

function renderActiveView() {
  if (state.activeTab === 'overview') renderOverview();
  else if (state.activeTab === 'reports') renderReports();
  else renderCases();
}

function renderAll() {
  syncStaticChrome();
  renderKPIs();
  renderActiveView();
  renderResources();
  requestAnimationFrame(updateTabIndicator);
}

async function fetchJson(url, fallback) {
  try {
    const resp = await fetch(url, { cache: 'no-cache' });
    if (!resp.ok) return fallback;
    return await resp.json();
  } catch {
    return fallback;
  }
}

async function init() {
  els.langToggle.addEventListener('click', () => {
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    try { localStorage.setItem('oft_lang', state.lang); } catch {}
    renderAll();
  });

  els.themeToggle.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('oft_theme', next); } catch {}
    syncThemeUI();
  });

  els.tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.dataset.tab;
      els.tabs.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
      updateTabIndicator();
      renderActiveView();
    });
  });

  els.drawerClose.addEventListener('click', closeDrawer);
  els.drawerBackdrop.addEventListener('click', closeDrawer);
  els.copySourceBtn.addEventListener('click', async () => {
    if (!state.selectedCase?.source_url) return;
    try {
      await navigator.clipboard.writeText(state.selectedCase.source_url);
      showToast(t('copied'));
    } catch {}
  });

  window.addEventListener('resize', updateTabIndicator);

  const [cases, insights, reports, taxonomy, resources] = await Promise.all([
    fetchJson('./data/cases.json', []),
    fetchJson('./data/insights.json', null),
    fetchJson('./data/reports.json', []),
    fetchJson('./data/taxonomy.json', {}),
    fetchJson('./data/resources.json', { tools: [], guides: [] }),
  ]);

  state.cases = Array.isArray(cases) ? cases : [];
  state.insights = insights;
  state.reports = Array.isArray(reports) ? reports : [];
  state.taxonomy = taxonomy || {};
  state.resources = resources || { tools: [], guides: [] };

  renderAll();
  try {
    await document.fonts.ready;
    updateTabIndicator();
  } catch {}
}

init();
