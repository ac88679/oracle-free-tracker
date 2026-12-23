# Oracle Free Tracker V2 架构与演进设计文档

> **文档状态**：方案设计稿（仅文档评审，尚未改动业务代码与定时任务）  
> **核心目标**：在不引入过度设计的前提下，围绕「**从真实社区案例中挖掘 Oracle Cloud Always Free 过审规律**」这一核心诉求，打通 **采集渠道（1）→ 结构化加工（2）→ 规律挖掘模型（3）→ 双语可视化看板（4）** 的完整数据闭环。

---

## 0. 设计原则与整体架构

1. **克制与零重型依赖**：继续沿用 **GitHub 仓库静态 JSON + Cloudflare Workers Free** 架构，不引入外部数据库、不引入重型机器学习框架、不消耗私有仓库 GitHub Actions 额度。
2. **2 → 3 → 4 强联动**：每一个新增 JSON 字段都必须直接服务于第 3 步的数学模型，每一个模型输出都必须直接映射到第 4 步的页面组件，拒绝“为了大而全而堆砌无用字段或装饰组件”。
3. **诚实面对样本偏差**：社区众包数据天然存在小样本和幸存者偏差，所有指标均显性标注真实样本量（`k/n`）与置信度，不输出伪精确的“绝对通过概率”。

### 整体数据流与三层运行节奏

```
[30 分钟级 · CF Workers Cron（免费）]
  原生 fetch 蹲守 t.me/s/linux_do_channel + t.me/s/nodeseekc（游标翻页不漏帖）
  ──▶ config/keywords.json 宽进正则粗筛 ──▶ data/inbox.json（候选收件箱）

[日级 · CF Workers Cron + 现有 Gemini 定时任务]
  ① Workers 每日 1 次调 Exa Search (Lite) 搜 Oracle 公开事件 ──▶ 候选事件池
  ② Gemini 定时任务（每日 2–3 次）：
     - 消费 data/inbox.json + 分组精搜低频社区（Oracle 社区/Reddit/LowEndTalk/V2EX/NodeSeek）
     - 结构化抽取 + config/taxonomy.json 词典归一 ──▶ data/cases.json
     - 核验去噪合并外部公开事件 ──▶ data/events.json

[构建时 · 纯 JS 离线计算（scripts/build-insights.mjs）]
  data/cases.json + data/events.json
  ──▶ CUSUM 放水雷达 / Event Study / 贝叶斯黄金组合 / 干净资料分层对照
  ──▶ public/data/insights.json

[周/月级 · Gemini 深度复盘定时任务]
  读取 insights.json + 当期 cases.json (key_tips) + events.json
  ──▶ 输出中英双语周报/月报与下期展望 ──▶ data/reports.json

[前端展示 · Cloudflare Workers 静态托管]
  读取 insights.json + reports.json + cases.json + config/resources.json
  ──▶ transitions.dev 工作室风格 + 中/英双语自动切换看板
```

---

## 1. 第一部分：采集渠道、抓取分工与同源关键词矩阵

### 1.1 渠道实测分级清单

以下渠道均经过「能否搜索 + 能否抓到正文 + 2026 年是否确有真实注册/ABC 案例」三项实测：

| 级别 | 渠道 | 接入方式 | 定位与价值 |
| --- | --- | --- | --- |
| **核心源（5 个）** | **NodeSeek** | `t.me/s/nodeseekc`（30min Workers 蹲守）+ `site:nodeseek.com/post-`（搜索 + 直抓原帖） | 中文最高频主阵地，原帖楼层可直接抓完整正文 |
| **核心源** | **Linux.do** | `t.me/s/linux_do_channel`（30min Workers 蹲守 + `site:` 检索） | 中文放水情报与实测配置极密集（主站直连不可用，唯一可用入口为 TG 频道） |
| **核心源** | **Oracle 官方社区** | `site:community.oracle.com/customerconnect`（搜索 + 直抓原帖） | **最高纯度负样本源**，精准记录国家、卡组织、借记/信用卡、预授权绿勾与最终 ABC |
| **核心源** | **Reddit** | `site:reddit.com/r/oraclecloud`（分组搜索） | 英文区最全排错细节（Cybersource、AVS 账单地址、银行拒付、PAYG 升级） |
| **核心源** | **LowEndTalk** | `site:lowendtalk.com`（搜索 + 直抓原帖） | 英文 VPS 圈真实注册与 ABC 反馈，原帖与回复均可完整抓取 |
| **可选低频源（2 个）** | **V2EX** | 仅走 `site:v2ex.com` 网页搜索 | 发帖频次较低但复盘质量高 |
| **可选低频源** | **稀土掘金** | `site:juejin.cn`（严格过滤，仅收带明确配置与结果的个人实测） | 偶有极详细的实操排坑记录，需过滤 SEO 搬运教程 |
| **事件源（1 个）** | **Exa Search (Lite)** | Workers 每日 1 次定向语义检索（约 `$0.36/月`） | 仅用于捕捉 Oracle 财报/算力、Always Free 政策、新区域扩容、官方免费认证活动 |

