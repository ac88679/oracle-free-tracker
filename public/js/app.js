// Oracle Free Tracker V2.3 Dashboard (Vanilla ES Module, zero runtime deps)
// Studio Monochrome aesthetic aligned with transitions.dev

const STATIC_NO_DIFF_CLAIMS = {
  zh: [
    {
      label: '按分钟 / 整点提交',
      desc: '不同分钟段差别不大，且发帖时间本身晚于实际提交时间。',
    },
    {
      label: '月初 / 月中 / 月末放水',
      desc: '上中下旬通过率基本持平（50%–54%），没看出明显放水日。',
    },
    {
      label: '手机流量比宽带更稳',
      desc: '手机流量 74% vs 家宽直连 77%，关键是不挂代理。',
    },
    {
      label: 'Visa / Mastercard / Amex 差距大',
      desc: '三大卡组织实测接近（56%–63%），具体卡行比卡组织更重要。',
    },
    {
      label: '必须开无痕模式',
      desc: '普通窗口同样能过，更重要的是关掉广告拦截插件。',
    },
    {
      label: '大陆卡地址写中文 / 英文 / 拼音',
      desc: '格式间无明显差别；严查字符级账单校验主要是美卡和港卡。',
    },
  ],
  en: [
    {
      label: 'Submitting on specific minutes / top of hour',
      desc: 'Pass rates stay flat across 10-minute bins, and posts lag actual submit times.',
    },
    {
      label: 'Month-start / month-end surges',
      desc: 'Early, mid, and late month pass rates sit close together (50%–54%).',
    },
    {
      label: 'Mobile data beats home broadband',
      desc: 'Mobile 74% vs. direct broadband 77% — staying off proxies is what matters.',
    },
    {
      label: 'Visa vs. Mastercard vs. Amex',
      desc: 'Major networks perform similarly (56%–63%); the issuing bank matters more.',
    },
    {
      label: 'Incognito mode is mandatory',
      desc: 'Normal windows pass too; disabling ad-blockers matters more.',
    },
    {
      label: 'CN card address format (CN / EN / Pinyin)',
      desc: 'No clear gap; strict character-level AVS checks mainly affect US and HK cards.',
    },
  ],
};

