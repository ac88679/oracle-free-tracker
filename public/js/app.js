// Oracle Free Tracker V2.2 Dashboard (Vanilla ES Module, zero runtime deps)
// Studio Monochrome aesthetic aligned with transitions.dev

const STATIC_NO_DIFF_CLAIMS = {
  zh: [
    {
      label: '按分钟 / 整点提交',
      desc: '每 10 分钟分桶检验无显著差异（p=0.30），发帖时间也滞后于提交时间。',
    },
    {
      label: '月初 / 月中 / 月末放水',
      desc: '三个时间段通过率基本持平（50% / 52% / 54%，p=0.93）。',
    },
    {
      label: '手机流量比宽带更稳',
      desc: '手机流量 74% vs 宽带直连 77%（p=0.92），关键是不挂代理。',
    },
    {
      label: 'Visa / Mastercard / Amex 差距大',
      desc: '三大卡组织实测接近（56% / 61% / 63%，p=0.86）。',
    },
    {
      label: '必须开无痕模式',
      desc: '无痕 81% vs 普通窗口 100%（p=0.18），更关键是关掉广告拦截插件。',
    },
    {
      label: '大陆卡地址写中文 / 英文 / 拼音',
      desc: '格式间无显著差异（p=0.26）；严查字符级账单校验主要是美卡与港卡。',
    },
  ],
  en: [
    {
      label: 'Submitting at specific minutes / top of hour',
      desc: '10-minute bins show no statistical difference (p=0.30), and posts lag actual submit times.',
    },
    {
      label: 'Month-start / month-end surges',
      desc: 'Early, mid, and late month rates are flat (50% / 52% / 54%, p=0.93).',
    },
    {
      label: 'Mobile data beats home broadband',
      desc: 'Mobile 74% vs. direct broadband 77% (p=0.92) — staying off proxies is what matters.',
    },
    {
      label: 'Visa vs. Mastercard vs. Amex',
      desc: 'Pass rates sit close together (56% / 61% / 63%, p=0.86).',
    },
    {
      label: 'Incognito mode is mandatory',
      desc: 'Incognito 81% vs. normal window 100% (p=0.18); disabling ad-blockers matters more.',
    },
    {
      label: 'CN card address format (CN / EN / Pinyin)',
      desc: 'No clear gap (p=0.26); strict character-level AVS checks mainly hit US and HK cards.',
    },
  ],
};