**明确淘汰/清理的死源（从现有定时任务移除，避免空跑）**：
- `t.me/s/OracleCloudNews`（近期网页版全被锁 `Please open Telegram to view this post`，无正文）
- `linux.do` 直连（`/latest.rss`、`/latest.json`、`site:linux.do` 均不可用）
- `rss.nodeseek.com`、`v2ex.com/index.xml`（直抓均失败/受限）
- `hostloc.com`（直抓被拦、搜索 0 结果）
- GitHub OCI 脚本仓库 Issues、贴吧、52pojie、恩山、博客园、OzBargain（几乎无注册过审案例，信噪比极低）

### 1.2 抓取分工说明（为什么不用 GitHub Actions Cron）

- 本仓库为**私有仓库**，GitHub Free 个人账号每月私有库 Actions 免费额度为 2,000 分钟（每次运行按 1 分钟向上取整）。每 30 分钟跑一次会消耗 1,440 分钟/月（占 72% 全账号额度），且存在 cron 延迟与 60 天无活跃自动暂停风险。
- 改为利用本项目已部署的 **Cloudflare Workers Free Cron Trigger**（免费版 10 万次/天请求，每 30 分钟仅 48 次/天，几乎零消耗）：
  - **TG 频道蹲守**：原生 `fetch` `t.me/s/linux_do_channel` 与 `t.me/s/nodeseekc`，记录上次最大消息 ID 并按 `?before=` 游标翻页，彻底解决高峰期 15–20 分钟刷满一页导致的漏帖问题。
  - **Exa 事件检索**：每天凌晨 1 次调用 Exa `Search (Lite)`，仅搜 Oracle 官方/云业务大事件。

### 1.3 同源关键词矩阵（统一维护在 `config/keywords.json`）

Workers 正则与 Gemini 搜索共用同一份词库配置，但采用**不同松紧度**：
- **Workers 正则（宽进粗筛）**：命中 `entities`（或 `region_combo`）且不命中 `exclude` 即入 `inbox`，绝不因短帖未写标准结果词而误杀。
- **Gemini 搜索（精准配组）**：按 `实体 × 正向结果` 与 `实体 × 负向/报错结果` 分组检索，强制配平正负样本。

```json
{
  "entities": [
    "Oracle", "OCI", "Oracle Cloud", "甲骨文", "甲骨文云",
    "龟壳", "乌龟壳", "Always Free", "Free Tier", "PAYG"
  ],
  "regions_for_combo": [
    "春川", "首尔", "大阪", "东京", "新加坡",
    "圣何塞", "凤凰城", "阿什本", "法兰克福"
  ],
  "positive_signals": [
    "过审", "通过", "下号", "下车", "放水", "秒过", "丝滑",
    "撬开", "开出", "上车", "开龟", "撬龟", "升级号", "升级成功",
    "approved", "succeeded", "signed up", "upgraded"
  ],
  "negative_signals": [
    "ABC", "喜提ABC", "二验", "二验失败", "二验不过", "翻车",
    "扣款不退", "没扣预授权", "交易无法处理", "无法完成注册", "风控",
    "预付卡", "虚拟卡", "外币卡",
    "unable to complete", "error processing transaction",
    "transaction declined", "sign-up fails", "payment verification",
    "a/b/c error", "pre-auth", "prepaid", "virtual card"
  ],
  "exclude_noise": [
    "【出】", "【收】", "出号", "收号", "买龟", "卖龟", "互换",
    "测速", "IPerf3", "NQ留档", "融合怪", "探针",
    "保活脚本", "DD系统", "老号被封", "被扬了", "享年"
  ]
}
```
> 注：原有实体词中的 `A1.Flex` 移出主搜实体词（避免大量命中老号抢 ARM 机脚本帖），仅保留在字段提取中用于填充 `arm_a1_note`。

