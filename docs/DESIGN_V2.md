# Oracle Free Tracker V2 架构与优化设计文档

> **状态**：设计评审中（仅文档 PR，尚未修改业务代码与定时任务）  
> **目标**：在不引入数据库、不消耗私有仓库 GitHub Actions 额度、不增加运维负担的前提下，将 Oracle Free Tracker 升级为「高纯度采集 → 抗幻觉结构化 → 离线统计建模 + 外部事件检验 → 双语极简可视化」的闭环看板。

---

## 0. 总体架构与免费资源预算

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    Cloudflare Workers Free（单一 Worker）                │
│                                                                         │
│  [单一 Cron Trigger: */30 * * * *]（仅占全账号 5 个免费名额中的 1 个）    │
│    ├─ 每 30 分钟：fetch t.me/s/linux_do_channel & t.me/s/nodeseekc      │
│    │              (?before= 游标分页 + config/keywords.json 正则预筛)    │
│    │              └─ 写入 INBOX_KV (key: inbox:posts / cursor:tg)       │
│    └─ 每日固定整点（如 06:00 UTC）：调用 Exa Search Lite                 │
│                   (使用 CF 加密 Secret: env.EXA_API_KEY)                 │
│                   └─ 写入 INBOX_KV (key: inbox:events)                  │
│                                                                         │
│  [只读端点 GET /api/inbox] ◄── 供 Gemini 定时任务拉取待加工候选（7 天滚动） │
│  [静态站点托管] ◄── 部署 GitHub 仓库前端与 public/data/insights.json      │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     Gemini 定时任务（不需 Worker 配 GITHUB_TOKEN）        │
│                                                                         │
│  1. 日常同步（2–3 次/天）：                                              │
│     读取 /api/inbox + 低频搜索 5 核心源/2 可选源                         │
│     → 按 data/schema.json 抽取 & config/taxonomy.json 归一              │
│     → 提交 data/cases.json & 去噪后的 data/events.json 到 GitHub        │
│  2. 周报/月报复盘（每周/每月 1 次）：                                    │
│     读取 public/data/insights.json + 当期 key_tips + data/events.json   │
│     → 生成中英双语深度复盘，提交 data/reports.json                       │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                   构建期离线分析（零依赖纯 Node.js）                      │
│                                                                         │
│  scripts/build-insights.mjs                                             │
│    ├─ CUSUM 放水雷达 + Event Study 外部事件检验 + 卡方周期复盘           │
│    ├─ 90 天衰减 + 经验贝叶斯 Top 1–2 黄金组合 & Top 1 高雷区             │
│    └─ 干净资料时间分层对照（Mantel-Haenszel 思路 + IV 排序 + 预授权诊断） │
│    └─ 输出 public/data/insights.json → 双语前端看板展示                  │
└─────────────────────────────────────────────────────────────────────────┘
```

### Cloudflare Free 免费额度核算（与同账号已有游戏项目共存）

| 资源项 | Cloudflare Free 限额 | 本项目预估消耗 | 结论 |
| --- | --- | --- | --- |
| Workers 请求数 | 100,000 次/天 | Cron 48 次/天 + `/api/inbox` 2–3 次/天 + 静态访客 | 极低，余量充足 |
| Workers CPU 时间 | 10 ms/次 | HTML 文本正则预筛约 1–3 ms/次 | 安全在限额内 |
| Cron Triggers | 5 个/账号 | **仅占 1 个**（`*/30 * * * *` 复用） | 为同账号其他项目留足 4 个名额 |
| Workers KV (`INBOX_KV`) | 读 100,000 次/天；写 1,000 次/天 | 写约 **10–20 次/天**（仅命中候选或推进游标时写入，按 7 天滚动裁剪） | 远低于免费上限（<2%） |
| 密钥安全 | Workers Secrets（生产环境加密） | 仅配置 `EXA_API_KEY`，**无需配置 `GITHUB_TOKEN`**，严禁写入 Git | 零泄漏风险、零 Git 脏提交 |
| Exa API 费用 | Pay-as-you-go（Search Lite $4/1k） | 每日 1 次（~3 次查询）≈ 90 次/月 ≈ **$0.36/月** | 极低成本 |

---

## 1. 第一部分：采集渠道、频次与同源词库

### 1.1 已实测验证的采集渠道清单

#### 核心 5 渠道（主力高信噪比）
1. **NodeSeek**：`site:nodeseek.com/post-`（Gemini 定时检索）+ `https://t.me/s/nodeseekc`（Worker 每 30 分钟抓取）
2. **Linux.do（通过官方 Telegram 频道）**：`https://t.me/s/linux_do_channel`（Worker 每 30 分钟抓取；直接访问 `linux.do` 与 `site:linux.do` 已验证被拦截，故以 TG 频道作为唯一稳定入口）
3. **Oracle Cloud Customer Connect**：`site:community.oracle.com/customerconnect`（高纯度负样本与 ABC 拒审反馈来源，平衡社区幸存者偏差）
4. **Reddit**：`site:reddit.com/r/oraclecloud`（英文区正/负样本、海外卡段与预授权细节）
5. **LowEndTalk**：`site:lowendtalk.com`（海外主机玩家过审/封号一手讨论）