const I18N = {
  zh: {
    docTitle: 'NoABC · 今天龟壳好撬吗？',
    brandTag: 'OCI 永久免费',
    heroEyebrow: 'OCI ALWAYS FREE · 社区实测',
    heroTitle: '今天龟壳好撬吗？',
    heroDesc: '都说撬龟壳全看玄学，这里攒了 NodeSeek、Linux.do、V2EX 等社区的真实反馈，看看最近好不好过、哪些姿势真管用。',
    themeDark: '深色',
    themeLight: '浅色',
    langSwitch: 'EN',
    tabOverview: '总览',
    tabReports: '周/月复盘',
    tabCases: '全部案例',
    kpi1: '01 · 社区实测样本',
    kpi2: '02 · 近期过审率',
    kpi3: '03 · 风控体感',
    kpi4: '04 · 热门过审地区',
    kpiTag2: '近90天',
    kpiTag3: '趋势',
    kpiTag4: '实测',
    recentTag: (n) => `近14天 ${n}`,
    radarSurge: '近期偏松',
    radarNormal: '近期常态',
    radarTight: '近期偏紧',
    radarShortSurge: '偏松',
    radarShortNormal: '常态',
    radarShortTight: '偏紧',
    baselineFoot: (pct) => `历史均值 ${pct}`,
    topRegionSub: (n) => `已过审 ${n} 条`,
    noApprovedYet: '等待更多通过记录',
    recentTitle: '最新实测动态',
    recentSub: '点击任意记录查看完整卡种、网络和注册细节',
    viewAllCases: (n) => `查看全部 ${n} 条 →`,

    picksTitle: '实测怎么配更稳',
    picksSub: (n) => `按 ${n} 条社区反馈自动算出样本最多、通过率最高的组合`,
    picksTabBest: '高胜率配置',
    picksTabPitfalls: '避坑提醒',
    pickKickerCombo: '首选组合',
    pickKickerBanks: '热门银行',
    pickKickerTime: '建议时段 · 北京时间',
    pickKickerPace: '失败后节奏',
    pickKickerWorstCard: '高频踩坑卡',
    pickKickerRapid: '连续重试',
    pickKickerLowTime: '低谷时段 · 北京时间',
    pickKickerMismatch: '网络与三地',
    pickTagDirect: '本地直连',
    pickTagCredit: '实体信用卡',
    pickTagDebit: '实体借记卡',
    pickTagFullMatch: '三地一致',
    pickWaitVal: '隔 1 天+',
    pickRapidVal: '24h 内连刷',
    pickComboFoot: (app, n, secPct, secApp, secN) =>
      secN ? `${app}/${n} 过 · 信用卡+三地一致 ${secPct} (${secApp}/${secN})` : `${app}/${n} 过`,
    pickBanksFoot: '点卡行看实测案例 · 实体卡优先',
    pickTimeFoot: (app, n, lowSlot, lowPct) => `${app}/${n} 过 · 避开 ${lowSlot} (${lowPct})`,
    pickLowTimeFoot: (app, n, bestSlot, bestPct) => `${app}/${n} 过 · 晚间 ${bestSlot} 达 ${bestPct}`,
    pickPaceFoot: (share) => `${share} 的过审号经过多次重试`,
    pickCmpWait: '隔1天+',
    pickCmpRapid: '连刷',
    pickWorstCardFoot: (app, n) => `${app}/${n} 过 · 大陆地址易卡 AVS 校验`,
    pickRapidFoot: (app, n, waitPct) => `${app}/${n} 过 · 冷却 1 天以上升至 ${waitPct}`,
    pickMismatchFoot: (mApp, mN, pPct, pApp, pN) => `三地不符 ${mApp}/${mN} · 挂代理 ${pPct} (${pApp}/${pN})`,
    pickTagMismatch: '三地不一致',
    pickTagProxy: '使用代理',
    slapLabel: '拍龟壳',
    slapAria: '觉得有用就拍一下龟壳',
    slapParticles: ['+1', '啪!', '好撬!', '退散ABC!', '稳了!', '拍一下', '手感不错'],
    slapFeverParticles: ['啪啪啪!', '龟壳松了!', '玄学+10%', '屁股红了!', '必下号!'],

    rulesTitle: '常见规律实测对照',
    rulesSub: '用全部社区实测与近 60 天数据对照，看常见做法是否依然管用',
    statusHolding: '依然吻合',
    statusShifting: '近期有变',
    statusWatch: '样本还少',
    recent60Prefix: '近 60 天',
    allTimePrefix: '全部',
    ruleLabels: {
      cooldown: { name: '失败后冷却', a: '冷却 1 天以上', b: '24h 内连刷' },
      no_proxy: { name: '网络环境', a: '本地直连', b: '使用代理' },
      geo_match: { name: '三地一致', a: '三地一致', b: '不一致' },
      credit_over_debit: { name: '直连卡种', a: '实体信用卡', b: '借记卡' },
      first_vs_retry: { name: '申请次数', a: '首次提交', b: '多次重试' },
    },
    retryShareNote: (pct, multi, tot) => `已过审中 ${pct}（${multi}/${tot}）为多次重试后通过`,
    timeTitle: '按时段看（北京时间 · 仅实时发帖）',
    timeSubNote: (n) => `共 ${n} 条实时帖`,
    morningDipHolding: '上午偏低 · 依然吻合',
    morningDipShifting: '上午偏低 · 近期减弱',
    morningDipWatch: '持续观察',
    timeSlots: {
      '02_07': '02:00–07:59',
      '08_13': '08:00–13:59',
      '14_19': '14:00–19:59',
      '20_01': '20:00–01:59',
    },
    mythAccTrigger: '历史 268 例实测：6 项未见明显差别的说法',

    dimIssuerTitle: '按发卡行看',
    dimCardTitle: '按卡种与热门卡',
    dimRegionTitle: '过审热门地区',
    dimCountSub: '过/总',
    dimApprovedSub: '过审条数',
    netDirect: '直连（未挂代理）',
    netProxy: '使用代理',
    trendTitle: '每周过审率走势与官方动态',
    trendSub: '统计社区实测（不含官方纯投诉工单区），点击下方节点查看官方动态前后 14 天变化',
    noTrend: '带日期的注册记录还不够，暂无法绘制走势图。',
    funnelTitle: '预授权与被拒环节',
    funnelSub: '包含 Oracle 官方社区工单记录，区分银行拒付与甲骨文风控 ABC',
    preauthHeading: '扣款预授权情况',
    failureHeading: '失败卡点',

    monthlyTitle: '月度走势与 Oracle 官方动态',
    monthlySub: '黄点代表当月有 Oracle 财报或政策调整，点击下方事件查看前后 ±14 天过审变化',
    waveLooser: '偏松',
    waveNormal: '常态',
    waveTighter: '偏紧',
    waveLowN: '样本少',
    reportsTitle: '周报与月报',
    noReports: '暂无复盘记录，每周或每月结合月度走势与官方动态更新。',
    searchPlaceholder: '搜索地区、发卡行、2233、ABC 报错或关键词…',
    allOutcome: '全部结果',
    allRegion: '全部主区域',
    allIssuer: '全部发卡行',
    allGeo: '三地一致性',
    allPreauth: '预授权情况',
    allWindow: '全部时间',
    win7: '近 7 天',
    win30: '近 30 天',
    win90: '近 90 天',
    cleanOnly: '仅看直连 + 实体卡',
    highComp: '信息较完整',
    noCasesMatch: '没有符合当前筛选条件的记录。',
    drawerTitle: '案例详情',
    drawerClose: '关闭',
    copyLink: '复制链接',
    copied: '已复制链接',
    openSource: '查看原帖',
    footerData: '数据整理自公开社区实测帖，仅供参考',
    passRejectNote: (app, rej, tickets) =>
      tickets > 0 ? `${app} 过 · ${rej} 拒 · ${tickets} 工单` : `${app} 过 · ${rej} 拒`,
    statusSynced: (n) => `已收录 ${n} 条实测`,
    statusEmpty: '暂无记录',
    dims: {
      card_issuer: '发卡行',
      card_product: '卡产品',
      email_type: '邮箱',
      home_region: '主区域',
      card_brand: '卡组织',
      card_type: '卡种',
      ip_type: '网络',
      geo_match: '三地一致',
      card_region: '发卡地',
      attempt_bucket: '申请次数',
      cooldown_mentioned: '冷却间隔',
    },
    drawerFields: {
      posted: '发布时间',
      preauth: '预授权情况',
      failure: '失败环节',
      fillNotes: '补充细节',
      summary: '实测经过',
      tips: '经验要点',
    },
  },
  en: {
    docTitle: 'NoABC · Will OCI Let You In Today?',
    brandTag: 'OCI FREE',
    heroEyebrow: 'OCI ALWAYS FREE · COMMUNITY LOG',
    heroTitle: 'Will OCI Let You In Today?',
    heroDesc:
      'People call Oracle Free Tier signups pure luck. Here are real community reports — see if today looks loose or tight, and what actually works.',
    themeDark: 'Dark',
    themeLight: 'Light',
    langSwitch: '中文',
    tabOverview: 'Overview',
    tabReports: 'Reviews',
    tabCases: 'All Cases',
    kpi1: '01 · Community Reports',
    kpi2: '02 · Recent Pass Rate',
    kpi3: '03 · Risk Signal',
    kpi4: '04 · Top Approved Region',
    kpiTag2: '90D',
    kpiTag3: 'TREND',
    kpiTag4: 'ACTUAL',
    recentTag: (n) => `14d: ${n}`,
    radarSurge: 'Looser Lately',
    radarNormal: 'Normal',
    radarTight: 'Tighter Lately',
    radarShortSurge: 'Looser',
    radarShortNormal: 'Normal',
    radarShortTight: 'Tighter',
    baselineFoot: (pct) => `Historical avg ${pct}`,
    topRegionSub: (n) => `${n} approved`,
    noApprovedYet: 'Waiting for approved cases',
    recentTitle: 'Latest Reports',
    recentSub: 'Click any row to inspect card, network, and signup details',
    viewAllCases: (n) => `View all ${n} →`,

    picksTitle: 'What Works Best Right Now',
    picksSub: (n) => `Auto-ranked from ${n} community reports by sample size and pass rate`,
    picksTabBest: 'Top Setup',
    picksTabPitfalls: 'Watch Out',
    pickKickerCombo: 'BEST COMBO',
    pickKickerBanks: 'TOP BANKS',
    pickKickerTime: 'BEST HOURS · UTC+8',
    pickKickerPace: 'RETRY PACE',
    pickKickerWorstCard: 'HIGH-FAIL CARD',
    pickKickerRapid: 'RAPID RETRY',
    pickKickerLowTime: 'LOWEST HOURS · UTC+8',
    pickKickerMismatch: 'PROXY & GEO',
    pickTagDirect: 'Direct IP',
    pickTagCredit: 'Credit Card',
    pickTagDebit: 'Debit Card',
    pickTagFullMatch: 'Geo Match',
    pickWaitVal: 'Wait 1d+',
    pickRapidVal: 'Within 24h',
    pickComboFoot: (app, n, secPct, secApp, secN) =>
      secN ? `${app}/${n} pass · Credit+Geo ${secPct} (${secApp}/${secN})` : `${app}/${n} pass`,
    pickBanksFoot: 'Click any bank to filter cases',
    pickTimeFoot: (app, n, lowSlot, lowPct) => `${app}/${n} pass · Avoid ${lowSlot} (${lowPct})`,
    pickLowTimeFoot: (app, n, bestSlot, bestPct) => `${app}/${n} pass · ${bestSlot} hits ${bestPct}`,
    pickPaceFoot: (share) => `${share} of approved signups took retries`,
    pickCmpWait: '1d+',
    pickCmpRapid: '<24h',
    pickWorstCardFoot: (app, n) => `${app}/${n} pass · Billing AVS check fails`,
    pickRapidFoot: (app, n, waitPct) => `${app}/${n} pass · Waiting 1d+ jumps to ${waitPct}`,
    pickMismatchFoot: (mApp, mN, pPct, pApp, pN) => `Geo mismatch ${mApp}/${mN} · Proxy ${pPct} (${pApp}/${pN})`,
    pickTagMismatch: 'Geo Mismatch',
    pickTagProxy: 'Proxy / VPN',
    slapLabel: 'Slap',
    slapAria: 'Slap the shell if this helped you',
    slapParticles: ['+1', 'Slap!', 'Boop!', 'No ABC!', 'Nice!', 'Smack!'],
    slapFeverParticles: ['Combo!', 'Shell loose!', 'Luck +10%!', 'Approved!'],

    rulesTitle: 'What Holds Up in Real Reports',
    rulesSub: 'Comparing all-time vs. last 60 days across two-sided community reports',
    statusHolding: 'Holding',
    statusShifting: 'Shifting',
    statusWatch: 'Low N',
    recent60Prefix: 'Last 60d',
    allTimePrefix: 'All-time',
    ruleLabels: {
      cooldown: { name: 'Retry Cooldown', a: '1d+ wait', b: 'Within 24h' },
      no_proxy: { name: 'Network', a: 'Direct IP', b: 'Proxy / VPN' },
      geo_match: { name: 'Geo Match', a: 'Full match', b: 'Mismatch' },
      credit_over_debit: { name: 'Direct Card', a: 'Credit card', b: 'Debit card' },
      first_vs_retry: { name: 'Attempt #', a: '1st try', b: 'Retries' },
    },
    retryShareNote: (pct, multi, tot) => `${pct} (${multi}/${tot}) of approved accounts took multiple tries`,
    timeTitle: 'By Time of Day (UTC+8 · Live Posts Only)',
    timeSubNote: (n) => `${n} live posts`,
    morningDipHolding: 'Morning dip · Holding',
    morningDipShifting: 'Morning dip · Fading',
    morningDipWatch: 'Watching',
    timeSlots: {
      '02_07': '02:00–07:59',
      '08_13': '08:00–13:59',
      '14_19': '14:00–19:59',
      '20_01': '20:00–01:59',
    },
    mythAccTrigger: '268-case study: 6 common claims with no clear difference',

    dimIssuerTitle: 'By Card Issuer',
    dimCardTitle: 'By Card Type & Product',
    dimRegionTitle: 'Top Approved Regions',
    dimCountSub: 'pass/total',
    dimApprovedSub: 'approved',
    netDirect: 'Direct (No Proxy)',
    netProxy: 'Proxy / VPN',
    trendTitle: 'Weekly Pass Rate & Oracle Events',
    trendSub: 'Community reports only (excluding ticket-only boards); click any event for ±14d shift',
    noTrend: 'Not enough dated signup reports yet to plot a weekly trend.',
    funnelTitle: 'Pre-Auth & Failure Stage',
    funnelSub: 'Includes Oracle Community incident tickets to separate bank declines from ABC blocks',
    preauthHeading: 'Card Pre-Authorization',
    failureHeading: 'Where Rejections Happen',

    monthlyTitle: 'Monthly Waves & Oracle Official Events',
    monthlySub: 'Amber dots mark months with Oracle earnings or quota policy updates; click below for ±14d impact',
    waveLooser: 'Looser',
    waveNormal: 'Normal',
    waveTighter: 'Tighter',
    waveLowN: 'Low N',
    reportsTitle: 'Weekly & Monthly Reviews',
    noReports: 'No reviews yet. Monthly and weekly reviews summarize wave shifts and official events.',
    searchPlaceholder: 'Search region, bank, 2233, ABC error, keywords…',
    allOutcome: 'All Outcomes',
    allRegion: 'All Regions',
    allIssuer: 'All Banks',
    allGeo: 'Geo Match',
    allPreauth: 'Pre-Auth',
    allWindow: 'All Time',
    win7: 'Last 7d',
    win30: 'Last 30d',
    win90: 'Last 90d',
    cleanOnly: 'Direct IP + Physical Card',
    highComp: 'Detailed Reports',
    noCasesMatch: 'No reports match your filters.',
    drawerTitle: 'Report Details',
    drawerClose: 'Close',
    copyLink: 'Copy URL',
    copied: 'Link copied',
    openSource: 'Open Post',
    footerData: 'Compiled from public community reports · for reference only',
    passRejectNote: (app, rej, tickets) =>
      tickets > 0 ? `${app} pass · ${rej} reject · ${tickets} tickets` : `${app} pass · ${rej} reject`,
    statusSynced: (n) => `${n} reports logged`,
    statusEmpty: 'No reports yet',
    dims: {
      card_issuer: 'Issuer',
      card_product: 'Product',
      email_type: 'Email',
      home_region: 'Region',
      card_brand: 'Network',
      card_type: 'Card',
      ip_type: 'IP',
      geo_match: 'Geo Match',
      card_region: 'Card Region',
      attempt_bucket: 'Attempts',
      cooldown_mentioned: 'Cooldown',
    },
    drawerFields: {
      posted: 'Posted',
      preauth: 'Pre-Auth',
      failure: 'Failure Stage',
      fillNotes: 'Extra Notes',
      summary: 'Summary',
      tips: 'Key Notes',
    },
  },
};