---

## 2. 第二部分：信息加工与 JSON 数据结构

### 2.1 抽取执行策略
- **初版策略**：信息抽取统一交由现有 **Gemini 定时任务** 完成（Workers Cron 仅负责 30 分钟抓流存 `inbox`），优先保证抽取准确度与零额外模型接入成本。
- **后续可选演进**：若未来需要准实时（30 分钟内上看板），可在 Workers Cron 中接入 **Cloudflare Workers AI Free**（每日 10,000 Neurons 免费额度，可选 `Qwen 3.8 27B` / `Gemma 4 26B` / `Llama 3.3 70B JSON Mode`）做实时初抽。

### 2.2 `data/schema.json` 精准升级（向后兼容）

保留原有 19 个字段完全兼容，只新增 **5 个高信号结构化字段** + **1 个脚本自动计算字段**：

| 字段名 | 类型 / 策略 | 允许值 / 示例 | 服务的第 3 步分析 |
| --- | --- | --- | --- |
| `geo_match` | **强枚举** | `full_match` / `partial` / `mismatch` / `unknown` | IP、账单地址、发卡行国家是否三地一致（过滤“干净资料子集”核心条件） |
| `card_issuer` | **字典归一** (`string`) | `CMB` / `BOC` / `ICBC` / `CCB` / `SPDB` / `Wise` / `N26` / `Chase` / `other` / `unknown` | 发卡行维度分层对比与黄金组合挖掘 |
| `email_type` | **字典归一** (`string`) | `qq` / `163` / `gmail` / `outlook` / `icloud` / `custom` / `edu` / `other` / `unknown` | 检验邮箱后缀在干净人群中是否具有显著区分度 |
| `preauth_status` | **强枚举** | `passed_refunded` / `charged_then_abc` / `no_charge_abc` / `bank_declined` / `unknown` | 精准区分「银行拒付 / 前置风控拦截 / 终审 AVS 拦截」 |
| `failure_stage` | **强枚举** | `none` / `email_or_form` / `card_verify` / `final_abc` / `unknown` | 失败漏斗分布与按阶段反查案例 |
| `completeness` | **脚本自动计算** (`int`) | `0` ~ `7`（7 个核心建模特征中非 `unknown` 的个数） | 样本质量过滤与前端“高完整度”快捷筛选 |

### 2.3 强枚举 + `config/taxonomy.json` 词典归一（防幻觉扩展机制）

为解决发卡行、邮箱服务商、主区域等开放实体不断新增、同时防止 LLM 自由造词产生幻觉的问题：
1. **抽取约束**：Prompt 强制模型对字典类字段**只原样摘录原帖中明确出现的名称**，未提及一律填 `unknown`，绝不自行发明分类或根据语言脑补地区。
2. **代码归一化**：入库校验脚本读取 `config/taxonomy.json`：
   - 命中别名表（如 `招行/招商银行 -> CMB`、`qq.com/QQ邮箱 -> qq`、`春川 -> Chuncheon`）→ 自动归一化为标准值；
   - 遇到未收录新值（如 `ProtonMail` 或小众银行）→ 原样保留在原始记录中，模型聚合统计时自动归入 `other` 桶，并在日志中输出 `[NEW_TERM]` 提示；后续只需在 `taxonomy.json` 加一行别名即可单列，**零代码改动**。

### 2.4 抽取防呆规则
1. **`unknown` 优先**：宁缺毋滥，绝不根据中文发帖推断 `card_region = CN` 或 `geo_match = full_match`。
2. **单帖多尝试拆条**：若一帖明确记录多次不同配置的尝试（如“上午中行借记卡 ABC，下午招行信用卡过”），拆分为 2 条独立记录（ID 后缀 `#1` / `#2`），保留完整正负对照价值。
3. **阶段严格隔离**：`outcome = upgraded_payg`（老号升级）与 `approved / rejected`（首次注册）在建模时严格隔离。