const I18N = {
  zh: {
    docTitle: 'NoABC · 今天龟壳好撬吗？',
    brandTag: 'OCI 永久免费',
    heroTitle: '今天龟壳好撬吗？',
    heroDesc: '攒了 NodeSeek、Linux.do、V2EX 等社区实测，看最近好不好过、怎么配更稳。',
    themeDark: '深色',
    themeLight: '浅色',
    langSwitch: 'EN',
    tabOverview: '总览',
    tabBoot: '各区开机',
    tabReports: '周/月复盘',
    tabCases: '全部案例',

    kpiPassTitle: '综合过审率',
    kpiPassTip: '单看主帖偏高（过了更爱发新帖），把评论区跟风算进来更接近真实难度',
    kpiPassSplit: (postPct, cmtPct) => `主帖 ${postPct} · 跟风 ${cmtPct}`,
    kpiRadarTitle: '近期风控',
    kpiRadarFoot: (r14Pct, basePct) => (r14Pct ? `近14天主帖 ${r14Pct} · 历史均值 ${basePct}` : `历史均值 ${basePct}`),
    kpiRegionTitle: '热门过审地区',
    radarShortSurge: '偏松',
    radarShortNormal: '常态',
    radarShortTight: '偏紧',
    topRegionSub: (n) => `${n} 条过审`,
    topRegionWithBoot: (n, bootTxt) => `${n} 条过审 · 免费号${bootTxt}`,
    noApprovedYet: '等待更多通过记录',
    statusUpdated: (d) => `更新至 ${d}`,
    statusEmpty: '暂无记录',

    picksTitle: '实测怎么配更稳',
    picksTabBest: '高胜率配置',
    picksTabPitfalls: '避坑提醒',
    pickKickerCombo: '首选组合',
    pickKickerBanks: '热门银行',
    pickKickerTime: '建议时段 (北京时间)',
    pickKickerPace: '失败后节奏',
    pickKickerWorstCard: '高频踩坑卡',
    pickKickerRapid: '连续重试',
    pickKickerLowTime: '低谷时段 (北京时间)',
    pickKickerMismatch: '网络与三地',
    pickTagDirect: '本地直连',
    pickTagCredit: '实体信用卡',
    pickTagDebit: '实体借记卡',
    pickTagFullMatch: '三地一致',
    pickWaitVal: '隔 1 天+',
    pickComboFoot: (secPct) => (secPct ? `三地一致 + 信用卡也达 ${secPct}` : '直连 + 实体信用卡实测最稳'),
    pickBanksKickerRight: '干净样本',
    pickBanksFoot: '直连或三地一致条件下',
    pickTimeFoot: (lowSlot, lowPct) => `避开 ${lowSlot} (${lowPct})`,
    pickLowTimeFoot: (bestSlot, bestPct) => `晚间 ${bestSlot} 达 ${bestPct}`,
    pickPaceFoot: (share) => `${share} 过审号经过多次重试`,
    pickCmpWait: '隔1天+',
    pickCmpRapid: '连刷',
    pickWorstCardFoot: '大陆地址易卡账单校验',
    pickRapidFoot: (waitPct) => `冷却 1 天以上升至 ${waitPct}`,
    pickMismatchFoot: (directPct) => `不挂代理直连达 ${directPct}`,
    pickTagMismatch: '三地不一致',
    pickTagProxy: '使用代理',
    shiftNotices: {
      credit_over_debit: '近 60 天动态：直连借记卡通过率追近信用卡，选卡可参考下方「热门实测卡」',
      cooldown: '近 60 天动态：冷却间隔带来的差距有波动，可结合最新实测参考',
      no_proxy: '近 60 天动态：直连与代理差距有波动，可结合最新实测参考',
      geo_match: '近 60 天动态：三地一致性差距有波动，可结合最新实测参考',
      first_vs_retry: '近 60 天动态：首试与重试差距有波动，可结合最新实测参考',
    },

    slapLabel: '拍龟壳',
    slapAria: '觉得有用就拍一下龟壳',
    slapParticles: ['+1', '啪!', '好撬!', '退散ABC!', '稳了!', '拍一下', '手感不错'],
    slapFeverParticles: ['啪啪啪!', '龟壳松了!', '玄学+10%', '屁股红了!', '必下号!'],

    recentTitle: '最新实测动态',
    viewAllCases: (n) => `查看全部 ${n} 条`,

    timeSlots: {
      '02_07': '02:00–07:59',
      '08_13': '08:00–13:59',
      '14_19': '14:00–19:59',
      '20_01': '20:00–01:59',
    },
    mythAccTrigger: '实测没看出差别的 6 个说法（整点抢、月末放水、无痕模式等）',

    dimIssuerTitle: '常见发卡行',
    dimProductTitle: '热门实测卡',
    dimRegionTitle: '过审热门地区',
    netDirect: '直连',
    netProxy: '使用代理',
    trendTitle: '每周过审率走势',
    trendSegCombined: '含评论跟风',
    trendSegPost: '仅看主帖',
    trendShiftMarker: '纳入跟风评论',
    noTrend: '带日期的注册记录还不够，暂无法绘制走势图。',

    bootTitle: '号下来了，好开机器吗？',
    bootTile2Foot: '升级按量预扣 $100 验证后退回，不超免费额度不扣费',
    bootCmpFree: '免费号',
    bootCmpPayg: '升级号',
    bootRegionCount: (n) => `${n} 条反馈`,
    bootTicketShort: (n) => `工单缺货 ${n}`,
    bootColdPrefix: '样本较少区域',
    bootColdChipStat: (ok, tot) => (ok > 0 ? `${ok}/${tot} 开出` : `${tot} 条缺货`),
    bootFeedTitle: '开机实测',
    bootAllRegions: '全部区域',
    bootAllTiers: '全部账号',
    bootAllShapes: '全部机型',
    bootClearRegion: (reg) => `清除筛选：${reg} ×`,
    bootEmpty: '还没有符合当前筛选条件的开机反馈。',
    bootMethodManual: '手动创建',
    bootMethodScript: '脚本 / 自动抢',
    bootFieldTier: '账号类型',
    bootFieldShape: '实例规格',
    bootFieldWait: '等待耗时',
    bootFieldMethod: '开机方式',

    monthlyTitle: '月度走势与官方动态',
    monthlyEventLegend: '含官方动态',
    showAllEvents: (n) => `全部 ${n} 条动态`,
    collapseEvents: '收起',
    waveLooser: '偏松',
    waveNormal: '常态',
    waveTighter: '偏紧',
    waveLowN: '样本少',
    reportTypeWeekly: '周报',
    reportTypeMonthly: '月报',
    reportOutlookLabel: '下期关注',
    reportsTitle: '周报与月报',
    noReports: '暂无复盘记录，每周或每月结合月度走势与官方动态更新。',

    searchPlaceholder: '搜索地区、银行、2233、ABC 报错…',
    allOutcome: '全部结果',
    allRegion: '全部地区',
    allIssuer: '全部银行',
    allGeo: '三地一致',
    allPreauth: '预授权',
    allWindow: '全部时间',
    win7: '近 7 天',
    win30: '近 30 天',
    win90: '近 90 天',
    cleanOnly: '直连 + 实体卡',
    highComp: '信息较完整',
    moreFilters: '更多筛选',
    resetFilters: '重置',
    includeCommentsToggle: (n) => `含评论跟风 (+${n})`,
    enrichedLabel: '信息补全',
    enrichedOpReply: '楼主后续回复',
    enrichedVlm: '原帖截图识别',
    noCasesMatch: '没有符合当前筛选条件的记录。',
    drawerTitle: '案例详情',
    drawerClose: '关闭',
    copyLink: '复制链接',
    copied: '已复制链接',
    openSource: '查看原帖',
    footerData: '数据整理自公开社区实测帖，仅供参考',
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
    heroTitle: 'Will OCI Let You In Today?',
    heroDesc: 'Real community reports from NodeSeek, Linux.do, and V2EX — see current odds and what works.',
    themeDark: 'Dark',
    themeLight: 'Light',
    langSwitch: '中文',
    tabOverview: 'Overview',
    tabBoot: 'Instances',
    tabReports: 'Reviews',
    tabCases: 'All Cases',

    kpiPassTitle: 'Pass Rate',
    kpiPassTip: 'Main posts skew higher (approved users post more); including reply tries reflects realistic odds.',
    kpiPassSplit: (postPct, cmtPct) => `Posts ${postPct} · Replies ${cmtPct}`,
    kpiRadarTitle: 'Risk Signal',
    kpiRadarFoot: (r14Pct, basePct) => (r14Pct ? `14d posts ${r14Pct} · Avg ${basePct}` : `Historical avg ${basePct}`),
    kpiRegionTitle: 'Top Approved Region',
    radarShortSurge: 'Looser',
    radarShortNormal: 'Normal',
    radarShortTight: 'Tighter',
    topRegionSub: (n) => `${n} approved`,
    topRegionWithBoot: (n, bootTxt) => `${n} approved · Free: ${bootTxt}`,
    noApprovedYet: 'Waiting for approved cases',
    statusUpdated: (d) => `Updated ${d}`,
    statusEmpty: 'No reports yet',

    picksTitle: 'What Works Best Right Now',
    picksTabBest: 'Top Setup',
    picksTabPitfalls: 'Watch Out',
    pickKickerCombo: 'Best Combo',
    pickKickerBanks: 'Top Banks',
    pickKickerTime: 'Best Hours (UTC+8)',
    pickKickerPace: 'Retry Pace',
    pickKickerWorstCard: 'High-Fail Card',
    pickKickerRapid: 'Rapid Retry',
    pickKickerLowTime: 'Lowest Hours (UTC+8)',
    pickKickerMismatch: 'Proxy & Geo',
    pickTagDirect: 'Direct IP',
    pickTagCredit: 'Credit Card',
    pickTagDebit: 'Debit Card',
    pickTagFullMatch: 'Geo Match',
    pickWaitVal: 'Wait 1d+',
    pickComboFoot: (secPct) => (secPct ? `Geo match + credit hits ${secPct}` : 'Top verified setup'),
    pickBanksKickerRight: 'Clean IP',
    pickBanksFoot: 'Direct IP or geo-matched cases',
    pickTimeFoot: (lowSlot, lowPct) => `Avoid ${lowSlot} (${lowPct})`,
    pickLowTimeFoot: (bestSlot, bestPct) => `${bestSlot} hits ${bestPct}`,
    pickPaceFoot: (share) => `${share} of approved signups took retries`,
    pickCmpWait: '1d+',
    pickCmpRapid: '<24h',
    pickWorstCardFoot: 'Billing AVS check often fails',
    pickRapidFoot: (waitPct) => `Waiting 1d+ jumps to ${waitPct}`,
    pickMismatchFoot: (directPct) => `Direct IP without proxy hits ${directPct}`,
    pickTagMismatch: 'Geo Mismatch',
    pickTagProxy: 'Proxy / VPN',
    shiftNotices: {
      credit_over_debit: 'Last 60d note: direct debit cards are catching up to credit cards — check Top Cards below.',
      cooldown: 'Last 60d note: retry cooldown gap is shifting — check latest reports.',
      no_proxy: 'Last 60d note: direct vs. proxy gap is shifting — check latest reports.',
      geo_match: 'Last 60d note: geo-match gap is shifting — check latest reports.',
      first_vs_retry: 'Last 60d note: first-try vs. retry gap is shifting — check latest reports.',
    },

    slapLabel: 'Slap',
    slapAria: 'Slap the shell if this helped you',
    slapParticles: ['+1', 'Slap!', 'Boop!', 'No ABC!', 'Nice!', 'Smack!'],
    slapFeverParticles: ['Combo!', 'Shell loose!', 'Luck +10%!', 'Approved!'],

    recentTitle: 'Latest Reports',
    viewAllCases: (n) => `View all ${n}`,

    timeSlots: {
      '02_07': '02:00–07:59',
      '08_13': '08:00–13:59',
      '14_19': '14:00–19:59',
      '20_01': '20:00–01:59',
    },
    mythAccTrigger: '6 common claims that showed no clear difference',

    dimIssuerTitle: 'Top Card Issuers',
    dimProductTitle: 'Top Specific Cards',
    dimRegionTitle: 'Top Approved Regions',
    netDirect: 'Direct IP',
    netProxy: 'Proxy / VPN',
    trendTitle: 'Weekly Pass Rate',
    trendSegCombined: 'With Replies',
    trendSegPost: 'Main Posts',
    trendShiftMarker: 'Replies added',
    noTrend: 'Not enough dated signup reports yet to plot a weekly trend.',

    bootTitle: 'Got In — Can You Launch a Free VM?',
    bootTile2Foot: 'PAYG places a refundable $100 hold; staying within Always Free limits costs $0',
    bootCmpFree: 'Free',
    bootCmpPayg: 'PAYG',
    bootRegionCount: (n) => `${n} reports`,
    bootTicketShort: (n) => `${n} OOC tickets`,
    bootColdPrefix: 'Few reports',
    bootColdChipStat: (ok, tot) => (ok > 0 ? `${ok}/${tot} ok` : `${tot} full`),
    bootFeedTitle: 'VM Reports',
    bootAllRegions: 'All Regions',
    bootAllTiers: 'All Tiers',
    bootAllShapes: 'All Shapes',
    bootClearRegion: (reg) => `Clear: ${reg} ×`,
    bootEmpty: 'No VM launch reports match your filter.',
    bootMethodManual: 'Manual Create',
    bootMethodScript: 'Script / Auto-retry',
    bootFieldTier: 'Account Tier',
    bootFieldShape: 'Shape & Spec',
    bootFieldWait: 'Wait Time',
    bootFieldMethod: 'Launch Method',

    monthlyTitle: 'Monthly Waves & Official Events',
    monthlyEventLegend: 'Official event',
    showAllEvents: (n) => `All ${n} events`,
    collapseEvents: 'Less',
    waveLooser: 'Looser',
    waveNormal: 'Normal',
    waveTighter: 'Tighter',
    waveLowN: 'Low N',
    reportTypeWeekly: 'Weekly',
    reportTypeMonthly: 'Monthly',
    reportOutlookLabel: 'Watch Next',
    reportsTitle: 'Weekly & Monthly Reviews',
    noReports: 'No reviews yet. Monthly and weekly reviews summarize wave shifts and official events.',

    searchPlaceholder: 'Search region, bank, 2233, ABC error…',
    allOutcome: 'All Outcomes',
    allRegion: 'All Regions',
    allIssuer: 'All Banks',
    allGeo: 'Geo Match',
    allPreauth: 'Pre-Auth',
    allWindow: 'All Time',
    win7: 'Last 7d',
    win30: 'Last 30d',
    win90: 'Last 90d',
    cleanOnly: 'Direct + Physical',
    highComp: 'Detailed Only',
    moreFilters: 'More',
    resetFilters: 'Reset',
    includeCommentsToggle: (n) => `Replies (+${n})`,
    enrichedLabel: 'Enriched From',
    enrichedOpReply: 'Author follow-up reply',
    enrichedVlm: 'Post screenshot',
    noCasesMatch: 'No reports match your filters.',
    drawerTitle: 'Report Details',
    drawerClose: 'Close',
    copyLink: 'Copy URL',
    copied: 'Link copied',
    openSource: 'Open Post',
    footerData: 'Compiled from public community reports · for reference only',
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
  provisions: [],
  insights: null,
  reports: [],
  taxonomy: {},
  resources: { items: [] },
  selectedReportEventId: null,
  showAllReportEvents: false,
  picksMode: 'best',
  trendMode: 'combined',
  mythsOpen: false,
  moreFiltersOpen: false,
  selectedCase: null,
  bootFilters: {
    region: 'all',
    tier: 'all',
    shape: 'all',
  },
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
    includeComments: false,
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
  heroTitle: document.getElementById('heroTitle'),
  heroDesc: document.getElementById('heroDesc'),
  tabOverviewLabel: document.getElementById('tabOverviewLabel'),
  tabBootLabel: document.getElementById('tabBootLabel'),
  tabReportsLabel: document.getElementById('tabReportsLabel'),
  tabCasesLabel: document.getElementById('tabCasesLabel'),
  bootTabCount: document.getElementById('bootTabCount'),
  reportsTabCount: document.getElementById('reportsTabCount'),
  casesTabCount: document.getElementById('casesTabCount'),
  statusDot: document.getElementById('statusDot'),
  statusText: document.getElementById('statusText'),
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

function radarLabel(status) {
  if (status === 'surge') return t('radarShortSurge');
  if (status === 'tight') return t('radarShortTight');
  return t('radarShortNormal');
}

function waveBadge(wave) {
  if (wave === 'looser') return `<span class="v2-badge good">${esc(t('waveLooser'))}</span>`;
  if (wave === 'tighter') return `<span class="v2-badge bad">${esc(t('waveTighter'))}</span>`;
  if (wave === 'normal') return `<span class="v2-badge">${esc(t('waveNormal'))}</span>`;
  return `<span class="v2-badge">${esc(t('waveLowN'))}</span>`;
}

function provStatusBadge(status) {
  const lbl = taxLabel('provision_status', status || 'low_n');
  if (status === 'available') return `<span class="v2-badge good">${esc(lbl)}</span>`;
  if (status === 'waitable') return `<span class="v2-badge warn">${esc(lbl)}</span>`;
  if (status === 'scarce') return `<span class="v2-badge bad">${esc(lbl)}</span>`;
  return `<span class="v2-badge">${esc(lbl)}</span>`;
}

function provOutcomeBadge(outcome) {
  const lbl = taxLabel('provision_outcome', outcome);
  if (outcome === 'instant_success') return `<span class="v2-badge good">${esc(lbl)}</span>`;
  if (outcome === 'script_success') return `<span class="v2-badge warn">${esc(lbl)}</span>`;
  return `<span class="v2-badge bad">${esc(lbl)}</span>`;
}

function jumpToBootRegion(regionName) {
  state.bootFilters = { region: regionName || 'all', tier: 'all', shape: 'all' };
  switchTab('boot');
  window.scrollTo({ top: 0, behavior: 'smooth' });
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
  els.heroTitle.textContent = t('heroTitle');
  els.heroDesc.textContent = t('heroDesc');
  els.tabOverviewLabel.textContent = t('tabOverview');
  if (els.tabBootLabel) els.tabBootLabel.textContent = t('tabBoot');
  els.tabReportsLabel.textContent = t('tabReports');
  els.tabCasesLabel.textContent = t('tabCases');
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
  renderResources();
}

const BJT_OFFSET_MS = 8 * 60 * 60 * 1000;

function formatRecordDate(isoStr) {
  const s = String(isoStr || '').trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const ms = Date.parse(s);
  if (!Number.isFinite(ms)) return s.slice(0, 10);
  return new Date(ms + BJT_OFFSET_MS).toISOString().slice(0, 10);
}

function formatRecordDateTime(isoStr) {
  const s = String(isoStr || '').trim();
  if (!s) return '—';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const ms = Date.parse(s);
  if (!Number.isFinite(ms)) return s.replace('T', ' ').slice(0, 19);
  const bjt = new Date(ms + BJT_OFFSET_MS).toISOString().slice(0, 16).replace('T', ' ');
  return state.lang === 'zh' ? `${bjt} (北京时间)` : `${bjt} (UTC+8)`;
}

function getLatestRecordDate() {
  let latest = '';
  for (const item of [...state.cases, ...state.provisions]) {
    const d = formatRecordDate(item?.posted_at);
    if (d && d > latest) latest = d;
  }
  return latest ? latest.slice(5) : '';
}

function renderChromeMeta() {
  const ins = state.insights;
  const counts = ins?.counts || { total_cases: state.cases.length, post_cases: state.cases.length };
  const mainPostCount = counts.post_cases ?? counts.total_cases;

  els.casesTabCount.textContent = String(state.filters.includeComments ? counts.total_cases : mainPostCount);
  if (els.bootTabCount) els.bootTabCount.textContent = String(state.provisions.length);
  els.reportsTabCount.textContent = String(state.reports.length);

  const latestMd = getLatestRecordDate();
  els.statusDot.className = `status-dot ${counts.total_cases > 0 ? 'is-live' : 'is-empty'}`;
  els.statusText.classList.remove('t-shimmer');
  els.statusText.textContent = latestMd ? t('statusUpdated')(latestMd) : t('statusEmpty');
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

function renderBreakdownCard(title, rows) {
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
    </div>
    ${body}
  </div>`;
}

function renderApprovedRegionCard(cases) {
  const provMap = state.insights?.module5_provisions?.region_status_map || {};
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
          .map(([region, cnt]) => {
            const pInfo = provMap[region];
            const pill =
              pInfo && pInfo.free_status && pInfo.free_status !== 'low_n'
                ? `<button type="button" class="v2-region-link-btn" data-jump-boot-region="${esc(region)}">${provStatusBadge(pInfo.free_status)}</button>`
                : '';
            return `<div class="v2-bar-row">
              <div class="v2-bar-top">
                <span class="v2-bar-name" title="${esc(region)}">${esc(region)}</span>
                <span class="v2-bar-sub" style="display:inline-flex;align-items:center;gap:6px">${pill}<span>${cnt}</span></span>
              </div>
              <div class="v2-bar-track"><div class="v2-bar-fill" style="width:${Math.max(8, Math.round((cnt / maxVal) * 100))}%"></div></div>
            </div>`;
          })
          .join('')}</div>`;

  return `<div class="v2-mini-panel">
    <div class="v2-mini-head">
      <h3 class="v2-mini-title">${esc(t('dimRegionTitle'))}</h3>
    </div>
    ${body}
  </div>`;
}

function renderMythsAccordion() {
  const myths = STATIC_NO_DIFF_CLAIMS[state.lang] || STATIC_NO_DIFF_CLAIMS.zh;
  return `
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
}

function renderEventChipsAndDetail(events, selectedId, attrName, expanded = false) {
  if (!events || events.length === 0) return '';
  const visible = expanded ? events : events.slice(0, 4);
  const toggleBtn =
    events.length > 4
      ? `<button type="button" id="toggleReportEventsBtn" class="v2-event-chip t-press">${esc(
          expanded ? t('collapseEvents') : t('showAllEvents')(events.length)
        )}</button>`
      : '';

  const chips = `<div class="v2-event-list">${visible
    .map((ev) => {
      const title = state.lang === 'zh' ? ev.title_zh : ev.title_en;
      const deltaStr = ev.delta !== null ? ` (${ev.delta >= 0 ? '+' : ''}${Math.round(ev.delta * 100)}%)` : '';
      const activeStyle = ev.id === selectedId ? 'border-color:var(--ink-primary);font-weight:600;' : '';
      return `<button type="button" class="v2-event-chip t-press" style="${activeStyle}" ${attrName}="${esc(ev.id)}">
                <span>${esc(ev.date)}</span> · <span>${esc(title)}${esc(deltaStr)}</span>
              </button>`;
    })
    .join('')}${toggleBtn}</div>`;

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

function renderTrendSvg(rawTrend, events, shiftWeek = null, mode = 'combined') {
  const activeTrend = (rawTrend || []).filter((w) => (w.combined_total || w.total) >= 2).slice(-26);
  const trend = activeTrend.length >= 4 ? activeTrend : (rawTrend || []).slice(-24);

  if (trend.length === 0) {
    return `<div class="v2-empty">${esc(t('noTrend'))}</div>`;
  }
  const W = 720;
  const H = 195;
  const padL = 38;
  const padR = 24;
  const padT = 18;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const getRate = (pt) =>
    mode === 'combined' && pt.combined_rate !== null && pt.combined_rate !== undefined ? pt.combined_rate : pt.rate;

  const pts = trend.map((pt, i) => {
    const r = getRate(pt);
    const x = trend.length === 1 ? padL + plotW / 2 : padL + (i / (trend.length - 1)) * plotW;
    const y = padT + (1 - r) * plotH;
    const weekEv = (events || []).find((ev) => ev.date >= pt.week && ev.date <= (pt.week_end || pt.week));
    return { ...pt, plotRate: r, x, y, weekEv };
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

  const MIN_TICK_GAP = 58;
  const lastX = pts[pts.length - 1].x;
  const chosenIndices = [0];
  let prevX = pts[0].x;
  const step = Math.max(1, Math.floor(pts.length / 6));
  for (let i = step; i < pts.length - 1; i += step) {
    if (pts[i].x - prevX >= MIN_TICK_GAP && lastX - pts[i].x >= MIN_TICK_GAP) {
      chosenIndices.push(i);
      prevX = pts[i].x;
    }
  }
  if (pts.length > 1) chosenIndices.push(pts.length - 1);

  const xLabels = chosenIndices
    .map((idx) => {
      const p = pts[idx];
      const isFirst = idx === 0;
      const isLast = idx === pts.length - 1;
      const dateStr = isLast ? p.latest_date || p.week_end || p.week : p.week_end || p.week;
      const anchor = isFirst && pts.length > 1 ? 'start' : isLast && pts.length > 1 ? 'end' : 'middle';
      return `<text x="${p.x.toFixed(1)}" y="${H - 6}" text-anchor="${anchor}" font-size="10" fill="var(--text-faint)" font-family="var(--font-mono)">${esc(String(dateStr).slice(5))}</text>`;
    })
    .join('');

  const shiftPt = mode === 'combined' && shiftWeek ? pts.find((p, i) => i > 0 && p.week === shiftWeek) : null;
  const shiftMarker = shiftPt
    ? `<line x1="${shiftPt.x.toFixed(1)}" y1="${padT}" x2="${shiftPt.x.toFixed(1)}" y2="${(padT + plotH).toFixed(1)}" stroke="var(--card-border-strong)" stroke-dasharray="3 3" />
       <text x="${Math.min(W - padR - 4, shiftPt.x + 4).toFixed(1)}" y="${padT + 10}" text-anchor="${shiftPt.x > W - 120 ? 'end' : 'start'}" font-size="9.5" fill="var(--text-muted)" font-family="var(--font-mono)">${esc(t('trendShiftMarker'))}</text>`
    : '';

  const dots = pts
    .map((p) => {
      const rangeStr = p.latest_date && p.latest_date !== p.week ? `${p.week} ~ ${p.latest_date.slice(5)}` : p.week;
      const baseTip =
        p.comment_total > 0
          ? `${rangeStr}: ${fmtPct(p.plotRate)} (${mode === 'combined' ? `${p.combined_approved}/${p.combined_total}` : `${p.approved}/${p.total}`})`
          : `${rangeStr}: ${fmtPct(p.rate)} (${p.approved}/${p.total})`;
      const evTitle = p.weekEv ? (state.lang === 'zh' ? p.weekEv.title_zh : p.weekEv.title_en) : '';
      const tip = evTitle ? `${baseTip}\n${p.weekEv.date} · ${evTitle}` : baseTip;
      const fill = p.weekEv ? 'var(--warn)' : 'var(--ink-primary)';
      return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.weekEv ? '4.4' : '3.6'}" fill="${fill}" stroke="var(--card-bg)" stroke-width="2">
           <title>${esc(tip)}</title>
         </circle>`;
    })
    .join('');

  return `
    <div class="v2-chart-wrap">
      <svg class="v2-trend-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
        ${gridLines}
        ${shiftMarker}
        <path d="${areaPath}" fill="var(--t-accent-soft)" />
        <path d="${linePath}" fill="none" stroke="var(--ink-primary)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        ${dots}
        ${xLabels}
      </svg>
    </div>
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
  for (const [segId, indId] of [
    ['picksSeg', 'picksSegIndicator'],
    ['trendSeg', 'trendSegIndicator'],
  ]) {
    const seg = document.getElementById(segId);
    const ind = document.getElementById(indId);
    if (!seg || !ind) continue;
    const active = seg.querySelector('.v2-seg-btn[aria-pressed="true"]');
    if (!active) continue;
    ind.style.width = `${active.offsetWidth}px`;
    ind.style.transform = `translateX(${active.offsetLeft}px)`;
  }
}

function jumpToCasesWithFilter(patch) {
  const hasAdv = Boolean(
    (patch.geo && patch.geo !== 'all') ||
      (patch.preauth && patch.preauth !== 'all') ||
      (patch.window && patch.window !== 'all') ||
      patch.highComp
  );
  state.moreFiltersOpen = hasAdv;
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
    includeComments: false,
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
        <div class="v2-pick-kicker"><span>${esc(t('pickKickerWorstCard'))}</span><span>${wc ? `${wc.approved}/${wc.total}` : ''}</span></div>
        <div class="v2-pick-num is-bad">${wc ? fmtPct(wc.rate) : '—'}</div>
        <div class="v2-pick-chips">
          ${wc ? `<button type="button" class="v2-pick-chip" data-jump-filter='${esc(wcFilter)}'>${esc(wcName)}</button>` : ''}
        </div>
        <div class="v2-pick-foot">${esc(t('pickWorstCardFoot'))}</div>
      </div>

      <div class="v2-pick-card">
        <div class="v2-pick-kicker"><span>${esc(t('pickKickerRapid'))}</span><span>${rr.b_n ? `${rr.b_pass}/${rr.b_n}` : ''}</span></div>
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
        <div class="v2-pick-foot">${rr.a_n ? esc(t('pickRapidFoot')(fmtPct(rr.a_rate))) : '—'}</div>
      </div>

      <div class="v2-pick-card">
        <div class="v2-pick-kicker"><span>${esc(t('pickKickerLowTime'))}</span><span>${wt ? `${wt.approved}/${wt.total}` : ''}</span></div>
        <div class="v2-pick-num is-bad">${wt ? esc(slotLabels[wt.slot] || wt.slot) : '—'}</div>
        ${renderMiniSparkline(pf.slots, bt?.slot, wt?.slot)}
        <div class="v2-pick-foot">${wt && bt ? esc(t('pickLowTimeFoot')(slotLabels[bt.slot] || bt.slot, fmtPct(bt.rate))) : '—'}</div>
      </div>

      <div class="v2-pick-card">
        <div class="v2-pick-kicker"><span>${esc(t('pickKickerMismatch'))}</span><span>${mm.b_n ? `${mm.b_pass}/${mm.b_n}` : ''}</span></div>
        <div class="v2-pick-num is-warn">${fmtPct(mm.b_rate)}</div>
        <div class="v2-pick-chips">
          <button type="button" class="v2-pick-chip" data-jump-filter='${esc(JSON.stringify({ geo: 'mismatch' }))}'>${esc(t('pickTagMismatch'))} <span class="chip-pct">${fmtPct(mm.b_rate)}</span></button>
          <button type="button" class="v2-pick-chip" data-jump-filter='${esc(JSON.stringify({ outcome: 'rejected' }))}'>${esc(t('pickTagProxy'))} <span class="chip-pct">${fmtPct(px.b_rate)}</span></button>
        </div>
        <div class="v2-pick-foot">${px.a_n ? esc(t('pickMismatchFoot')(fmtPct(px.a_rate))) : '—'}</div>
      </div>
    `;
  }

  const rec = qp.recommended || {};
  const bc = rec.best_combo;
  const sc = rec.secondary_combo;
  const banks = rec.top_banks || [];
  const bt = rec.best_time;
  const wt = rec.worst_time;
  const cd = rec.cooldown || {};

  const comboFilter = JSON.stringify(bc?.id === 'geo_credit' ? { geo: 'full_match' } : { cleanOnly: true });
  const ZH_BANK_SHORT = {
    cmb: '招行',
    boc: '中行',
    icbc: '工行',
    ccb: '建行',
    abc_bank: '农行',
    psbc: '邮储',
    bocom: '交行',
    citic: '中信',
    spdb: '浦发',
    cgb: '广发',
    pab: '平安',
    ceb: '光大',
    hsbc: '汇丰',
  };
  const bankNamesShort = banks
    .slice(0, 2)
    .map((b) => (state.lang === 'zh' ? ZH_BANK_SHORT[b.issuer] || taxLabel('card_issuer', b.issuer) : taxLabel('card_issuer', b.issuer)))
    .join(' · ');

  return `
    <div class="v2-pick-card">
      <div class="v2-pick-kicker"><span>${esc(t('pickKickerCombo'))}</span><span>${bc ? `${bc.approved}/${bc.total}` : ''}</span></div>
      <div class="v2-pick-num is-good">${bc ? fmtPct(bc.rate) : '—'}</div>
      <div class="v2-pick-chips">
        ${(bc?.tags || [])
          .map((tag) => `<button type="button" class="v2-pick-chip" data-jump-filter='${esc(comboFilter)}'>${esc(tagLabelMap[tag] || tag)}</button>`)
          .join('')}
      </div>
      <div class="v2-pick-foot">${esc(t('pickComboFoot')(sc ? fmtPct(sc.rate) : ''))}</div>
    </div>

    <div class="v2-pick-card">
      <div class="v2-pick-kicker"><span>${esc(t('pickKickerBanks'))}</span><span>${esc(t('pickBanksKickerRight'))}</span></div>
      <div class="v2-pick-num">${esc(bankNamesShort || '—')}</div>
      <div class="v2-pick-chips">
        ${banks
          .slice(0, 2)
          .map(
            (b) => `<button type="button" class="v2-pick-chip" data-jump-filter='${esc(JSON.stringify({ issuer: b.issuer }))}'>
              ${esc(taxLabel('card_issuer', b.issuer))} <span class="chip-pct">${fmtPct(b.clean_rate)}</span>
            </button>`
          )
          .join('')}
      </div>
      <div class="v2-pick-foot">${esc(t('pickBanksFoot'))}</div>
    </div>

    <div class="v2-pick-card">
      <div class="v2-pick-kicker"><span>${esc(t('pickKickerTime'))}</span><span>${bt ? fmtPct(bt.rate) : ''}</span></div>
      <div class="v2-pick-num">${bt ? esc(slotLabels[bt.slot] || bt.slot) : '—'}</div>
      ${renderMiniSparkline(rec.slots, bt?.slot, wt?.slot)}
      <div class="v2-pick-foot">${bt && wt ? esc(t('pickTimeFoot')(slotLabels[wt.slot] || wt.slot, fmtPct(wt.rate))) : '—'}</div>
    </div>

    <div class="v2-pick-card">
      <div class="v2-pick-kicker"><span>${esc(t('pickKickerPace'))}</span><span>${cd.a_n ? `${cd.a_pass}/${cd.a_n}` : ''}</span></div>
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

function renderQuickPicksPanel(qp, shiftingRules = []) {
  if (!qp || !qp.recommended?.best_combo) return '';
  const notices = t('shiftNotices') || {};
  const shiftMsg = shiftingRules.map((id) => notices[id]).find(Boolean) || '';

  return `<section class="panel v2-section v2-picks-panel">
    <div class="v2-picks-head">
      <h2 class="panel-title">${esc(t('picksTitle'))}</h2>
      <div id="picksSeg" class="v2-seg" role="group" aria-label="Recommendation mode">
        <div id="picksSegIndicator" class="v2-seg-indicator"></div>
        <button type="button" class="v2-seg-btn" data-picks-mode="best" aria-pressed="${state.picksMode === 'best' ? 'true' : 'false'}">${esc(t('picksTabBest'))}</button>
        <button type="button" class="v2-seg-btn" data-picks-mode="pitfalls" aria-pressed="${state.picksMode === 'pitfalls' ? 'true' : 'false'}">${esc(t('picksTabPitfalls'))}</button>
      </div>
    </div>
    ${shiftMsg ? `<div class="v2-shift-note">${esc(shiftMsg)}</div>` : ''}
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

function renderOverviewKpiTrio() {
  const ins = state.insights;
  const radar = ins?.module1_radar?.radar || { status: 'normal', baseline_rate: 0, recent_14d_rate: null };
  const dual = ins?.module1_radar?.dual_rates || null;
  const combos = ins?.module2_combos || { global_weighted_rate: 0 };
  const provMap = ins?.module5_provisions?.region_status_map || {};

  const hasDual = Boolean(dual?.has_comment_layer && dual.combined?.weighted_rate !== null);
  const passVal = hasDual ? fmtPct(dual.combined.weighted_rate) : fmtPct(combos.global_weighted_rate);
  const passSub = hasDual
    ? t('kpiPassSplit')(fmtPct(combos.global_weighted_rate), fmtPct(dual.comment_only?.all_rate))
    : t('kpiRadarFoot')(radar.recent_14d_rate !== null ? fmtPct(radar.recent_14d_rate) : '', fmtPct(radar.baseline_rate));

  const r14PostRate = radar.recent_14d_rate;
  const radarCls = radar.status === 'surge' ? 'is-surge' : radar.status === 'tight' ? 'is-tight' : '';

  const regionMap = new Map();
  for (const c of state.cases) {
    if (c.sample_tier !== 'comment' && isPassed(c) && c.home_region && c.home_region !== 'unknown') {
      regionMap.set(c.home_region, (regionMap.get(c.home_region) || 0) + 1);
    }
  }
  const topRegion = [...regionMap.entries()].sort((a, b) => b[1] - a[1])[0];
  const regName = topRegion ? topRegion[0] : '—';
  const regCnt = topRegion ? topRegion[1] : 0;
  const regBoot = topRegion ? provMap[regName] : null;
  const regSub = topRegion
    ? regBoot && regBoot.free_status && regBoot.free_status !== 'low_n'
      ? t('topRegionWithBoot')(regCnt, taxLabel('provision_status', regBoot.free_status))
      : t('topRegionSub')(regCnt)
    : t('noApprovedYet');

  return `<section class="v2-kpi-trio" aria-label="Key Metrics">
    <div class="v2-kpi-cell" title="${esc(t('kpiPassTip'))}">
      <span class="v2-kpi-label">${esc(t('kpiPassTitle'))}</span>
      <span class="v2-kpi-val">${esc(passVal)}</span>
      <span class="v2-kpi-sub">${esc(passSub)}</span>
    </div>
    <div class="v2-kpi-cell">
      <span class="v2-kpi-label">${esc(t('kpiRadarTitle'))}</span>
      <span class="v2-kpi-val ${radarCls}"><span class="radar-dot"></span>${esc(radarLabel(radar.status))}</span>
      <span class="v2-kpi-sub">${esc(t('kpiRadarFoot')(r14PostRate !== null ? fmtPct(r14PostRate) : '', fmtPct(radar.baseline_rate)))}</span>
    </div>
    <div class="v2-kpi-cell ${topRegion ? 'is-clickable' : ''}" ${topRegion ? `data-jump-boot-region="${esc(regName)}"` : ''}>
      <span class="v2-kpi-label">${esc(t('kpiRegionTitle'))}</span>
      <span class="v2-kpi-val">${esc(regName)}</span>
      <span class="v2-kpi-sub">${esc(regSub)}</span>
    </div>
  </section>`;
}

function renderOverview() {
  const ins = state.insights;
  const mainPostCases = state.cases.filter((c) => c.sample_tier !== 'comment');
  const communityCases = mainPostCases.filter((c) => isCommunity(c) && (isPassed(c) || c.outcome === 'rejected'));

  const reliableShifting = (ins?.module4_rules?.rules || [])
    .filter((r) => r.status === 'shifting' && (r.recent_60d?.a_n || 0) >= 8 && (r.recent_60d?.b_n || 0) >= 8)
    .map((r) => r.id);
  const kpiTrioHtml = renderOverviewKpiTrio();
  const quickPicksHtml = renderQuickPicksPanel(ins?.quick_picks, reliableShifting);

  const latestCases = [...mainPostCases]
    .sort((a, b) => (Date.parse(b.posted_at) || 0) - (Date.parse(a.posted_at) || 0))
    .slice(0, 5);

  const recentFeedHtml =
    latestCases.length > 0
      ? `<section class="panel v2-section">
          <div class="panel-header">
            <h2 class="panel-title">${esc(t('recentTitle'))}</h2>
            <button id="goAllCasesBtn" type="button" class="v2-link-action t-press">${esc(t('viewAllCases')(mainPostCases.length))}</button>
          </div>
          <div class="v2-feed-list">
            ${latestCases
              .map((c) => {
                const tone = isPassed(c) ? 'good' : c.outcome === 'rejected' ? 'bad' : 'warn';
                const extraTags = [
                  c.home_region && c.home_region !== 'unknown' ? c.home_region : null,
                  c.card_issuer && c.card_issuer !== 'unknown' ? taxLabel('card_issuer', c.card_issuer) : null,
                  c.proxy_used === false ? t('netDirect') : c.proxy_used === true ? t('netProxy') : null,
                ]
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((tag) => `<span class="v2-badge">${esc(tag)}</span>`)
                  .join('');
                return `<div class="v2-feed-item" data-overview-case="${esc(c.id)}">
                  <div class="v2-feed-top">
                    <div class="v2-feed-tags">
                      <span class="v2-badge ${tone}">${esc(taxLabel('outcome', c.outcome))}</span>
                      ${extraTags}
                    </div>
                    <span class="v2-feed-meta">${esc(c.source_platform)} · ${esc(formatRecordDate(c.posted_at))}</span>
                  </div>
                  <div class="v2-feed-summary">${esc(c.raw_summary || c.key_tips)}</div>
                </div>`;
              })
              .join('')}
          </div>
        </section>`
      : '';

  const issuerRows = aggregateDimension(communityCases, (c) => c.card_issuer, (k) => taxLabel('card_issuer', k), { minN: 3, limit: 5 });
  const productRows = (ins?.module4_rules?.card_products || [])
    .slice(0, 5)
    .map((p) => ({ key: p.product, label: taxLabel('card_product', p.product), total: p.total, approved: p.approved }));
  const cardFallbackRows =
    productRows.length >= 2
      ? productRows
      : aggregateDimension(communityCases, (c) => c.card_type, (k) => taxLabel('card_type', k), { minN: 3, limit: 5 });

  const breakdownHtml =
    communityCases.length > 0
      ? `<section class="v2-three-col">
          ${renderBreakdownCard(t('dimIssuerTitle'), issuerRows)}
          ${renderBreakdownCard(t('dimProductTitle'), cardFallbackRows)}
          ${renderApprovedRegionCard(communityCases)}
        </section>`
      : '';

  const hasCommentTrend = Boolean(ins?.module1_radar?.dual_rates?.has_comment_layer);
  const effectiveTrendMode = hasCommentTrend ? state.trendMode : 'post';
  const trendSegHtml = hasCommentTrend
    ? `<div id="trendSeg" class="v2-seg" role="group" aria-label="Trend mode">
         <div id="trendSegIndicator" class="v2-seg-indicator"></div>
         <button type="button" class="v2-seg-btn" data-trend-mode="combined" aria-pressed="${effectiveTrendMode === 'combined' ? 'true' : 'false'}">${esc(t('trendSegCombined'))}</button>
         <button type="button" class="v2-seg-btn" data-trend-mode="post" aria-pressed="${effectiveTrendMode === 'post' ? 'true' : 'false'}">${esc(t('trendSegPost'))}</button>
       </div>`
    : '';

  const trendHtml = `<section class="panel v2-section">
      <div class="v2-picks-head">
        <h2 class="panel-title">${esc(t('trendTitle'))}</h2>
        ${trendSegHtml}
      </div>
      ${renderTrendSvg(
        ins?.module1_radar?.trend || [],
        ins?.module1_radar?.event_studies || [],
        ins?.module1_radar?.methodology_shift_week || null,
        effectiveTrendMode
      )}
    </section>`;

  const mythsHtml = renderMythsAccordion();

  els.viewContainer.innerHTML = `
    ${kpiTrioHtml}
    ${quickPicksHtml}
    ${recentFeedHtml}
    ${breakdownHtml}
    ${trendHtml}
    ${mythsHtml}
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

  els.viewContainer.querySelectorAll('[data-trend-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-trend-mode');
      if (!next || next === state.trendMode) return;
      state.trendMode = next;
      renderOverview();
    });
  });

  els.viewContainer.querySelectorAll('[data-jump-boot-region]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      jumpToBootRegion(btn.getAttribute('data-jump-boot-region'));
    });
  });
}

function renderBoot() {
  const mod5 = state.insights?.module5_provisions || {
    tier_comparison: { free: { total: 0, success_rate: null }, payg: { total: 0, success_rate: null } },
    regions: [],
  };

  const freeTier = mod5.tier_comparison?.free || {};
  const paygTier = mod5.tier_comparison?.payg || {};
  const bf = state.bootFilters;

  const filteredProvs = state.provisions
    .filter((p) => {
      if (bf.region !== 'all' && p.region !== bf.region) return false;
      if (bf.tier !== 'all' && p.account_tier !== bf.tier) return false;
      if (bf.shape !== 'all' && p.shape_family !== bf.shape && p.shape_family !== 'both') return false;
      return true;
    })
    .sort((a, b) => (Date.parse(b.posted_at) || 0) - (Date.parse(a.posted_at) || 0));

  const provRegions = [...new Set(state.provisions.map((p) => p.region).filter((r) => r && r !== 'unknown'))].sort();
  const opt = (val, label, cur) => `<option value="${esc(val)}" ${val === cur ? 'selected' : ''}>${esc(label)}</option>`;

  const allRegs = mod5.regions || [];
  const activeRegions = allRegs.filter((r) => r.total + (r.ticket_out_count || 0) >= 3);
  const coldRegions = allRegs.filter((r) => r.total + (r.ticket_out_count || 0) < 3);

  const renderRegionCard = (r) => {
    const tot = r.total + (r.ticket_out_count || 0);
    const freeParts = [];
    if (r.free_arm?.total > 0) freeParts.push(`ARM ${r.free_arm.success}/${r.free_arm.total}`);
    if (r.free_amd?.total > 0) freeParts.push(`AMD ${r.free_amd.success}/${r.free_amd.total}`);
    if (r.ticket_out_count > 0) freeParts.push(t('bootTicketShort')(r.ticket_out_count));
    const hasFree = r.free_overall?.total > 0 || (r.ticket_out_count || 0) > 0;
    const hasPayg = r.payg?.total > 0;

    return `<button type="button" class="v2-region-card ${bf.region === r.region ? 'is-selected' : ''}" data-boot-row-region="${esc(r.region)}">
      <div class="v2-region-card-head">
        <span class="v2-region-card-name">${esc(r.region)}</span>
        <span class="v2-bar-sub">${esc(t('bootRegionCount')(tot))}</span>
      </div>
      <div class="v2-region-card-rows">
        ${
          hasFree
            ? `<div class="v2-region-tier-row">
                <span class="v2-region-tier-lbl">${esc(t('bootCmpFree'))}</span>
                ${provStatusBadge(r.free_overall.status)}
                ${freeParts.length ? `<span class="v2-region-spec-meta">${esc(freeParts.join(' · '))}</span>` : ''}
              </div>`
            : ''
        }
        ${
          hasPayg
            ? `<div class="v2-region-tier-row">
                <span class="v2-region-tier-lbl">${esc(t('bootCmpPayg'))}</span>
                ${provStatusBadge(r.payg.status)}
                <span class="v2-region-spec-meta">${r.payg.success}/${r.payg.total}</span>
              </div>`
            : ''
        }
      </div>
    </button>`;
  };

  const renderColdChip = (r) => {
    const ok = (r.free_overall?.success || 0) + (r.payg?.success || 0);
    const tot = r.total + (r.ticket_out_count || 0);
    return `<button type="button" class="v2-pick-chip ${bf.region === r.region ? 'is-active' : ''}" data-boot-row-region="${esc(r.region)}">
      ${esc(r.region)} <span class="chip-pct">${esc(t('bootColdChipStat')(ok, tot))}</span>
    </button>`;
  };

  els.viewContainer.innerHTML = `
    <section class="panel v2-section">
      <div class="panel-header">
        <h2 class="panel-title">${esc(t('bootTitle'))}</h2>
        ${
          bf.region !== 'all'
            ? `<button id="bootClearRegBtn" type="button" class="v2-link-action t-press">${esc(t('bootClearRegion')(bf.region))}</button>`
            : ''
        }
      </div>

      <div class="v2-tier-strip">
        <div class="v2-tier-bars">
          <div class="v2-cmp-row">
            <span class="v2-cmp-lbl">${esc(t('bootCmpFree'))}</span>
            <div class="v2-cmp-track"><div class="v2-cmp-fill warn" style="width:${Math.round((freeTier.success_rate || 0) * 100)}%"></div></div>
            <span>${fmtPct(freeTier.success_rate)}</span>
          </div>
          <div class="v2-cmp-row">
            <span class="v2-cmp-lbl">${esc(t('bootCmpPayg'))}</span>
            <div class="v2-cmp-track"><div class="v2-cmp-fill good" style="width:${Math.round((paygTier.success_rate || 0) * 100)}%"></div></div>
            <span>${fmtPct(paygTier.success_rate)}</span>
          </div>
        </div>
        <span class="v2-tier-note">${esc(t('bootTile2Foot'))}</span>
      </div>

      ${activeRegions.length > 0 ? `<div class="v2-region-grid">${activeRegions.map(renderRegionCard).join('')}</div>` : ''}

      ${
        coldRegions.length > 0
          ? `<div class="v2-cold-regions">
              <span class="v2-cold-lbl">${esc(t('bootColdPrefix'))}</span>
              ${coldRegions.map(renderColdChip).join('')}
            </div>`
          : ''
      }
    </section>

    <section class="v2-case-filters">
      <div class="v2-filter-row">
        <strong style="font-size:13.5px;margin-right:4px">${esc(t('bootFeedTitle'))}</strong>
        <select id="bootRegSelect">
          ${opt('all', t('bootAllRegions'), bf.region)}
          ${provRegions.map((r) => opt(r, r, bf.region)).join('')}
        </select>
        <select id="bootTierSelect">
          ${opt('all', t('bootAllTiers'), bf.tier)}
          ${['free', 'payg', 'unknown'].map((k) => opt(k, taxLabel('account_tier', k), bf.tier)).join('')}
        </select>
        <select id="bootShapeSelect">
          ${opt('all', t('bootAllShapes'), bf.shape)}
          ${['arm_a1', 'amd_micro'].map((k) => opt(k, taxLabel('shape_family', k), bf.shape)).join('')}
        </select>
        <span class="v2-bar-sub" style="margin-left:auto">${filteredProvs.length} / ${state.provisions.length}</span>
      </div>
    </section>

    <section class="v2-cases-list">
      ${
        filteredProvs.length === 0
          ? `<div class="v2-empty">${esc(t('bootEmpty'))}</div>`
          : filteredProvs
              .map((p) => {
                const comboSpec = [
                  p.account_tier && p.account_tier !== 'unknown' ? taxLabel('account_tier', p.account_tier) : '',
                  p.shape_family && p.shape_family !== 'unknown' ? taxLabel('shape_family', p.shape_family) : '',
                ]
                  .filter(Boolean)
                  .join(' · ');
                const metaParts = [
                  p.spec_label && p.spec_label !== 'unknown' ? p.spec_label : '',
                  p.wait_bucket && p.wait_bucket !== 'unknown' ? taxLabel('wait_bucket', p.wait_bucket) : '',
                  p.method === 'script' ? t('bootMethodScript') : p.method === 'manual' ? t('bootMethodManual') : '',
                ].filter(Boolean);

                return `<article class="v2-case-row" data-prov-id="${esc(p.id)}">
                  <div class="v2-case-top">
                    <div class="v2-case-tags">
                      ${provOutcomeBadge(p.provision_outcome)}
                      ${p.region && p.region !== 'unknown' ? `<span class="v2-badge">${esc(p.region)}</span>` : ''}
                      ${comboSpec ? `<span class="v2-badge">${esc(comboSpec)}</span>` : ''}
                    </div>
                    <span class="v2-bar-sub">${esc(p.source_platform)} · ${esc(formatRecordDate(p.posted_at))}</span>
                  </div>
                  <div class="v2-case-summary">${esc(p.raw_summary)}</div>
                  <div class="v2-case-meta">
                    <span>${esc(metaParts.join(' · ') || '—')}</span>
                    <a href="${esc(p.source_url)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">${esc(t('openSource'))} ↗</a>
                  </div>
                </article>`;
              })
              .join('')
      }
    </section>
  `;

  document.getElementById('bootClearRegBtn')?.addEventListener('click', () => {
    state.bootFilters.region = 'all';
    renderBoot();
  });
  els.viewContainer.querySelectorAll('[data-boot-row-region]').forEach((el) => {
    el.addEventListener('click', () => {
      const reg = el.getAttribute('data-boot-row-region');
      state.bootFilters.region = state.bootFilters.region === reg ? 'all' : reg;
      renderBoot();
    });
  });
  document.getElementById('bootRegSelect')?.addEventListener('change', (e) => {
    state.bootFilters.region = e.target.value;
    renderBoot();
  });
  document.getElementById('bootTierSelect')?.addEventListener('change', (e) => {
    state.bootFilters.tier = e.target.value;
    renderBoot();
  });
  document.getElementById('bootShapeSelect')?.addEventListener('change', (e) => {
    state.bootFilters.shape = e.target.value;
    renderBoot();
  });
  els.viewContainer.querySelectorAll('[data-prov-id]').forEach((row) => {
    row.addEventListener('click', () => {
      const target = state.provisions.find((x) => x.id === row.getAttribute('data-prov-id'));
      if (target) openProvisionDrawer(target);
    });
  });
}

function splitReportParagraphs(text) {
  const raw = String(text || '').trim();
  if (!raw) return [];
  if (raw.includes('\n')) {
    return raw.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  }
  const hasZhPunct = /[。！？]/.test(raw);
  const sentences =
    (hasZhPunct
      ? raw.match(/[^。！？]+[。！？]+|[^。！？]+$/g)
      : raw.match(/[^.!?]+[.!?]+(?=\s|$)|.+$/g)) || [raw];
  if (sentences.length <= 2) return [raw];
  const out = [];
  for (let i = 0; i < sentences.length; i += 2) {
    out.push(sentences.slice(i, i + 2).join('').trim());
  }
  return out;
}

function renderReports() {
  const months = state.insights?.module1_radar?.monthly_trend || [];
  const events = state.insights?.module1_radar?.event_studies || [];

  const monthlyHtml = `
    <section class="panel v2-section">
      <div class="panel-header">
        <h2 class="panel-title">${esc(t('monthlyTitle'))}</h2>
        <span class="v2-inline-legend"><span class="v2-month-dot" aria-hidden="true"></span>${esc(t('monthlyEventLegend'))}</span>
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
            </div>`;
          })
          .join('')}
      </div>
      ${renderEventChipsAndDetail(events, state.selectedReportEventId, 'data-report-event-id', state.showAllReportEvents)}
    </section>
  `;

  const feedHtml =
    state.reports.length > 0
      ? state.reports
          .map((r) => {
            const typeLbl = r.period_type === 'monthly' ? t('reportTypeMonthly') : t('reportTypeWeekly');
            const summaryTxt = state.lang === 'zh' ? r.summary_zh : r.summary_en;
            const outlookTxt = state.lang === 'zh' ? r.outlook_zh : r.outlook_en;
            const paras = splitReportParagraphs(summaryTxt);
            return `<article class="v2-report-card">
              <div class="v2-case-tags">
                <span class="v2-badge">${esc(typeLbl)}</span>
                ${r.month_wave ? waveBadge(r.month_wave) : ''}
                <span class="v2-bar-sub">${esc(r.period_label)}</span>
              </div>
              <h3>${esc(state.lang === 'zh' ? r.title_zh || r.period_label : r.title_en || r.period_label)}</h3>
              <div class="v2-report-body ${outlookTxt ? '' : 'is-single'}">
                <div class="v2-report-prose">
                  ${paras.map((p) => `<p>${esc(p)}</p>`).join('')}
                </div>
                ${
                  outlookTxt
                    ? `<aside class="v2-report-outlook">
                        <div class="v2-report-outlook-head">${esc(t('reportOutlookLabel'))}</div>
                        <div>${esc(outlookTxt)}</div>
                      </aside>`
                    : ''
                }
              </div>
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

  document.getElementById('toggleReportEventsBtn')?.addEventListener('click', () => {
    state.showAllReportEvents = !state.showAllReportEvents;
    renderReports();
  });
}

function getFilteredCases() {
  const f = state.filters;
  const q = f.search.trim().toLowerCase();
  const now = Date.now();
  return state.cases
    .filter((c) => {
      if (!f.includeComments && c.sample_tier === 'comment') return false;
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
  const f = state.filters;
  const commentTotal = state.cases.filter((c) => c.sample_tier === 'comment').length;
  const poolCount = f.includeComments ? state.cases.length : state.cases.length - commentTotal;
  const regions = [...new Set(state.cases.map((c) => c.home_region).filter((r) => r && r !== 'unknown'))].sort();
  const issuers = [...new Set(state.cases.map((c) => c.card_issuer).filter((r) => r && r !== 'unknown'))].sort();
  const filtered = getFilteredCases();

  const advCount =
    (f.geo !== 'all' ? 1 : 0) +
    (f.preauth !== 'all' ? 1 : 0) +
    (f.window !== 'all' ? 1 : 0) +
    (f.highComp ? 1 : 0);
  const showMoreRow = state.moreFiltersOpen || advCount > 0;
  const anyActive =
    Boolean(f.search.trim()) ||
    f.outcome !== 'all' ||
    f.region !== 'all' ||
    f.issuer !== 'all' ||
    f.cleanOnly ||
    advCount > 0;

  const opt = (val, label, cur) => `<option value="${esc(val)}" ${val === cur ? 'selected' : ''}>${esc(label)}</option>`;

  els.viewContainer.innerHTML = `
    <section class="v2-case-filters">
      <div class="v2-filter-row">
        <input id="v2Search" type="search" value="${esc(f.search)}" placeholder="${esc(t('searchPlaceholder'))}" />
        <select id="v2Outcome">
          ${opt('all', t('allOutcome'), f.outcome)}
          ${['approved', 'rejected', 'upgraded_payg', 'unknown'].map((k) => opt(k, taxLabel('outcome', k), f.outcome)).join('')}
        </select>
        <select id="v2Region">
          ${opt('all', t('allRegion'), f.region)}
          ${regions.map((r) => opt(r, r, f.region)).join('')}
        </select>
        <select id="v2Issuer">
          ${opt('all', t('allIssuer'), f.issuer)}
          ${issuers.map((i) => opt(i, taxLabel('card_issuer', i), f.issuer)).join('')}
        </select>
      </div>
      <div class="v2-filter-row">
        <button id="v2CleanToggle" type="button" class="v2-toggle-pill ${f.cleanOnly ? 'is-active' : ''}">${esc(t('cleanOnly'))}</button>
        ${
          commentTotal > 0
            ? `<button id="v2CommentsToggle" type="button" class="v2-toggle-pill ${f.includeComments ? 'is-active' : ''}">${esc(t('includeCommentsToggle')(commentTotal))}</button>`
            : ''
        }
        <button id="v2MoreToggle" type="button" class="v2-toggle-pill ${showMoreRow ? 'is-active' : ''}">
          <span>${esc(t('moreFilters'))}</span>
          ${advCount > 0 ? `<span class="v2-more-badge">${advCount}</span>` : ''}
        </button>
        ${anyActive ? `<button id="v2ResetBtn" type="button" class="v2-toggle-pill">${esc(t('resetFilters'))}</button>` : ''}
        <span class="v2-bar-sub" style="margin-left:auto">${filtered.length} / ${poolCount}</span>
      </div>
      ${
        showMoreRow
          ? `<div class="v2-filter-row v2-filter-more">
              <select id="v2Geo">
                ${opt('all', t('allGeo'), f.geo)}
                ${['full_match', 'partial', 'mismatch', 'unknown'].map((k) => opt(k, taxLabel('geo_match', k), f.geo)).join('')}
              </select>
              <select id="v2Preauth">
                ${opt('all', t('allPreauth'), f.preauth)}
                ${['passed_refunded', 'charged_then_abc', 'no_charge_abc', 'bank_declined', 'unknown'].map((k) => opt(k, taxLabel('preauth_status', k), f.preauth)).join('')}
              </select>
              <select id="v2Window">
                ${opt('all', t('allWindow'), f.window)}
                ${opt('7', t('win7'), f.window)}
                ${opt('30', t('win30'), f.window)}
                ${opt('90', t('win90'), f.window)}
              </select>
              <button id="v2CompToggle" type="button" class="v2-toggle-pill ${f.highComp ? 'is-active' : ''}">${esc(t('highComp'))}</button>
            </div>`
          : ''
      }
    </section>

    <section class="v2-cases-list">
      ${
        filtered.length === 0
          ? `<div class="v2-empty">${esc(t('noCasesMatch'))}</div>`
          : filtered
              .map((c) => {
                const badgeTone = isPassed(c) ? 'good' : c.outcome === 'rejected' ? 'bad' : 'warn';
                const extraTags = [
                  c.sample_tier === 'comment' ? taxLabel('sample_tier', 'comment') : null,
                  c.home_region && c.home_region !== 'unknown' ? c.home_region : null,
                  c.card_issuer && c.card_issuer !== 'unknown' ? taxLabel('card_issuer', c.card_issuer) : null,
                ]
                  .filter(Boolean)
                  .slice(0, 2);

                const metaParts = [
                  c.card_type && c.card_type !== 'unknown' ? taxLabel('card_type', c.card_type) : '',
                  c.proxy_used === false ? t('netDirect') : c.proxy_used === true ? t('netProxy') : '',
                  c.cooldown_mentioned && c.cooldown_mentioned !== 'unknown' ? taxLabel('cooldown_mentioned', c.cooldown_mentioned) : '',
                ].filter(Boolean);

                return `<article class="v2-case-row" data-case-id="${esc(c.id)}">
                  <div class="v2-case-top">
                    <div class="v2-case-tags">
                      <span class="v2-badge ${badgeTone}">${esc(taxLabel('outcome', c.outcome))}</span>
                      ${extraTags.map((tag) => `<span class="v2-badge">${esc(tag)}</span>`).join('')}
                    </div>
                    <span class="v2-bar-sub">${esc(c.source_platform)} · ${esc(formatRecordDate(c.posted_at))}</span>
                  </div>
                  <div class="v2-case-summary">${esc(c.raw_summary || c.key_tips)}</div>
                  <div class="v2-case-meta">
                    <span>${esc(metaParts.join(' · ') || '—')}</span>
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
  document.getElementById('v2CommentsToggle')?.addEventListener('click', () => {
    state.filters.includeComments = !state.filters.includeComments;
    renderChromeMeta();
    renderCases();
  });
  document.getElementById('v2MoreToggle')?.addEventListener('click', () => {
    state.moreFiltersOpen = !state.moreFiltersOpen;
    renderCases();
  });
  document.getElementById('v2ResetBtn')?.addEventListener('click', () => {
    const keepComments = state.filters.includeComments;
    state.moreFiltersOpen = false;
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
      includeComments: keepComments,
    };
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
  if (state.activeTab !== 'overview' || items.length === 0) {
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
  const tierBadge = c.sample_tier === 'comment' ? ` <span class="v2-badge">${esc(taxLabel('sample_tier', 'comment'))}</span>` : '';
  els.drawerBadge.innerHTML = `<span class="v2-badge ${tone}">${esc(taxLabel('outcome', c.outcome))}</span>${tierBadge}`;
  els.drawerTitle.textContent = `${c.home_region && c.home_region !== 'unknown' ? c.home_region : 'OCI'} · ${c.source_platform}`;
  els.drawerLink.href = c.source_url || '#';

  const f = t('drawerFields');
  const postedFmt = formatRecordDateTime(c.posted_at);
  const enrichNotes = (Array.isArray(c.enrichment_sources) ? c.enrichment_sources : [])
    .map((s) => (s === 'op_reply' ? t('enrichedOpReply') : s === 'vlm_image' ? t('enrichedVlm') : ''))
    .filter(Boolean)
    .join(' · ');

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
    [t('enrichedLabel'), enrichNotes],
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

function openProvisionDrawer(p) {
  state.selectedCase = p;
  els.drawerBadge.innerHTML = provOutcomeBadge(p.provision_outcome);
  els.drawerTitle.textContent = `${p.region && p.region !== 'unknown' ? p.region : 'OCI'} · ${p.source_platform}`;
  els.drawerLink.href = p.source_url || '#';

  const f = t('drawerFields');
  const postedFmt = formatRecordDateTime(p.posted_at);
  const shapeTxt = [
    taxLabel('shape_family', p.shape_family),
    p.spec_label && p.spec_label !== 'unknown' ? p.spec_label : '',
  ]
    .filter((x) => x && x !== '未说明' && x !== 'Unknown')
    .join(' · ');

  const rows = [
    [f.posted, postedFmt],
    [t('dims').home_region, p.region !== 'unknown' ? p.region : ''],
    [t('bootFieldTier'), taxLabel('account_tier', p.account_tier)],
    [t('bootFieldShape'), shapeTxt],
    [t('bootFieldWait'), taxLabel('wait_bucket', p.wait_bucket)],
    [t('bootFieldMethod'), p.method === 'script' ? t('bootMethodScript') : p.method === 'manual' ? t('bootMethodManual') : ''],
    [f.summary, p.raw_summary],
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
  else if (state.activeTab === 'boot') renderBoot();
  else if (state.activeTab === 'reports') renderReports();
  else renderCases();
}

function renderAll() {
  syncStaticChrome();
  renderChromeMeta();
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

  const [cases, provisions, insights, reports, taxonomy, resources] = await Promise.all([
    fetchJson('./data/cases.json', []),
    fetchJson('./data/provisions.json', []),
    fetchJson('./data/insights.json', null),
    fetchJson('./data/reports.json', []),
    fetchJson('./data/taxonomy.json', {}),
    fetchJson('./data/resources.json', { items: [] }),
  ]);

  state.cases = Array.isArray(cases) ? cases : [];
  state.provisions = Array.isArray(provisions) ? provisions : [];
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