#### 可选 2 低频渠道（补充覆盖）
6. **V2EX**：仅限 `site:v2ex.com` 搜索（`v2ex.com/index.xml` 不可直连）
7. **掘金（Juejin）**：`site:juejin.cn`，必须叠加严格排除词过滤 SEO 教程水文，仅保留含日期与实际过审/拒审过程的复盘帖

#### 明确清理的死源与低信噪比源
- `t.me/s/OracleCloudNews`（网页预览已锁死，仅返回 `"Please open Telegram to view this post"`）
- 直连 `linux.do`（`/latest.rss`、`/latest.json`、`site:linux.do`）
- `rss.nodeseek.com`、`v2ex.com/index.xml`
- `hostloc.com`、`uscardforum.com`、`forums.oracle.com`、GitHub OCI 抢机脚本 Issues、百度贴吧、吾爱破解、恩山、博客园、OzBargain

### 1.2 单一 Cron Trigger + Cloudflare Free KV (`INBOX_KV`) 暂存机制

在 `wrangler.toml` 中绑定一个 KV 命名空间 `INBOX_KV` 和单一 Cron Trigger `*/30 * * * *`：

1. **每 30 分钟（TG 增量蹲守）**：
   - 从 `INBOX_KV` 读取 `cursor:tg`（记录两个频道上次抓取到的最新消息 ID）。
   - `fetch` `https://t.me/s/linux_do_channel` 与 `https://t.me/s/nodeseekc`（必要时通过 `?before=<id>` 补抓上一页）。
   - 使用 `config/keywords.json` 的正则规则做轻量预筛（命中实体+动作词，且不命中排除词）。
   - 仅当存在新增候选帖时，合并去重并裁剪超过 7 天的旧条目，写回 `INBOX_KV` 的 `inbox:posts`（减少无效写入）。
2. **每日固定整点（Exa 外部事件采集）**：
   - 在同一个 `scheduled()` 处理器中判断 `date.getUTCHours() === 6 && date.getUTCMinutes() < 30`（每日执行 1 次）。
   - 使用加密环境变量 `env.EXA_API_KEY` 调用 Exa Search Lite，检索过去 24–72 小时内 Oracle 官方财报、OCI 区域扩张、Always Free 政策变更与促销新闻。
   - 写入 `INBOX_KV` 的 `inbox:events`（保留最近 14 天滚动窗口）。
3. **只读交接端点（`GET /api/inbox`）**：
   - Worker 暴露 `/api/inbox`，返回 `inbox:posts` 与 `inbox:events` 的脱敏 JSON（仅包含标题、链接、发布时间、命中关键词与正文摘要）。
   - Gemini 定时任务拉取 `/api/inbox` 后完成结构化抽取，并将结果直接提交到 GitHub 仓库的 `data/cases.json` 与 `data/events.json`。**Worker 全程不持有 `GITHUB_TOKEN`，不向 GitHub 发起写操作，彻底避免每 30 分钟污染 Git 提交历史。**

### 1.3 同源词库（`config/keywords.json`）