### 2.5 新增外部事件文件 `data/events.json` 结构

仅收录与 OCI 供给/拉新强相关的 4 类公开事件（不接入股价日内波动或泛财经新闻）：

```json
[
  {
    "id": "evt-2026-08-05-arm-limit",
    "date": "2026-08-05",
    "category": "policy_change",
    "title_zh": "Oracle 调整新注册 Always Free ARM 免费配额",
    "title_en": "Oracle adjusts Always Free ARM quota for new accounts",
    "impact_hypothesis": "tighten",
    "source_url": "https://..."
  }
]
```
> `category` 枚举：`earnings_quarter`（财季末/财报日）、`policy_change`（免费层政策/配额变动）、`region_expansion`（新区域上线/扩容）、`promo_campaign`（官方免费认证/开发者拉新活动）。

---

## 3. 第三部分：过审规律挖掘与分析模型

核心统计全部通过纯 Node.js 离线脚本 `scripts/build-insights.mjs` 确定性计算，在 Cloudflare Workers 构建时自动生成 `public/data/insights.json`（零外部依赖、零幻觉）。

### 3.1 模块 1：放水雷达 + 外部事件检验 + 周期复盘（回答「什么时候申？」）

1. **CUSUM 累积和变点检测（实时放水状态）**：
   - 相比单周 Z-Score，CUSUM 持续累加每日“实际通过率/过审量 − 过去 30 天滚动基线”的偏差，能敏锐捕捉连续多天的悄悄放水或缓慢收紧。
   - 输出 3 档风控水位：`surge`（疑似放水期）/ `normal`（常态窗口）/ `tight`（风控收紧期），附带近 7 天 vs 30 天基线的变化幅度。
2. **事件研究法 / 间断时间序列（Event Study / ITS）**：
   - 读取 `data/events.json`，以每个事件日 $T_0$ 为原点，对比 $[-14\text{天}, -1\text{天}]$ 与 $[T_0, +14\text{天}]$ 的过审量与通过率跳变（Level Shift），按事件类型聚合检验“财季末/财报/新区域/拉新活动是否真的触发放水”。
3. **日历周期性检验**：
   - 数据积累满 60 天后，自动按「周几（Mon–Sun）」「月内三旬（月初 1–10 / 月中 11–20 / 月末 21–31）」做卡方检验（$\chi^2$）；仅当统计显著时才输出周期规律，否则诚实标注“暂未发现显著固定周期，以实时放水雷达为准”。

### 3.2 模块 2：Top 1–2 黄金组合 + Top 1 高雷区（回答「直接用什么配置？」）

- 取消繁琐的用户自选表单，直接由模型跑 **子群发现（Subgroup Discovery）**：
  - 仅取首次注册样本（`approved` / `rejected`），施加 **90 天半衰期时间衰减权重**（$w_i = 0.5^{\Delta t_i / 90}$），让近期风控状态占主导；
  - 遍历 2–3 维实战组合（如 `card_issuer + card_brand + home_region`、`card_type + ip_type + home_region`）；
  - 套用**经验贝叶斯平滑**（先验等效样本量 $m = 6$）：
    $$\hat{p} = \frac{k_w + m \cdot p_0}{n_w + m}$$
  - 过滤样本过少的组合（默认 $n \ge 5$），直接输出 **Top 1–2 黄金组合** 与 **Top 1 高雷区组合**，并标明真实 `k/n` 与置信度档位（高 $\ge 15$ / 中 $5\text{–}14$ / 偏少 $<5$）。

### 3.3 模块 3：干净资料对照组隐性差异（回答「同样干净，区别到底在哪？」）