const ICON_SUN = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
const ICON_MOON = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
const ICON_CHEVRON = `<svg class="t-accordion-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;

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
  resources: { items: [] },
  selectedEventId: null,
  selectedReportEventId: null,
  picksMode: 'best',
  mythsOpen: false,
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
  brandTag: document.getElementById('brandTag'),
  langToggle: document.getElementById('langToggle'),
  langLabel: document.getElementById('langLabel'),
  themeToggle: document.getElementById('themeToggle'),
  themeIcon: document.getElementById('themeIcon'),
  themeLabel: document.getElementById('themeLabel'),
  heroEyebrow: document.getElementById('heroEyebrow'),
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
  kpiTag2: document.getElementById('kpiTag2'),
  kpiTag3: document.getElementById('kpiTag3'),
  kpiTag4: document.getElementById('kpiTag4'),
  kpiTotal: document.getElementById('kpiTotal'),
  kpiRecentTag: document.getElementById('kpiRecentTag'),
  kpiTotalSub: document.getElementById('kpiTotalSub'),
  kpiPassRate: document.getElementById('kpiPassRate'),
  kpiPassSub: document.getElementById('kpiPassSub'),
  kpiRadarVal: document.getElementById('kpiRadarVal'),
  kpiRadarSub: document.getElementById('kpiRadarSub'),
  kpiTopRegion: document.getElementById('kpiTopRegion'),
  kpiTopRegionSub: document.getElementById('kpiTopRegionSub'),
  viewContainer: document.getElementById('viewContainer'),
  resourcesSection: document.getElementById('resourcesSection'),
  footerData: document.getElementById('footerData'),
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
  slapBtn: document.getElementById('slapBtn'),
  slapCount: document.getElementById('slapCount'),
  slapLabel: document.getElementById('slapLabel'),
  slapParticles: document.getElementById('slapParticles'),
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

function isPassed(c) {
  return c && (c.outcome === 'approved' || c.outcome === 'upgraded_payg');
}

function isCommunity(c) {
  return c && c.source_platform !== 'oracle_community';
}

function taxLabel(field, value) {
  if (!value || value === 'unknown') return state.lang === 'zh' ? '未说明' : 'Unknown';
  const sec = state.taxonomy[field];
  if (!sec) return value;
  const entry = sec.labels ? sec.labels[value] : sec[value];
  if (entry && entry[state.lang]) return entry[state.lang];
  return value;
}

function radarLabel(status, short = false) {
  if (status === 'surge') return short ? t('radarShortSurge') : t('radarSurge');
  if (status === 'tight') return short ? t('radarShortTight') : t('radarTight');
  return short ? t('radarShortNormal') : t('radarNormal');
}

function ruleStatusBadge(status) {
  if (status === 'holding') return `<span class="v2-badge good">${esc(t('statusHolding'))}</span>`;
  if (status === 'shifting') return `<span class="v2-badge warn">${esc(t('statusShifting'))}</span>`;
  return `<span class="v2-badge">${esc(t('statusWatch'))}</span>`;
}

function waveBadge(wave) {
  if (wave === 'looser') return `<span class="v2-badge good">${esc(t('waveLooser'))}</span>`;
  if (wave === 'tighter') return `<span class="v2-badge bad">${esc(t('waveTighter'))}</span>`;
  if (wave === 'normal') return `<span class="v2-badge">${esc(t('waveNormal'))}</span>`;
  return `<span class="v2-badge">${esc(t('waveLowN'))}</span>`;
}

function syncThemeUI() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  els.themeIcon.innerHTML = isDark ? ICON_SUN : ICON_MOON;
  els.themeLabel.textContent = isDark ? t('themeLight') : t('themeDark');
}

function syncStaticChrome() {
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
  document.title = t('docTitle');
  els.brandTag.textContent = t('brandTag');
  els.langLabel.textContent = t('langSwitch');
  els.heroEyebrow.textContent = t('heroEyebrow');
  els.heroTitle.textContent = t('heroTitle');
  els.heroDesc.textContent = t('heroDesc');
  els.tabOverviewLabel.textContent = t('tabOverview');
  els.tabReportsLabel.textContent = t('tabReports');
  els.tabCasesLabel.textContent = t('tabCases');
  els.kpiLabel1.textContent = t('kpi1');
  els.kpiLabel2.textContent = t('kpi2');
  els.kpiLabel3.textContent = t('kpi3');
  els.kpiLabel4.textContent = t('kpi4');
  els.kpiTag2.textContent = t('kpiTag2');
  els.kpiTag3.textContent = t('kpiTag3');
  els.kpiTag4.textContent = t('kpiTag4');
  els.footerData.textContent = t('footerData');
  els.drawerCloseLabel.textContent = t('drawerClose');
  els.copySourceLabel.textContent = t('copyLink');
  els.drawerLinkLabel.textContent = t('openSource');
  if (els.slapLabel && !slapState.comboActive) els.slapLabel.textContent = t('slapLabel');
  if (els.slapBtn) els.slapBtn.setAttribute('aria-label', t('slapAria'));
  syncThemeUI();
}

function updateTabIndicator() {
  const activeEl = els.tabs.find((b) => b.dataset.tab === state.activeTab);
  if (!activeEl || !els.tabIndicator) return;
  els.tabIndicator.style.width = `${activeEl.offsetWidth}px`;
  els.tabIndicator.style.transform = `translateX(${activeEl.offsetLeft}px)`;
}

function switchTab(tabName) {
  state.activeTab = tabName;
  els.tabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tabName)));
  updateTabIndicator();
  renderActiveView();
}

function renderKPIs() {
  const ins = state.insights;
  const counts = ins?.counts || {
    total_cases: state.cases.length,
    community_cases: 0,
    ticket_only_cases: 0,
    approved: 0,
    rejected: 0,
  };
  const radar = ins?.module1_radar?.radar || { status: 'normal', baseline_rate: 0, recent_14d_rate: null, recent_14d_n: 0 };
  const combos = ins?.module2_combos || { global_weighted_rate: 0 };

  els.casesTabCount.textContent = String(counts.total_cases);
  els.reportsTabCount.textContent = String(state.reports.length);

  els.statusDot.className = `status-dot ${counts.total_cases > 0 ? 'is-live' : 'is-empty'}`;
  els.statusText.classList.remove('t-shimmer');
  els.statusText.textContent = counts.total_cases > 0 ? t('statusSynced')(counts.total_cases) : t('statusEmpty');

  els.heroRadarPill.className = `radar-pill radar-${radar.status}`;
  els.heroRadarText.textContent = radarLabel(radar.status, false);

  els.kpiTotal.textContent = String(counts.community_cases ?? counts.initial_signup_cases ?? 0);
  els.kpiRecentTag.textContent = t('recentTag')(radar.recent_14d_n);
  els.kpiTotalSub.textContent = t('passRejectNote')(counts.approved, counts.rejected, counts.ticket_only_cases || 0);

  els.kpiPassRate.textContent = (counts.community_cases || 0) ? fmtPct(combos.global_weighted_rate) : '—';
  els.kpiPassSub.textContent =
    radar.recent_14d_rate !== null
      ? `${t('recentTag')(radar.recent_14d_n)} · ${fmtPct(radar.recent_14d_rate)}`
      : t('baselineFoot')(fmtPct(radar.baseline_rate));

  els.kpiRadarVal.textContent = radarLabel(radar.status, true);
  els.kpiRadarSub.textContent = t('baselineFoot')(fmtPct(radar.baseline_rate));

  // KPI 4: Top approved home_region by approved count
  const regionMap = new Map();
  for (const c of state.cases) {
    if (isPassed(c) && c.home_region && c.home_region !== 'unknown') {
      regionMap.set(c.home_region, (regionMap.get(c.home_region) || 0) + 1);
    }
  }
  const topRegion = [...regionMap.entries()].sort((a, b) => b[1] - a[1])[0];
  if (topRegion) {
    els.kpiTopRegion.textContent = topRegion[0];
    els.kpiTopRegionSub.textContent = t('topRegionSub')(topRegion[1]);
  } else {
    els.kpiTopRegion.textContent = '—';
    els.kpiTopRegionSub.textContent = t('noApprovedYet');
  }
}

function aggregateDimension(cases, getKey, getLabel, { minN = 2, limit = 5 } = {}) {
  const map = new Map();
  for (const c of cases) {
    const key = getKey(c);
    if (!key || key === 'unknown' || key === 'other') continue;
    const cur = map.get(key) || { key, label: getLabel(key), total: 0, approved: 0 };
    cur.total += 1;
    if (isPassed(c)) cur.approved += 1;
    map.set(key, cur);
  }
  return [...map.values()]
    .filter((r) => r.total >= minN)
    .sort((a, b) => b.total - a.total || b.approved - a.approved)
    .slice(0, limit);
}

function renderBreakdownCard(title, rows, subLabel = t('dimCountSub')) {
  const body =
    rows.length === 0
      ? `<div class="v2-bar-sub">—</div>`
      : `<div class="v2-bar-list">${rows
          .map((r) => {
            const rate = r.total ? r.approved / r.total : 0;
            const tone = rate >= 0.6 ? 'good' : rate <= 0.35 ? 'bad' : '';
            return `<div class="v2-bar-row">
              <div class="v2-bar-top">
                <span class="v2-bar-name" title="${esc(r.label)}">${esc(r.label)}</span>
                <span class="v2-bar-sub">${r.approved}/${r.total} (${fmtPct(rate)})</span>
              </div>
              <div class="v2-bar-track"><div class="v2-bar-fill ${tone}" style="width:${Math.max(4, Math.round(rate * 100))}%"></div></div>
            </div>`;
          })
          .join('')}</div>`;

  return `<div class="v2-mini-panel">
    <div class="v2-mini-head">
      <h3 class="v2-mini-title">${esc(title)}</h3>
      <span class="v2-mini-sub">${esc(subLabel)}</span>
    </div>
    ${body}
  </div>`;
}

function renderApprovedRegionCard(cases) {
  const map = new Map();
  for (const c of cases) {
    if (!isPassed(c) || !c.home_region || c.home_region === 'unknown') continue;
    map.set(c.home_region, (map.get(c.home_region) || 0) + 1);
  }
  const rows = [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxVal = rows[0]?.[1] || 1;
  const body =
    rows.length === 0
      ? `<div class="v2-bar-sub">—</div>`
      : `<div class="v2-bar-list">${rows
          .map(
            ([region, cnt]) => `<div class="v2-bar-row">
              <div class="v2-bar-top">
                <span class="v2-bar-name" title="${esc(region)}">${esc(region)}</span>
                <span class="v2-bar-sub">${cnt}</span>
              </div>
              <div class="v2-bar-track"><div class="v2-bar-fill" style="width:${Math.max(8, Math.round((cnt / maxVal) * 100))}%"></div></div>
            </div>`
          )
          .join('')}</div>`;

  return `<div class="v2-mini-panel">
    <div class="v2-mini-head">
      <h3 class="v2-mini-title">${esc(t('dimRegionTitle'))}</h3>
      <span class="v2-mini-sub">${esc(t('dimApprovedSub'))}</span>
    </div>
    ${body}
  </div>`;
}

function renderRulesPanel(mod4) {
  if (!mod4 || !Array.isArray(mod4.rules) || mod4.rules.length === 0) return '';
  const labels = t('ruleLabels');
  const retryMix = mod4.approved_retry_mix;

  const rulesHtml = mod4.rules
    .map((r) => {
      const cfg = labels[r.id];
      if (!cfg) return '';
      const all = r.all || {};
      const rec = r.recent_60d || {};
      const hasAll = all.a_n > 0 && all.b_n > 0;
      const hasRec = rec.a_n >= 3 && rec.b_n >= 3;

      const mainLine = hasAll
        ? `${esc(cfg.a)} <strong>${fmtPct(all.a_rate)}</strong> (${all.a_pass}/${all.a_n}) vs ${esc(cfg.b)} <strong>${fmtPct(all.b_rate)}</strong> (${all.b_pass}/${all.b_n})`
        : '—';

      let metaLine = hasRec
        ? `${esc(t('recent60Prefix'))}: ${fmtPct(rec.a_rate)} (${rec.a_pass}/${rec.a_n}) vs ${fmtPct(rec.b_rate)} (${rec.b_pass}/${rec.b_n})`
        : `${esc(t('allTimePrefix'))}: n=${(all.a_n || 0) + (all.b_n || 0)}`;

      if (r.id === 'first_vs_retry' && retryMix?.total_known > 0) {
        metaLine += ` · ${t('retryShareNote')(fmtPct(retryMix.multi_try_share), retryMix.multi_try, retryMix.total_known)}`;
      }

      return `<div class="v2-rule-row">
        <div class="v2-rule-name">${esc(cfg.name)}</div>
        <div class="v2-rule-body">
          <div class="v2-rule-main">${mainLine}</div>
          <div class="v2-rule-meta">${esc(metaLine)}</div>
        </div>
        <div>${ruleStatusBadge(r.status)}</div>
      </div>`;
    })
    .join('');

  // BJT 4-slot time strip
  const tod = mod4.time_of_day_bjt;
  let timeHtml = '';
  if (tod && tod.realtime_n > 0) {
    const slotLabels = t('timeSlots');
    const dip = tod.morning_dip?.status || 'watch';
    const dipLabel =
      dip === 'holding' ? t('morningDipHolding') : dip === 'shifting' ? t('morningDipShifting') : t('morningDipWatch');
    const dipTone = dip === 'holding' ? 'warn' : '';
    const minRate = Math.min(...tod.slots.filter((s) => s.total >= 5).map((s) => s.rate ?? 1));

    timeHtml = `<div class="v2-time-block">
      <div class="v2-subhead-row">
        <span class="v2-subhead-title">${esc(t('timeTitle'))} <span class="v2-bar-sub" style="margin-left:6px">${esc(t('timeSubNote')(tod.realtime_n))}</span></span>
        <span class="v2-badge ${dipTone}">${esc(dipLabel)}</span>
      </div>
      <div class="v2-time-grid">
        ${tod.slots
          .map((s) => {
            const isLowest = s.total >= 5 && s.rate !== null && s.rate <= minRate + 0.01 && s.rate < 0.45;
            const recNote = s.recent_total >= 3 ? `${t('recent60Prefix')} ${fmtPct(s.recent_rate)}` : `${s.approved}/${s.total}`;
            return `<div class="v2-time-cell ${isLowest ? 'is-low' : ''}">
              <span class="v2-time-slot">${esc(slotLabels[s.slot] || s.slot)}</span>
              <span class="v2-time-val">${fmtPct(s.rate)}</span>
              <span class="v2-bar-sub">${s.approved}/${s.total}${s.recent_total >= 3 ? ` · ${esc(recNote)}` : ''}</span>
            </div>`;
          })
          .join('')}
      </div>
    </div>`;
  }

  // Static collapsed accordion for 6 debunked / no-difference claims
  const myths = STATIC_NO_DIFF_CLAIMS[state.lang] || STATIC_NO_DIFF_CLAIMS.zh;
  const mythsHtml = `
    <div id="mythAccordion" class="t-accordion-item v2-myth-acc" data-open="${state.mythsOpen ? 'true' : 'false'}">
      <button id="mythAccTrigger" type="button" class="t-accordion-trigger" aria-expanded="${state.mythsOpen ? 'true' : 'false'}">
        <span>${esc(t('mythAccTrigger'))}</span>
        ${ICON_CHEVRON}
      </button>
      <div class="t-accordion-panel">
        <div class="t-accordion-inner">
          <div class="v2-myth-list">
            ${myths
              .map(
                (m) => `<div class="v2-myth-item">
                  <span class="v2-myth-label">${esc(m.label)}</span>
                  <span class="v2-myth-desc">${esc(m.desc)}</span>
                </div>`
              )
              .join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  return `<section class="panel v2-section">
    <div class="panel-header">
      <div>
        <h2 class="panel-title">${esc(t('rulesTitle'))}</h2>
        <p class="panel-sub">${esc(t('rulesSub'))}</p>
      </div>
    </div>
    <div class="v2-rule-list">${rulesHtml}</div>
    ${timeHtml}
    ${mythsHtml}
  </section>`;
}