- 统一维护一份词库，供 Worker 正则预筛与 Gemini 搜索查询共同消费：
  - **实体词**：`甲骨文`、`龟壳`、`OCI`、`Oracle Cloud`、`Oracle Free`、`Always Free`（**移除 `A1.Flex`**，避免混入大量已注册后的 ARM 抢机脚本帖）。
  - **正/负样本成对动作词**：正样本（`注册成功`、`过审`、`下号`、`秒过`、`放水`、`approved`、`signed up`）与负样本（`ABC`、`拒审`、`Transaction declined`、`无法完成注册`、`卡验证失败`、`declined`）配对检索，避免只采到成功案例。
  - **噪声排除词**：`保活`、`抢鸡`、`脚本`、`刷ARM`、`升级教程`、`出号`、`收号`、`代注册`。
  - **正则匹配规范**：Worker 编译词库时统一启用 **`/i` 标志（大小写不敏感）**，覆盖 `abc`/`ABC`、`oci`/`OCI`、`刷arm` 等所有大小写变体；对短纯英文缩写（如 `ABC`、`OCI`）自动包裹**英文边界约束** `(?<![a-z0-9])<term>(?![a-z0-9])`，既兼容中文混排（如「被abc了」「龟壳oci秒abc」），又避免误伤 `social`、`associate` 或随机 URL/哈希串。

---

## 2. 第二部分：信息加工与数据结构（Schema & 抗幻觉机制）

### 2.1 加工管线职责划分
- **初版策略**：不拆分多套抽取流水线，统一由现有 Gemini 定时任务（每日 2–3 次）读取 `/api/inbox` 并补查低频论坛，完成案例去重、字段抽取、多轮尝试拆分与事件去噪，写回 GitHub。

### 2.2 案例数据结构升级（`data/schema.json` & `data/cases.json`）

完整保留现有 19 个字段，新增 **5 个高信号结构化字段** + **1 个脚本自动计算的完整度字段**：

| 新增字段 | 类型 / 枚举约束 | 设计目的 |
| --- | --- | --- |
| `geo_match` | 强枚举：`full_match` / `partial` / `mismatch` / `unknown` | 精准刻画「IP 归属地、账单地址、发卡行国家」三者一致性，作为干净资料对照组的核心过滤条件 |
| `card_issuer` | 词典归一字符串（如 `cmb`、`boc`、`icbc`、`wise`、`chase`、`other`、`unknown`） | 区分国内主流银行与海外/虚拟卡发卡行，定位高通过率与高拒付卡段 |
| `email_type` | 词典归一字符串：`qq` / `163` / `gmail` / `outlook` / `icloud` / `custom` / `edu` / `other` / `unknown` | 显式拆分国内常用邮箱（QQ/163）与国际/自定义域名邮箱，检验邮箱维度是否存在隐性风控差异 |
| `preauth_status` | 强枚举：`passed_refunded` / `charged_then_abc` / `no_charge_abc` / `bank_declined` / `unknown` | 区分「银行侧拒付」与「Oracle 扣预授权后仍 ABC 风控拒审」，直接定位卡点 |
| `failure_stage` | 强枚举：`none` / `email_or_form` / `card_verify` / `final_abc` / `unknown` | 精确标注失败发生在邮箱/表单、绑卡验证还是最终 ABC 审核环节 |
| `completeness` | 整数 `0–7`（构建脚本自动计算，不交由 LLM 填写） | 统计关键建模字段非 `unknown` 的个数，供前端筛选高可信度案例与加权参考 |

### 2.3 抗幻觉与数据清洗规则
1. **词典归一（`config/taxonomy.json`）**：LLM 严格只抽取帖子原文明确提及的字面值，未提及必须填 `unknown`，严禁脑补；归一化脚本将别名映射为标准码（如「招行 Visa 全币种」→ `cmb`），未命中词典的新词自动归入 `other` 并输出 `[NEW_TERM]` 日志提醒人工增补。
2. **多轮尝试拆分**：同一帖内包含多次注册尝试（如「第一张卡 ABC，换招行卡过了」）必须拆分为 `#1`、`#2` 独立案例，避免结果标签互相污染。
3. **升级 PAYG 隔离**：将已有账号升级 PAYG（`upgraded_payg`）与新号首次注册（Always Free 初审）严格隔离，不混入初审通过率建模。

### 2.4 外部事件表（`data/events.json`）