- **子集切分**：筛选出已经做对所有基础攻略的「干净子集」（`proxy_used === false` 且 `geo_match === "full_match"` 且 `card_type ∈ {credit, debit}`）。
- **时间分层剥离混淆（Mantel-Haenszel 思路）**：按“同周”或“同风控水位（放水期 vs 非放水期）”分层，只在**同一层内部**对比不同 `card_issuer`、`card_brand`、`home_region`、`email_type` 的过审率差并加权汇总，彻底避免“某张卡只是刚好赶上放水周”的时间混淆。
- **IV（信息价值）排行 + 预授权阶段诊断**：计算各隐性特征的 IV 值并排序（`<0.02` 基本无关、`0.1~0.3` 中等、`>0.3` 强影响），同时统计干净人群里 `no_charge_abc` vs `charged_then_abc` vs `bank_declined` 的占比，直接定位最主要的真实卡点。

### 3.4 冷启动兜底与周/月深度复盘

- **冷启动双阶段**：有效首次注册样本 `< 30` 条（或正/负样本任一方 `< 8` 条）时，`insights.json` 自动标记 `mode: "cold_start"`，前端显性提示「数据积累期」，只如实展示原始分布与样本数，不冒充统计预测；达标后自动切换为 `mode: "data_driven"`。
- **周/月深度复盘（`data/reports.json`）**：每周/每月由 Gemini 定时任务读取最新 `insights.json` + 当期新增案例的 `key_tips` + `events.json`，结合硬统计数字与非结构化社区细节，生成中英双语的周报/月报总结与下期展望。

---

## 4. 第四部分：可视化布局、中英双语（i18n）与实用外链

### 4.1 视觉基调与克制边界
- **延续并升级现有 `transitions.dev` 极简工作室风格**：保持克制的黑白灰主色阶 + 高辨识度语义点缀色（绿=放水/高匹配、琥珀=常态/观察、红=收紧/雷区），指标层级清晰，打开首页 5 秒内一眼看懂。
- **适度炫酷的交互质感**：保留平滑 Tab 指示条、数字翻滚微动效、图表悬停联动提示与事件锚点高亮，确保动效服务于信息阅读而不喧宾夺主、不遮挡首屏。
- **做减法**：**彻底移除内置新手教程与风控自检清单**，把宝贵的页面空间全部留给规律洞察、复盘与实用入口。

### 4.2 页面架构（3 个核心 Tab + 实用工具与攻略外链区）

#### Tab 1：「规律总览 / Overview」（默认首页，4 块纵向排布）
1. **顶部「放水雷达 & 本周信号条」**（对应模块 1）
   - 左侧高亮状态徽章（疑似放水 / 常态 / 收紧，冷启动期显示「数据积累期 · 已收录 N 条」），附近 7 天 vs 30 天基线变化。
   - 右侧展示最新 1 期周报的 1 句话核心展望，点击直达 Tab 2 完整复盘。
2. **「Top 1–2 黄金组合 + Top 1 高雷区」三联卡片**（对应模块 2）
   - 并排 3 张信息卡（2 推荐 + 1 避坑）：每张清晰展示配置标签、贝叶斯平滑胜率、真实样本 `k/n` 与最近成功时间；样本 `< 5` 自动灰显降噪。
3. **「过审走势 × Oracle 外部事件锚点」主图**（对应模块 1 + Event Study）
   - 支持一键切换 `按日 / 按周 / 按月`；柱状图展示过审 vs 拒审数，叠加平滑通过率折线。
   - 横轴直接标注 `data/events.json` 的垂直虚线锚点（财报、配额变动、免费认证等），悬停即浮现该事件前后 14 天的通过率跳变对比。
4. **「干净资料对照组：隐性差异拆解」双栏区**（对应模块 3）
   - 明确标注统计口径：`仅统计直连 + 三地一致 + 实体卡（已按时间窗口剥离放水期混淆）`。
   - 左栏为隐性因素影响力排行（IV Bar）；右栏支持切换 `发卡行对比` / `主区域对比` / `预授权拦截阶段（未扣款ABC vs 扣款后ABC vs 银行拒付）`。

#### Tab 2：「周报 / 月报复盘 / Reports」（对应 `data/reports.json` + 周期检验）
- 顶部展示极简**日历周期检验条**（周内 Mon–Sun + 月内上/中/下旬），直接标明卡方检验是否显著。
- 下方按时间倒序展示每周/每月复盘卡片（含当期核心数据变化、社区 `key_tips` 提炼的新动向、关联外部事件、下期展望）。