function renderEventChipsAndDetail(events, selectedId, attrName) {
  if (!events || events.length === 0) return '';
  const chips = `<div class="v2-event-list">${events
    .map((ev) => {
      const title = state.lang === 'zh' ? ev.title_zh : ev.title_en;
      const deltaStr = ev.delta !== null ? ` (${ev.delta >= 0 ? '+' : ''}${Math.round(ev.delta * 100)}%)` : '';
      const activeStyle = ev.id === selectedId ? 'border-color:var(--ink-primary);font-weight:600;' : '';
      return `<button type="button" class="v2-event-chip t-press" style="${activeStyle}" ${attrName}="${esc(ev.id)}">
                <span>${esc(ev.date)}</span> · <span>${esc(title)}${esc(deltaStr)}</span>
              </button>`;
    })
    .join('')}</div>`;

  const selectedEv = events.find((e) => e.id === selectedId);
  const detail = selectedEv
    ? `<div class="v2-event-detail">
         <strong>${esc(state.lang === 'zh' ? selectedEv.title_zh : selectedEv.title_en)}</strong>
         <span class="v2-badge" style="margin-left:6px">${esc(taxLabel('event_type', selectedEv.type))}</span>
         <div style="margin-top:6px">${esc(state.lang === 'zh' ? selectedEv.summary_zh : selectedEv.summary_en)}</div>
         <div class="v2-bar-sub" style="margin-top:6px">
           ±14d: ${selectedEv.before_rate !== null ? fmtPct(selectedEv.before_rate) : '—'} (n=${selectedEv.before_n})
           → ${selectedEv.after_rate !== null ? fmtPct(selectedEv.after_rate) : '—'} (n=${selectedEv.after_n})
           ${selectedEv.source_url ? ` · <a href="${esc(selectedEv.source_url)}" target="_blank" rel="noopener noreferrer">${esc(t('openSource'))} ↗</a>` : ''}
         </div>
       </div>`
    : '';

  return `${chips}${detail}`;
}