```json
{
  "id": "evt-2026-q3-earnings",
  "date": "2026-03-10",
  "type": "earnings_quarter",
  "title_zh": "Oracle FY26 Q3 财报发布",
  "title_en": "Oracle FY26 Q3 Earnings Release",
  "summary_zh": "OCI 云基础设施收入同比增长，关注前后两周新号过审波动。",
  "summary_en": "OCI revenue growth reported; tracking ±14d signup approval shift.",
  "source_url": "https://investor.oracle.com/..."
}
```
支持 4 类标准事件枚举：`earnings_quarter`（财报季）、`policy_change`（风控/免费政策变动）、`region_expansion`（新区域/机房扩容）、`promo_campaign`（官方活动/促销）。

---

## 3. 第三部分：分析方法论与离线预计算模型

由零外部依赖的纯 Node.js 脚本 `scripts/build-insights.mjs` 在构建期离线运行，读取 `data/cases.json` 与 `data/events.json`，输出 `public/data/insights.json`。

### 3.1 模块一：放水雷达 + 外部事件检验 + 周期复盘
- **CUSUM 变点检测（放水雷达）**：基于历史基线通过率计算上下累计和（CUSUM），将当前窗口判定为 `surge`（疑似放水）、`normal`（常态）或 `tight`（明显收紧），并输出置信说明与当前样本量。
- **Event Study / 间断时间序列（外部事件检验）**：以 `data/events.json` 中的事件日期为 $t_0$，对比 $[t_0-14, t_0-1]$ 与 $[t_0, t_0+14]$ 两个窗口的通过率水平偏移（Level Shift）及 Fisher 精确检验/双比例检验显著性，验证「放水/收紧」是否与财报、扩容或政策变动存在统计关联。
- **日历周期检验**：当有效数据跨度 $\ge 60$ 天时，执行卡方检验评估「月初/月末、季度末、工作日/周末」是否存在显著周期性差异；不足 60 天时标注「数据积累中」。

### 3.2 模块二：Top 1–2 黄金组合 + Top 1 高雷区
- **90 天半衰期时间衰减**：为每条历史案例赋予权重 $w_i = 0.5^{\Delta t_i / 90}$，确保近期风控策略变化占据更高话语权。
- **经验贝叶斯平滑（Empirical Bayes Shrinkage）**：对 2–3 维特征组合（如 `card_issuer × geo_match × email_type` 或 `region × card_type`）使用先验强度 $m = 6$ 向全局通过率收缩，防止「2 过 2 = 100%」的小样本假象霸榜。
- **置信分级展示**：有效加权/原始样本量 $\ge 15$ 标为「高置信」，`5–14` 标为「中置信」，`< 5` 标为「低置信（灰显折叠）」。仅突出展示 Top 1–2 黄金组合与 Top 1 高雷区，拒绝信息过载。

### 3.3 模块三：干净资料对照组隐性差异
- **对照组过滤**：严格限定 `proxy_used === false && geo_match === "full_match" && card_type ∈ {credit, debit}`，剥离「明显违规/代理/资料不匹配」导致的噪声。
- **时间分层去混杂（Mantel-Haenszel 思路）**：按时间窗口或放水/常态/收紧状态分层后再比较各特征的通过率差异，避免把「恰好在放水期提交的某发卡行」误判为该卡自带优势。
- **IV（Information Value）排序 + 预授权诊断**：计算 `card_issuer`、`email_type`、`region` 等维度的信息价值（IV）并排序，同时统计对照组内的 `preauth_status` 分布，直观揭示「扣款后仍 ABC」与「银行直接拒付」的占比。

### 3.4 冷启动保护与周报/月报深度复盘
- **冷启动双阶段（Cold-Start Guard）**：当有效初审案例 `< 30` 或正/负样本任一侧 `< 8` 时，`insights.json` 自动切换为 `mode: "cold_start"`，隐藏易误导的统计显著性结论，改为展示原始分布与样本积累进度条。
- **周报/月报复盘（`data/reports.json`）**：每周/每月由 Gemini 定时任务读取最新的 `insights.json`、当期高完整度案例的 `key_tips` 以及 `events.json`，结合统计结果撰写中英双语复盘结论（`summary_zh` / `summary_en`、`outlook_zh` / `outlook_en`），写入 `data/reports.json` 归档。

---

## 4. 第四部分：双语可视化展示与实用外链