#### Tab 3：「可验证案例库 / Cases」（对应 `data/cases.json`）
- 在现有筛选表格基础上，升级新增按 **发卡行（`card_issuer`）**、**三地一致（`geo_match`）**、**预授权阶段（`preauth_status`）** 筛选，并提供 **「仅看干净资料」** 与 **「仅看高完整度」** 快捷开关。
- 点击行展开原帖摘要与 `key_tips`，保留直达原帖 `source_url` 链接，确保每一项统计结论可溯源核查。

#### 底部 / 侧边「实用工具与高质攻略外链区」（友情链接，配置化维护）
- 独立维护在 `config/resources.json`（支持中英双语标题与简介，随时增删不改代码），分为两类入口卡片：
  - **环境与网络检测工具**：首批收录 [who.1ms.dog IP/环境检测](https://who.1ms.dog/zh-cn/) 等高频实用工具；
  - **社区高质实战攻略**：收录 Linux.do 等社区经过验证的高赞实战攻略原帖直达链接，替代冗长的内置教程。

### 4.3 中 / 英双语自动切换（i18n）设计
- **自动检测 + 手动覆盖**：
  - 首次访问读取浏览器语言 `navigator.languages?.[0] || navigator.language`：`zh` 开头自动渲染中文（`zh-CN`），其余自动渲染英文（`en`）；
  - 顶栏右侧提供极简 `中 / EN` 切换胶囊，用户手动切换后持久化至 `localStorage`，覆盖浏览器默认设置；切换时同步更新 `<html lang="...">` 与页面 `<title>`。
- **双语覆盖范围**：
  - 静态 UI 文案、导航与按钮：内置轻量字典 `public/js/i18n.js`（零第三方 i18n 库）；
  - 动态字段标签：所有枚举值、发卡行、区域名均通过 `taxonomy.json` 提供 `label_zh` / `label_en` 映射；
  - 图表与动态文案：走势图坐标、事件锚点（`title_zh` / `title_en`）、周/月报摘要（`summary_zh` / `summary_en`）随语言实时联动切换。

### 4.4 2 → 3 → 4 全链路映射总表

| 第 2 步数据/配置 | 第 3 步计算产出 | 第 4 步前端对应板块 |
| --- | --- | --- |
| `data/cases.json` | CUSUM 放水状态、贝叶斯黄金组合、分层对照 IV → `insights.json` | Tab 1「放水雷达」「黄金组合三联卡」「干净资料隐性差异」 |
| `data/events.json` | Event Study 前后 14 天跳变 → `insights.json` | Tab 1「过审走势 × 外部事件锚点」主图 |
| `data/reports.json` | Gemini 周/月深度复盘 + 日历周期检验 | Tab 2「周报/月报复盘」+ Tab 1 顶部 1 句展望 |
| `data/cases.json` | 自动完整度 `completeness` + 字典归一 | Tab 3「可验证案例库」筛选与原帖溯源表 |
| `config/resources.json` | 静态配置直出 | 实用工具（`who.1ms.dog` 等）与高质攻略友情链接区 |

---

## 5. 建议实施路线图（评审通过后分步落地）

1. **Phase 1（数据底座与词典）**：新增 `config/keywords.json`、`config/taxonomy.json`、`config/resources.json`，升级 `data/schema.json`，初始化 `data/inbox.json`、`data/events.json`、`data/reports.json`；同步更新现有 Gemini 定时任务。
2. **Phase 2（Workers 高频采集与事件轨）**：在 `src/worker.js` 与 `wrangler.toml` 中接入 Cloudflare Workers Cron Trigger（30 分钟蹲守 2 个 TG 频道 + 每日 1 次 Exa Lite 搜公开事件）。
3. **Phase 3（纯 JS 离线分析引擎）**：实现 `scripts/build-insights.mjs`（CUSUM、Event Study、贝叶斯黄金组合、干净资料分层对照、冷启动双阶段），接入构建流程自动产出 `public/data/insights.json`，并配置周/月复盘定时任务。
4. **Phase 4（双语前端与外链升级）**：按第 4 部分重构 3-Tab 布局、移除内置教程与自检清单、接入中/英双语自动切换（`i18n`）与实用工具/攻略外链区。