function renderTrendSvg(rawTrend, events) {
  // Keep recent active weeks (total >= 2 or trailing 26 weeks) so sparse single-post 2025 spikes don't clutter the chart
  const activeTrend = (rawTrend || []).filter((w) => w.total >= 2).slice(-26);
  const trend = activeTrend.length >= 4 ? activeTrend : (rawTrend || []).slice(-24);

  if (trend.length === 0) {
    return `<div class="v2-empty">${esc(t('noTrend'))}</div>`;
  }
  const W = 720;
  const H = 195;
  const padL = 38;
  const padR = 20;
  const padT = 16;
  const padB = 26;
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
    .filter((_, i) => i === 0 || i === pts.length - 1 || i % Math.max(1, Math.floor(pts.length / 6)) === 0)
    .map(
      (p) =>
        `<text x="${p.x.toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="10" fill="var(--text-faint)" font-family="var(--font-mono)">${esc(p.week.slice(5))}</text>`
    )
    .join('');

  const dots = pts
    .map(
      (p) =>
        `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.8" fill="var(--ink-primary)" stroke="var(--card-bg)" stroke-width="2">
           <title>${esc(p.week)}: ${fmtPct(p.rate)} (${p.approved}/${p.total})</title>
         </circle>`
    )
    .join('');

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
    ${renderEventChipsAndDetail((events || []).slice(0, 5), state.selectedEventId, 'data-event-id')}
  `;
}

const slapState = {
  count: 0,
  pendingDelta: 0,
  sessionSynced: 0,
  combo: 0,
  comboActive: false,
  comboTimer: null,
  syncTimer: null,
  kvBound: false,
};

function updatePicksSegIndicator() {
  const seg = document.getElementById('picksSeg');
  const ind = document.getElementById('picksSegIndicator');
  if (!seg || !ind) return;
  const active = seg.querySelector('.v2-seg-btn[aria-pressed="true"]');
  if (!active) return;
  ind.style.width = `${active.offsetWidth}px`;
  ind.style.transform = `translateX(${active.offsetLeft}px)`;
}

function jumpToCasesWithFilter(patch) {
  state.filters = {
    search: '',
    outcome: 'all',
    region: 'all',
    issuer: 'all',
    geo: 'all',
    preauth: 'all',
    window: 'all',
    cleanOnly: false,
    highComp: false,
    ...patch,
  };
  switchTab('cases');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderMiniSparkline(slots, bestSlotId, worstSlotId) {
  const shortLbl = { '02_07': '02', '08_13': '08', '14_19': '14', '20_01': '20' };
  const slotNames = t('timeSlots');
  return `<div class="v2-mini-spark" aria-hidden="true">
    ${(slots || [])
      .map((s) => {
        const h = Math.max(16, Math.round((s.rate || 0) * 100));
        const cls = s.slot === worstSlotId ? 'is-dip' : s.slot === bestSlotId ? 'is-peak' : '';
        return `<div class="v2-spark-col" title="${esc(slotNames[s.slot] || s.slot)}: ${fmtPct(s.rate)} (${s.approved}/${s.total})">
          <div class="v2-spark-track"><div class="v2-spark-bar ${cls}" style="height:${h}%"></div></div>
          <span class="v2-spark-lbl">${esc(shortLbl[s.slot] || s.slot)}</span>
        </div>`;
      })
      .join('')}
  </div>`;
}

function renderQuickPicksCards(qp, mode) {
  if (!qp) return '';
  const slotLabels = t('timeSlots');
  const tagLabelMap = {
    direct: t('pickTagDirect'),
    credit: t('pickTagCredit'),
    debit: t('pickTagDebit'),
    full_match: t('pickTagFullMatch'),
  };

  if (mode === 'pitfalls') {
    const pf = qp.pitfalls || {};
    const wc = pf.worst_card;
    const wcName = wc
      ? wc.kind === 'product'
        ? taxLabel('card_product', wc.code)
        : taxLabel('card_issuer', wc.code)
      : '—';
    const wcFilter = wc
      ? wc.kind === 'issuer'
        ? JSON.stringify({ issuer: wc.code })
        : wc.code === 'hsbc_hk_blue'
          ? JSON.stringify({ issuer: 'hsbc' })
          : JSON.stringify({ search: wc.code })
      : '{}';

    const rr = pf.rapid_retry || {};
    const wt = pf.worst_time;
    const bt = qp.recommended?.best_time;
    const mm = pf.mismatch || {};
    const px = pf.proxy || {};

    return `
      <div class="v2-pick-card">
        <div class="v2-pick-kicker"><span>01 · ${esc(t('pickKickerWorstCard'))}</span><span>${wc ? `${wc.approved}/${wc.total}` : ''}</span></div>
        <div class="v2-pick-num is-bad">${wc ? fmtPct(wc.rate) : '—'}</div>
        <div class="v2-pick-chips">
          ${wc ? `<button type="button" class="v2-pick-chip" data-jump-filter='${esc(wcFilter)}'>${esc(wcName)}</button>` : ''}
        </div>
        <div class="v2-pick-foot">${wc ? esc(t('pickWorstCardFoot')(wc.approved, wc.total)) : '—'}</div>
      </div>

      <div class="v2-pick-card">
        <div class="v2-pick-kicker"><span>02 · ${esc(t('pickKickerRapid'))}</span><span>${rr.b_n ? `${rr.b_pass}/${rr.b_n}` : ''}</span></div>
        <div class="v2-pick-num is-bad">${fmtPct(rr.b_rate)}</div>
        <div class="v2-mini-compare">
          <div class="v2-cmp-row">
            <span class="v2-cmp-lbl">${esc(t('pickCmpRapid'))}</span>
            <div class="v2-cmp-track"><div class="v2-cmp-fill bad" style="width:${Math.round((rr.b_rate || 0) * 100)}%"></div></div>
            <span>${fmtPct(rr.b_rate)}</span>
          </div>
          <div class="v2-cmp-row">
            <span class="v2-cmp-lbl">${esc(t('pickCmpWait'))}</span>
            <div class="v2-cmp-track"><div class="v2-cmp-fill good" style="width:${Math.round((rr.a_rate || 0) * 100)}%"></div></div>
            <span>${fmtPct(rr.a_rate)}</span>
          </div>
        </div>
        <div class="v2-pick-foot">${rr.b_n ? esc(t('pickRapidFoot')(rr.b_pass, rr.b_n, fmtPct(rr.a_rate))) : '—'}</div>
      </div>

      <div class="v2-pick-card">
        <div class="v2-pick-kicker"><span>03 · ${esc(t('pickKickerLowTime'))}</span><span>${wt ? `${wt.approved}/${wt.total}` : ''}</span></div>
        <div class="v2-pick-num is-bad">${wt ? esc(slotLabels[wt.slot] || wt.slot) : '—'}</div>
        ${renderMiniSparkline(pf.slots, bt?.slot, wt?.slot)}
        <div class="v2-pick-foot">${wt && bt ? esc(t('pickLowTimeFoot')(wt.approved, wt.total, slotLabels[bt.slot] || bt.slot, fmtPct(bt.rate))) : '—'}</div>
      </div>

      <div class="v2-pick-card">
        <div class="v2-pick-kicker"><span>04 · ${esc(t('pickKickerMismatch'))}</span><span>${mm.b_n ? `${mm.b_pass}/${mm.b_n}` : ''}</span></div>
        <div class="v2-pick-num is-warn">${fmtPct(mm.b_rate)}</div>
        <div class="v2-pick-chips">
          <button type="button" class="v2-pick-chip" data-jump-filter='${esc(JSON.stringify({ geo: 'mismatch' }))}'>${esc(t('pickTagMismatch'))} <span class="chip-pct">${fmtPct(mm.b_rate)}</span></button>
          <button type="button" class="v2-pick-chip" data-jump-filter='${esc(JSON.stringify({ outcome: 'rejected' }))}'>${esc(t('pickTagProxy'))} <span class="chip-pct">${fmtPct(px.b_rate)}</span></button>
        </div>
        <div class="v2-pick-foot">${mm.b_n && px.b_n ? esc(t('pickMismatchFoot')(mm.b_pass, mm.b_n, fmtPct(px.b_rate), px.b_pass, px.b_n)) : '—'}</div>
      </div>
    `;
  }

  // Default: Best-Working Setup
  const rec = qp.recommended || {};
  const bc = rec.best_combo;
  const sc = rec.secondary_combo;
  const banks = rec.top_banks || [];
  const bt = rec.best_time;
  const wt = rec.worst_time;
  const cd = rec.cooldown || {};

  const comboFilter = JSON.stringify(bc?.id === 'geo_credit' ? { geo: 'full_match' } : { cleanOnly: true });
  const topBankMain = banks[0];

  return `
    <div class="v2-pick-card">
      <div class="v2-pick-kicker"><span>01 · ${esc(t('pickKickerCombo'))}</span><span>${bc ? `${bc.approved}/${bc.total}` : ''}</span></div>
      <div class="v2-pick-num is-good">${bc ? fmtPct(bc.rate) : '—'}</div>
      <div class="v2-pick-chips">
        ${(bc?.tags || [])
          .map((tag) => `<button type="button" class="v2-pick-chip" data-jump-filter='${esc(comboFilter)}'>${esc(tagLabelMap[tag] || tag)}</button>`)
          .join('')}
      </div>
      <div class="v2-pick-foot">${bc ? esc(t('pickComboFoot')(bc.approved, bc.total, fmtPct(sc?.rate), sc?.approved || 0, sc?.total || 0)) : '—'}</div>
    </div>

    <div class="v2-pick-card">
      <div class="v2-pick-kicker"><span>02 · ${esc(t('pickKickerBanks'))}</span><span>${topBankMain ? `n=${topBankMain.clean_n}` : ''}</span></div>
      <div class="v2-pick-num">${topBankMain ? fmtPct(topBankMain.clean_rate) : '—'}</div>
      <div class="v2-pick-chips">
        ${banks
          .slice(0, 2)
          .map(
            (b) => `<button type="button" class="v2-pick-chip" data-jump-filter='${esc(JSON.stringify({ issuer: b.issuer }))}'>
              ${esc(taxLabel('card_issuer', b.issuer))} <span class="chip-pct">${fmtPct(b.clean_rate)} (${b.clean_pass}/${b.clean_n})</span>
            </button>`
          )
          .join('')}
      </div>
      <div class="v2-pick-foot">${esc(t('pickBanksFoot'))}</div>
    </div>

    <div class="v2-pick-card">
      <div class="v2-pick-kicker"><span>03 · ${esc(t('pickKickerTime'))}</span><span>${bt ? fmtPct(bt.rate) : ''}</span></div>
      <div class="v2-pick-num">${bt ? esc(slotLabels[bt.slot] || bt.slot) : '—'}</div>
      ${renderMiniSparkline(rec.slots, bt?.slot, wt?.slot)}
      <div class="v2-pick-foot">${bt && wt ? esc(t('pickTimeFoot')(bt.approved, bt.total, slotLabels[wt.slot] || wt.slot, fmtPct(wt.rate))) : '—'}</div>
    </div>

    <div class="v2-pick-card">
      <div class="v2-pick-kicker"><span>04 · ${esc(t('pickKickerPace'))}</span><span>${cd.a_n ? `${cd.a_pass}/${cd.a_n}` : ''}</span></div>
      <div class="v2-pick-num is-good">${esc(t('pickWaitVal'))}</div>
      <div class="v2-mini-compare">
        <div class="v2-cmp-row">
          <span class="v2-cmp-lbl">${esc(t('pickCmpWait'))}</span>
          <div class="v2-cmp-track"><div class="v2-cmp-fill good" style="width:${Math.round((cd.a_rate || 0) * 100)}%"></div></div>
          <span>${fmtPct(cd.a_rate)}</span>
        </div>
        <div class="v2-cmp-row">
          <span class="v2-cmp-lbl">${esc(t('pickCmpRapid'))}</span>
          <div class="v2-cmp-track"><div class="v2-cmp-fill bad" style="width:${Math.round((cd.b_rate || 0) * 100)}%"></div></div>
          <span>${fmtPct(cd.b_rate)}</span>
        </div>
      </div>
      <div class="v2-pick-foot">${rec.multi_try_share !== null ? esc(t('pickPaceFoot')(fmtPct(rec.multi_try_share))) : '—'}</div>
    </div>
  `;
}

function renderQuickPicksPanel(qp, communityN) {
  if (!qp || !qp.recommended?.best_combo) return '';
  return `<section class="panel v2-section v2-picks-panel">
    <div class="v2-picks-head">
      <div>
        <h2 class="panel-title">${esc(t('picksTitle'))}</h2>
        <p class="panel-sub">${esc(t('picksSub')(communityN))}</p>
      </div>
      <div id="picksSeg" class="v2-seg" role="group" aria-label="Recommendation mode">
        <div id="picksSegIndicator" class="v2-seg-indicator"></div>
        <button type="button" class="v2-seg-btn" data-picks-mode="best" aria-pressed="${state.picksMode === 'best' ? 'true' : 'false'}">${esc(t('picksTabBest'))}</button>
        <button type="button" class="v2-seg-btn" data-picks-mode="pitfalls" aria-pressed="${state.picksMode === 'pitfalls' ? 'true' : 'false'}">${esc(t('picksTabPitfalls'))}</button>
      </div>
    </div>
    <div id="picksGrid" class="v2-picks-grid">${renderQuickPicksCards(qp, state.picksMode)}</div>
  </section>`;
}

function bindPickJumpChips(scope) {
  scope.querySelectorAll('[data-jump-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      try {
        const patch = JSON.parse(btn.getAttribute('data-jump-filter') || '{}');
        jumpToCasesWithFilter(patch);
      } catch {}
    });
  });
}

function renderOverview() {
  const ins = state.insights;
  const communityCases = state.cases.filter((c) => isCommunity(c) && (isPassed(c) || c.outcome === 'rejected'));

  // 0. First-screen Plan A Quick Picks Bento
  const quickPicksHtml = renderQuickPicksPanel(ins?.quick_picks, ins?.counts?.community_cases || communityCases.length);

  // 1. Recent live cases (top 5)
  const latestCases = [...state.cases]
    .sort((a, b) => (Date.parse(b.posted_at) || 0) - (Date.parse(a.posted_at) || 0))
    .slice(0, 5);

  const recentFeedHtml =
    latestCases.length > 0
      ? `<section class="panel v2-section">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">${esc(t('recentTitle'))}</h2>
              <p class="panel-sub">${esc(t('recentSub'))}</p>
            </div>
            <button id="goAllCasesBtn" type="button" class="v2-link-action t-press">${esc(t('viewAllCases')(state.cases.length))}</button>
          </div>
          <div class="v2-feed-list">
            ${latestCases
              .map((c) => {
                const tone = isPassed(c) ? 'good' : c.outcome === 'rejected' ? 'bad' : 'warn';
                const extraTags = [
                  c.home_region && c.home_region !== 'unknown' ? c.home_region : null,
                  c.card_issuer && c.card_issuer !== 'unknown' ? taxLabel('card_issuer', c.card_issuer) : null,
                  c.cooldown_mentioned && c.cooldown_mentioned !== 'unknown' ? taxLabel('cooldown_mentioned', c.cooldown_mentioned) : null,
                  c.proxy_used === false ? t('netDirect') : c.proxy_used === true ? t('netProxy') : null,
                ]
                  .filter(Boolean)
                  .slice(0, 3)
                  .map((tag) => `<span class="v2-badge">${esc(tag)}</span>`)
                  .join('');
                return `<div class="v2-feed-item" data-overview-case="${esc(c.id)}">
                  <div class="v2-feed-top">
                    <div class="v2-feed-tags">
                      <span class="v2-badge ${tone}">${esc(taxLabel('outcome', c.outcome))}</span>
                      ${extraTags}
                    </div>
                    <span class="v2-feed-meta">${esc(c.source_platform)} · ${esc(String(c.posted_at || '').slice(0, 10))}</span>
                  </div>
                  <div class="v2-feed-summary">${esc(c.raw_summary || c.key_tips)}</div>
                </div>`;
              })
              .join('')}
          </div>
        </section>`
      : '';

  // 2. Live pattern verification + BJT time strip + collapsed static myths
  const rulesHtml = renderRulesPanel(ins?.module4_rules);

  // 3. Direct 3-column breakdown (Issuers / Card Types & Products / Approved Regions)
  const issuerRows = aggregateDimension(communityCases, (c) => c.card_issuer, (k) => taxLabel('card_issuer', k), { minN: 3, limit: 5 });
  const cardTypeRows = aggregateDimension(communityCases, (c) => c.card_type, (k) => taxLabel('card_type', k), { minN: 3, limit: 2 });
  const cardProductRows = (ins?.module4_rules?.card_products || [])
    .slice(0, 3)
    .map((p) => ({ key: p.product, label: taxLabel('card_product', p.product), total: p.total, approved: p.approved }));
  const mergedCardRows = [...cardTypeRows, ...cardProductRows].slice(0, 5);

  const breakdownHtml =
    communityCases.length > 0
      ? `<section class="v2-three-col">
          ${renderBreakdownCard(t('dimIssuerTitle'), issuerRows)}
          ${renderBreakdownCard(t('dimCardTitle'), mergedCardRows)}
          ${renderApprovedRegionCard(communityCases)}
        </section>`
      : '';

  // 4. Weekly trend + official events
  const trendHtml = `<section class="panel v2-section">
      <div class="panel-header">
        <div>
          <h2 class="panel-title">${esc(t('trendTitle'))}</h2>
          <p class="panel-sub">${esc(t('trendSub'))}</p>
        </div>
      </div>
      ${renderTrendSvg(ins?.module1_radar?.trend || [], ins?.module1_radar?.event_studies || [])}
    </section>`;

  // 5. Compact Pre-auth & Rejection stage breakdown
  const clean = ins?.module3_clean_diff || { preauth_breakdown: [], failure_stage_breakdown: [] };
  const realPreauth = (clean.preauth_breakdown || []).filter((r) => r.value && r.value !== 'unknown');
  const realFailure = (clean.failure_stage_breakdown || []).filter((r) => r.value && r.value !== 'unknown');

  const renderShareList = (rows, field, tone) =>
    `<div class="v2-bar-list">${rows
      .slice(0, 4)
      .map(
        (r) => `<div class="v2-bar-row">
          <div class="v2-bar-top">
            <span class="v2-bar-name">${esc(taxLabel(field, r.value))}</span>
            <span class="v2-bar-sub">${r.count} (${fmtPct(r.share)})</span>
          </div>
          <div class="v2-bar-track"><div class="v2-bar-fill ${tone}" style="width:${Math.round(r.share * 100)}%"></div></div>
        </div>`
      )
      .join('')}</div>`;

  const funnelHtml =
    realPreauth.length || realFailure.length
      ? `<section class="panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">${esc(t('funnelTitle'))}</h2>
              <p class="panel-sub">${esc(t('funnelSub'))}</p>
            </div>
          </div>
          <div class="v2-two-col" style="margin-top:0">
            <div>
              <div class="v2-bar-sub" style="margin-bottom:8px;font-weight:600">${esc(t('preauthHeading'))}</div>
              ${renderShareList(realPreauth, 'preauth_status', 'warn')}
            </div>
            <div>
              <div class="v2-bar-sub" style="margin-bottom:8px;font-weight:600">${esc(t('failureHeading'))}</div>
              ${renderShareList(realFailure, 'failure_stage', 'bad')}
            </div>
          </div>
        </section>`
      : '';

  els.viewContainer.innerHTML = `
    ${quickPicksHtml}
    ${recentFeedHtml}
    ${rulesHtml}
    ${breakdownHtml}
    ${trendHtml}
    ${funnelHtml}
  `;

  requestAnimationFrame(updatePicksSegIndicator);
  bindPickJumpChips(els.viewContainer);

  els.viewContainer.querySelectorAll('[data-picks-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-picks-mode');
      if (!next || next === state.picksMode) return;
      state.picksMode = next;
      els.viewContainer.querySelectorAll('[data-picks-mode]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-picks-mode') === next));
      });
      updatePicksSegIndicator();
      const grid = document.getElementById('picksGrid');
      if (grid && state.insights?.quick_picks) {
        grid.classList.remove('is-swapping');
        void grid.offsetWidth;
        grid.innerHTML = renderQuickPicksCards(state.insights.quick_picks, next);
        grid.classList.add('is-swapping');
        bindPickJumpChips(grid);
      }
    });
  });

  document.getElementById('goAllCasesBtn')?.addEventListener('click', () => switchTab('cases'));

  document.getElementById('mythAccTrigger')?.addEventListener('click', () => {
    state.mythsOpen = !state.mythsOpen;
    const acc = document.getElementById('mythAccordion');
    const trig = document.getElementById('mythAccTrigger');
    if (acc) acc.setAttribute('data-open', state.mythsOpen ? 'true' : 'false');
    if (trig) trig.setAttribute('aria-expanded', state.mythsOpen ? 'true' : 'false');
  });

  els.viewContainer.querySelectorAll('[data-overview-case]').forEach((row) => {
    row.addEventListener('click', () => {
      const target = state.cases.find((x) => x.id === row.getAttribute('data-overview-case'));
      if (target) openDrawer(target);
    });
  });

  els.viewContainer.querySelectorAll('[data-event-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-event-id');
      state.selectedEventId = state.selectedEventId === id ? null : id;
      renderOverview();
    });
  });
}

function renderReports() {
  const months = state.insights?.module1_radar?.monthly_trend || [];
  const events = state.insights?.module1_radar?.event_studies || [];
  const eventsById = new Map(events.map((e) => [e.id, e]));

  const monthlyHtml = `
    <section class="panel v2-section">
      <div class="panel-header">
        <div>
          <h2 class="panel-title">${esc(t('monthlyTitle'))}</h2>
          <p class="panel-sub">${esc(t('monthlySub'))}</p>
        </div>
      </div>
      <div class="v2-month-grid">
        ${months
          .map((m) => {
            const hPct = Math.max(8, Math.round((m.rate || 0) * 100));
            const hasEv = Array.isArray(m.event_ids) && m.event_ids.length > 0;
            return `<div class="v2-month-col ${hasEv ? 'has-event' : ''}" title="${esc(m.month)}: ${m.approved}/${m.total} (${fmtPct(m.rate)})">
              <span class="v2-month-rate">${fmtPct(m.rate)}</span>
              <div class="v2-month-track"><div class="v2-month-bar ${esc(m.wave)}" style="height:${hPct}%"></div></div>
              <span class="v2-month-label">${esc(m.month.slice(5))}${hasEv ? '<span class="v2-month-dot" aria-hidden="true"></span>' : ''}</span>
              <span class="v2-bar-sub">n=${m.total}</span>
            </div>`;
          })
          .join('')}
      </div>
      ${renderEventChipsAndDetail(events, state.selectedReportEventId, 'data-report-event-id')}
    </section>
  `;

  const feedHtml =
    state.reports.length > 0
      ? state.reports
          .map((r) => {
            const linked = (r.linked_event_ids || [])
              .map((id) => eventsById.get(id))
              .filter(Boolean)
              .map((ev) => `<span class="v2-badge">${esc(ev.date)} · ${esc(taxLabel('event_type', ev.type))}</span>`)
              .join('');

            return `<article class="v2-report-card">
              <div class="v2-case-tags">
                <span class="v2-badge">${esc(r.period_type?.toUpperCase() || 'REPORT')}</span>
                ${r.month_wave ? waveBadge(r.month_wave) : ''}
                <span class="v2-bar-sub">${esc(r.period_label)} · ${esc(r.published_at?.slice(0, 10))}</span>
                ${linked}
              </div>
              <h3>${esc(state.lang === 'zh' ? r.title_zh || r.period_label : r.title_en || r.period_label)}</h3>
              <p>${esc(state.lang === 'zh' ? r.summary_zh : r.summary_en)}</p>
              ${r.outlook_zh || r.outlook_en ? `<div class="v2-bar-sub">→ ${esc(state.lang === 'zh' ? r.outlook_zh : r.outlook_en)}</div>` : ''}
            </article>`;
          })
          .join('')
      : `<div class="v2-empty">${esc(t('noReports'))}</div>`;

  els.viewContainer.innerHTML = `
    ${monthlyHtml}
    <section class="panel">
      <div class="panel-header">
        <h2 class="panel-title">${esc(t('reportsTitle'))}</h2>
      </div>
      ${feedHtml}
    </section>
  `;

  els.viewContainer.querySelectorAll('[data-report-event-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-report-event-id');
      state.selectedReportEventId = state.selectedReportEventId === id ? null : id;
      renderReports();
    });
  });
}

function getFilteredCases() {
  const f = state.filters;
  const q = f.search.trim().toLowerCase();
  const now = Date.now();
  return state.cases
    .filter((c) => {
      if (f.outcome !== 'all' && (f.outcome === 'approved' ? !isPassed(c) : c.outcome !== f.outcome)) return false;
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
          c.home_region, c.source_platform, c.card_issuer, c.card_product, c.card_brand, c.card_region,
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
                const badgeTone = isPassed(c) ? 'good' : c.outcome === 'rejected' ? 'bad' : 'warn';
                return `<article class="v2-case-row" data-case-id="${esc(c.id)}">
                  <div class="v2-case-top">
                    <div class="v2-case-tags">
                      <span class="v2-badge ${badgeTone}">${esc(taxLabel('outcome', c.outcome))}</span>
                      ${c.home_region && c.home_region !== 'unknown' ? `<span class="v2-badge">${esc(c.home_region)}</span>` : ''}
                      ${c.card_issuer && c.card_issuer !== 'unknown' ? `<span class="v2-badge">${esc(taxLabel('card_issuer', c.card_issuer))}</span>` : ''}
                      ${c.attempt_bucket && c.attempt_bucket !== 'unknown' ? `<span class="v2-badge">${esc(taxLabel('attempt_bucket', c.attempt_bucket))}</span>` : ''}
                      ${c.cooldown_mentioned && c.cooldown_mentioned !== 'unknown' ? `<span class="v2-badge">${esc(taxLabel('cooldown_mentioned', c.cooldown_mentioned))}</span>` : ''}
                    </div>
                    <span class="v2-bar-sub">${esc(c.source_platform)} · ${esc(String(c.posted_at || '').slice(0, 10))}</span>
                  </div>
                  <div class="v2-case-summary">${esc(c.raw_summary || c.key_tips)}</div>
                  <div class="v2-case-meta">
                    <span>${esc(taxLabel('card_type', c.card_type))} · ${esc(c.proxy_used === false ? t('netDirect') : c.proxy_used === true ? t('netProxy') : taxLabel('ip_type', c.ip_type))}</span>
                    <a href="${esc(c.source_url)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">${esc(t('openSource'))} ↗</a>
                  </div>
                </article>`;
              })
              .join('')
      }
    </section>
  `;

  const searchInput = document.getElementById('v2Search');
  searchInput?.addEventListener('input', (e) => {
    const pos = e.target.selectionStart;
    state.filters.search = e.target.value;
    renderCases();
    const nextInput = document.getElementById('v2Search');
    if (nextInput) {
      nextInput.focus();
      try { nextInput.setSelectionRange(pos, pos); } catch {}
    }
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
  const items = Array.isArray(state.resources.items)
    ? state.resources.items
    : [...(state.resources.tools || []), ...(state.resources.guides || [])];
  if (items.length === 0) {
    els.resourcesSection.hidden = true;
    return;
  }
  els.resourcesSection.hidden = false;
  els.resourcesSection.innerHTML = `
    <div class="v2-res-strip">
      ${items
        .slice(0, 3)
        .map((item) => {
          const name = state.lang === 'zh' ? item.name_zh : item.name_en;
          const tag = state.lang === 'zh' ? item.tag_zh : item.tag_en;
          return `<a class="v2-res-link" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" title="${esc(name)}">
            <span class="v2-res-link-body">
              <span class="v2-res-link-tag">${esc(tag)}</span>
              <span class="v2-res-link-title">${esc(name)}</span>
            </span>
            <span class="v2-res-arrow" aria-hidden="true">↗</span>
          </a>`;
        })
        .join('')}
    </div>
  `;
}

function openDrawer(c) {
  state.selectedCase = c;
  const tone = isPassed(c) ? 'good' : c.outcome === 'rejected' ? 'bad' : 'warn';
  els.drawerBadge.innerHTML = `<span class="v2-badge ${tone}">${esc(taxLabel('outcome', c.outcome))}</span>`;
  els.drawerTitle.textContent = `${c.home_region && c.home_region !== 'unknown' ? c.home_region : 'OCI'} · ${c.source_platform}`;
  els.drawerLink.href = c.source_url || '#';

  const f = t('drawerFields');
  const postedFmt = String(c.posted_at || '—').replace('T', ' ').replace(/(\.\d+)?Z$/, ' UTC').slice(0, 20);
  const rows = [
    [f.posted, postedFmt],
    [t('dims').attempt_bucket, taxLabel('attempt_bucket', c.attempt_bucket)],
    [t('dims').cooldown_mentioned, taxLabel('cooldown_mentioned', c.cooldown_mentioned)],
    [t('dims').card_issuer, taxLabel('card_issuer', c.card_issuer)],
    [t('dims').card_product, taxLabel('card_product', c.card_product)],
    [t('dims').card_type, `${taxLabel('card_type', c.card_type)} / ${c.card_brand || '—'} (${c.card_region || '—'})`],
    [t('dims').geo_match, taxLabel('geo_match', c.geo_match)],
    [t('dims').ip_type, `${taxLabel('ip_type', c.ip_type)} · ${c.proxy_used === false ? t('netDirect') : c.proxy_used === true ? t('netProxy') : '—'}`],
    [t('dims').email_type, taxLabel('email_type', c.email_type)],
    [f.preauth, `${taxLabel('preauth_status', c.preauth_status)}${c.preauth_note && c.preauth_note !== '未提' ? ` · ${c.preauth_note}` : ''}`],
    [f.failure, `${taxLabel('failure_stage', c.failure_stage)}${c.error_code && c.error_code !== '未提' && c.error_code !== '无' ? ` · ${c.error_code}` : ''}`],
    [f.fillNotes, c.info_fill_notes !== '未提' ? c.info_fill_notes : ''],
    [f.summary, c.raw_summary],
    [f.tips, c.key_tips !== '未提' ? c.key_tips : ''],
  ].filter(([, v]) => v && v !== '—' && v !== '未说明' && v !== 'Unknown');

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
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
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

  window.addEventListener('resize', () => {
    updateTabIndicator();
    updatePicksSegIndicator();
  });

  initSlapButton();

  const [cases, insights, reports, taxonomy, resources] = await Promise.all([
    fetchJson('./data/cases.json', []),
    fetchJson('./data/insights.json', null),
    fetchJson('./data/reports.json', []),
    fetchJson('./data/taxonomy.json', {}),
    fetchJson('./data/resources.json', { items: [] }),
  ]);

  state.cases = Array.isArray(cases) ? cases : [];
  state.insights = insights;
  state.reports = Array.isArray(reports) ? reports : [];
  state.taxonomy = taxonomy || {};
  state.resources = resources || { items: [] };

  renderAll();
  window.__oftInitialRendered = true;
  window.dispatchEvent(new CustomEvent('oft:rendered'));
  try {
    await document.fonts.ready;
    updateTabIndicator();
    updatePicksSegIndicator();
  } catch {}
}

function flushSlapSync(useBeacon = false) {
  if (slapState.pendingDelta <= 0 || !slapState.kvBound) return;
  const delta = Math.min(50, slapState.pendingDelta);
  slapState.pendingDelta = 0;
  const payload = JSON.stringify({ delta });
  if (useBeacon && navigator.sendBeacon) {
    try {
      navigator.sendBeacon('/api/likes', new Blob([payload], { type: 'application/json' }));
    } catch {}
    return;
  }
  fetch('/api/likes', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: payload,
  })
    .then((r) => (r.ok ? r.json() : null))
    .then((res) => {
      if (res && typeof res.count === 'number' && res.count > slapState.count) {
        slapState.count = res.count;
        if (els.slapCount) els.slapCount.textContent = String(slapState.count);
        try { localStorage.setItem('oft_likes_count', String(slapState.count)); } catch {}
      }
    })
    .catch(() => {});
}

function spawnSlapParticle(isFever) {
  if (!els.slapParticles) return;
  const pool = isFever ? t('slapFeverParticles') : t('slapParticles');
  const word = pool[Math.floor(Math.random() * pool.length)];
  const node = document.createElement('span');
  node.className = `slap-particle${isFever ? ' is-fever' : ''}`;
  node.textContent = word;
  const dx = Math.round((Math.random() - 0.5) * 44);
  const rot = Math.round((Math.random() - 0.5) * 18);
  node.style.setProperty('--dx', `${dx}px`);
  node.style.setProperty('--rot', `${rot}deg`);
  els.slapParticles.appendChild(node);
  setTimeout(() => node.remove(), 780);
}

function initSlapButton() {
  if (!els.slapBtn || !els.slapCount) return;

  try {
    const localCount = Number(localStorage.getItem('oft_likes_count'));
    if (Number.isFinite(localCount) && localCount > 0) slapState.count = localCount;
    const synced = Number(sessionStorage.getItem('oft_slap_synced'));
    if (Number.isFinite(synced) && synced > 0) slapState.sessionSynced = synced;
  } catch {}

  els.slapCount.textContent = String(slapState.count);

  // Hydrate live KV count if running on Cloudflare Workers
  fetchJson('/api/likes', null).then((res) => {
    if (!res || !res.ok) return;
    slapState.kvBound = Boolean(res.kv_bound);
    if (typeof res.count === 'number' && res.count >= slapState.count) {
      slapState.count = res.count;
      els.slapCount.textContent = String(slapState.count);
      try { localStorage.setItem('oft_likes_count', String(slapState.count)); } catch {}
    }
  });

  els.slapBtn.addEventListener('click', () => {
    slapState.combo += 1;
    slapState.comboActive = true;
    const isFever = slapState.combo >= 6;

    // Retrigger elastic turtle-butt squish & hand slap cleanly on every tap
    els.slapBtn.classList.remove('is-slapped');
    void els.slapBtn.offsetWidth;
    els.slapBtn.classList.add('is-slapped');
    if (isFever) els.slapBtn.classList.add('is-fever');

    // Sync up to 50 taps per session to KV while keeping unlimited playful animation
    if (slapState.sessionSynced < 50) {
      slapState.count += 1;
      slapState.sessionSynced += 1;
      slapState.pendingDelta += 1;
      els.slapCount.textContent = String(slapState.count);
      els.slapCount.classList.remove('is-pop');
      void els.slapCount.offsetWidth;
      els.slapCount.classList.add('is-pop');
      try {
        localStorage.setItem('oft_likes_count', String(slapState.count));
        sessionStorage.setItem('oft_slap_synced', String(slapState.sessionSynced));
      } catch {}
    }

    if (els.slapLabel) {
      els.slapLabel.textContent = slapState.combo >= 2 ? `×${slapState.combo}` : t('slapLabel');
    }

    spawnSlapParticle(isFever);

    clearTimeout(slapState.comboTimer);
    slapState.comboTimer = setTimeout(() => {
      slapState.combo = 0;
      slapState.comboActive = false;
      els.slapBtn.classList.remove('is-slapped', 'is-fever');
      if (els.slapLabel) els.slapLabel.textContent = t('slapLabel');
    }, 1500);

    clearTimeout(slapState.syncTimer);
    slapState.syncTimer = setTimeout(() => flushSlapSync(false), 1400);
  });

  window.addEventListener('pagehide', () => flushSlapSync(true));
}

init();