### 4.1 设计原则与减法
- **视觉风格**：延续现有 `transitions.dev` 极简工作室美学（高对比排版、克制留白、细腻动效与清晰数据层级），在保证「一眼看懂」的前提下提升图表与卡片的交互质感。
- **明确移除**：彻底删除内置注册教程与交互式自检清单，聚焦「数据洞察 + 可验证案例 + 高质量外链」。

### 4.2 三大核心 Tab 信息架构

1. **Tab 1：规律总览 / Overview**
   - **顶部状态条**：放水雷达状态徽章（`surge` / `normal` / `tight`）+ 最新一周复盘一句话展望。
   - **三联核心卡**：Top 1–2 黄金组合卡 + Top 1 高雷区卡（附置信度标签、衰减后通过率与样本量）。
   - **主图表区**：过审率时间走势图 × 外部事件锚点（点击事件节点展开财报/政策/扩容摘要及 ±14 天过审偏移）。
   - **双栏诊断区**：左栏「干净资料隐性差异（IV 排序 + 时间分层对比）」，右栏「预授权与失败阶段漏斗诊断（`preauth_status` / `failure_stage`）」。
2. **Tab 2：周报/月报复盘 / Reports**
   - **顶部周期条**：日历周期检验结果（月初/月末、季度末、周末效应；未满 60 天显示积累进度）。
   - **复盘归档流**：按时间倒序展示周报与月报卡片（基于 `data/reports.json`，含关键变化、外部事件归因与下周期观察点）。
3. **Tab 3：可验证案例库 / Cases**
   - **高信号筛选栏**：支持按结果（通过/ABC）、`card_issuer`、`geo_match`、`preauth_status` 筛选，并提供「仅看干净资料」「高完整度（`completeness >= 5`）」快捷开关。
   - **可追溯列表**：每条案例附带原始帖链接与来源标签，确保所有统计结论可人工核验。

### 4.3 实用工具与高质量攻略外链（`config/resources.json`）
- 在页面页脚或独立轻量抽屉/卡片区提供精选外链，配置文件化便于随时增删：
  - **实用检测工具**：如 [Who.1ms.dog（IP/环境检测）](https://who.1ms.dog/zh-cn/) 等高频实用工具。
  - **社区高质量攻略**：精选 Linux.do 等社区高赞实测攻略帖链接。

### 4.4 中英双语自动切换（i18n）
- **自动检测**：首次访问读取 `navigator.languages` / `navigator.language`（命中 `zh*` 默认展示中文，其余默认英文）。
- **手动覆盖与记忆**：顶部导航栏提供简洁 `中 / EN` 切换按钮，选择结果持久化至 `localStorage`。
- **全链路翻译**：覆盖 UI 静态文案、词典枚举标签（`config/taxonomy.json` 中英映射）、图表坐标与提示文案、外部事件标题/摘要（`title_zh`/`title_en`）以及周月报内容（`summary_zh`/`summary_en`）。

---

## 5. 分阶段实施路线图（PR 拆分计划）

> 待本设计文档评审通过后，按以下 4 个独立 PR 逐步落地，每步均可独立验证回滚：

- **Phase 1（配置与数据底座 PR）**：升级 `data/schema.json`，新增 `config/keywords.json`、`config/taxonomy.json`、`config/resources.json`，初始化 `data/events.json` 与 `data/reports.json`，并编写零依赖数据校验脚本。
- **Phase 2（Cloudflare Worker 单一 Cron + Free KV 采集 PR）**：在 `wrangler.toml` 绑定 `INBOX_KV` 与单一 `*/30 * * * *` Cron Trigger，实现 TG 增量预筛、每日固定整点 Exa 事件抓取（读取加密 Secret `EXA_API_KEY`）以及只读 `/api/inbox` 端点。
- **Phase 3（离线分析引擎 + 定时任务升级 PR）**：实现 `scripts/build-insights.mjs`（CUSUM + Event Study + 衰减贝叶斯 + 时间分层对照 + 冷启动保护），并在确认后更新 Gemini 日常同步与周/月复盘定时任务。
- **Phase 4（双语前端可视化升级 PR）**：落地 3-Tab 极简质感界面、外部事件锚点图表、`config/resources.json` 外链区、中/英自动与手动切换，并移除旧版内置教程与自检清单。
