<div align="center">

<img src="./docs/logo.svg" alt="NoABC Logo" width="68" height="68" />

# NoABC · 今天龟壳好撬吗？

**Oracle Cloud Always Free 真实过审记录与风控规律看板**  
*Real-world community signup telemetry, empirical checks & monthly waves for Oracle Cloud Free Tier*

<p>
  <a href="https://oci.ac88679.gv.uy/"><strong>🌐 在线访问 Live Site ↗</strong></a> ·
  <a href="./README.md"><strong>简体中文</strong></a> ·
  <a href="./README.en.md">English</a>
</p>

<p>
  <a href="https://oci.ac88679.gv.uy/"><img src="https://img.shields.io/badge/demo-oci.ac88679.gv.uy-15803d?style=flat-square" alt="Live Site" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-0d0d0d?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/Cloudflare_Workers-Free_Tier-f38020?style=flat-square&logo=cloudflareworkers&logoColor=white" alt="Cloudflare Workers Free" />
  <img src="https://img.shields.io/badge/runtime_deps-0-15803d?style=flat-square" alt="Zero Runtime Dependencies" />
  <img src="https://img.shields.io/badge/i18n-中文_%2F_EN-52525b?style=flat-square" alt="Bilingual ZH / EN" />
  <img src="https://img.shields.io/badge/data-420%2B_cases_%2B_125%2B_VM_logs-0d0d0d?style=flat-square" alt="Verified Cases" />
</p>

</div>

---

## 这是什么？

都说甲骨文（Oracle Cloud）永久免费云「撬龟壳」全看玄学——**NoABC** 长期整理 NodeSeek、Linux.do、V2EX、NodeLoc、LowEndTalk 与 Oracle 官方社区的真实下号与 ABC 报错反馈，把零散的帖子沉淀为可核验、可回溯的结构化数据，直接回答三个问题：

- **今天好不好过**：含评论区跟风修正的真实过审率体感、主帖/跟风双口径对照与月度波段
- **怎么配更稳**：基于真实样本（叠加楼主自回与截图识别补全）自动计算高胜率组合、热门银行、推荐时段与冷却节奏
- **号下来好不好开机**：汇总各区域免费号与升级按量付费（PAYG）开 ARM（A1）和 AMD（1C1G）的实测情况，避免过审选到无货区
- **哪些说法是玄学**：把统计检验无显著差异的社区传言折叠祛魅，并用近 60 天新数据持续对照老规律是否变盘

---

## 核心特性

- **🎯 首屏实测推荐 Bento**：实时按样本量与通过率自动推算首选组合、热门银行、北京时间建议时段与冷却节奏，一键滑块切换「高胜率配置 / 避坑提醒」，点胶囊直接筛选对应原帖；6 项无明显差别的社区传言折叠在底部单行手风琴中。
- **💬 评论区跟风修正 + 免费截图识别**：Cloudflare Worker 延迟 2 小时拉取热帖前 20 楼评论与截图，调用 Workers AI 免费 `gemma-4-26b-a4b-it` 自动合并楼主后续回复、识别控制台/银行卡/抢机截图，并对跟风尝试做同人 24h 去重后输出更真实的双口径过审率。
- **🖥️ 各区开机实测视图**：独立追踪过审后开 ARM（A1.Flex）与 AMD（1C1G）的真实反馈，用「免费号 vs 升级按量」对比横栏 + 热门地区卡片网格（冷门区折叠为底部筛选标签）直观展示各区有没有机器，并与总览热门过审地区一键联动。
- **📈 月度波段 × Oracle 官方事件**：按月展示过审松紧，并挂接 Oracle 财报与 Always Free 政策调整节点，周/月复盘采用左正文分段 + 右侧「下期关注」双栏排版。
- **⚡ 全程零费用自动化**：Cloudflare Workers Free（单一 Cron + KV + Workers AI 每日 10,000 免费 Neurons）负责抓取、看图与结构化预抽；Public 免费 GitHub Actions 每 4 小时自动合库校验（0 大模型消耗）；外部 Gemini 仅保留每周/每月 1 次复盘总结。

---

## 系统架构

<p align="center">
  <img src="./docs/architecture-zh.jpg" alt="NoABC V2.3 系统架构图（Cloudflare Workers Free + Workers AI + GitHub Actions）" width="100%" />
</p>

- **边缘采集与免费多模态抽取（Cloudflare Workers Free + Workers AI）**：单一 Cron（每 30 分钟）双轨扫描 Telegram 频道（注册帖 + 开机帖，自动拦截交易倒号、测速留档与封号运维噪音），每日早晚（北京时间 10:00 / 22:00，即 02:00 & 14:00 UTC）用 Exa 补扫 Linux.do / NodeSeek 隐性正文帖及 V2EX / NodeLoc / Reddit `r/oraclecloud` / LowEndTalk，并在 10:00 BJT 顺带抓取 Oracle 官方动态；发帖满 2 小时后调 Exa `/contents` 拉取前 20 楼评论与过滤后截图，调用免费 `@cf/google/gemma-4-26b-a4b-it`（`enable_thinking: false`）完成楼主自回补全、跟风去重、截图硬信息提取与开机/官方事件抽取，标准草稿存入 `INBOX_KV` 并通过 `/api/inbox?drafts=1` 暴露。
- **全自动合库与复盘分工**：
  - **日常自动合库（Gemini 轻量定时 + `/api/pending-drafts`，0 AI 抽取）**：Worker 边缘端已完成去重、乌龙过滤与按日分片分组并通过 `/api/pending-drafts` 暴露；外部轻量定时任务（北京时间 06:15–22:15 每 2 小时一次）仅需读取该接口，有新草稿时通过 GitHub 文件接口写入当日小分片 `data/cases/YYYY-MM-DD.json`、`data/provisions/YYYY-MM-DD.json` 或 `data/events.json` 并推送 `main`（无新数据时立即退出），随后自动触发 Cloudflare Workers Builds 全量校验并上线。
  - **周/月复盘（Gemini Agent 定时任务）**：读取离线构建好的 `insights.json`（双口径过审率、月度波段、官方事件与各区开机小结），撰写中英双语复盘提交 `data/reports.json`。
- **构建与安全边界**：GitHub 仓库作为唯一真源，提交后自动触发 `npm run build` 离线合并分片并部署边缘静态站点（0 Worker 请求消耗）；Worker 全程不持有 `GITHUB_TOKEN`，`POST /api/likes` 启用同源 `Origin` 校验与单 IP 冷却节流。

---

## 2026 历史实证概览

基于 2025.07–2026.12 跨中英文社区真实一手样本与 18 组「同人先败后成」配对对照（实时数字随每日新案例自动更新）：

| 维度 | 实证结论 | 关键参考 |
| --- | --- | --- |
| **失败后冷却** | ✅ 强信号 | 冷却 1 天以上重试通过率显著高于 24 小时内连刷（约 81% vs 36%） |
| **网络环境** | ✅ 强信号 | 关闭代理本地直连（~82%）明显优于挂代理（~55%）；直连 + 实体信用卡达 ~94% |
| **三地一致** | ✅ 强信号 | IP 归属地、账单地址、发卡国一致（~81%）明显优于不一致（~45%） |
| **申请时段（北京时间）** | 🔍 持续追踪 | 实时帖中 `08:00–13:59` 偏低（~35%），`14:00–次日 01:59` 较高（~60%） |
| **高频踩坑卡** | ⚠️ 明确雷区 | 大陆地址开户的香港汇丰蓝狮子卡因 AVS 账单地址校验不符极易卡死验卡 |
| **过审后各区开机** | 🖥️ 强反差 | 125+ 条开机实测显示免费账号开机率仅 ~21%，升级按量付费（PAYG，不超免费额度不扣费）升至 ~72%；东京/大阪/圣何塞免费号基本没机器 |
| **未见明显差别的说法** | 🧊 已祛魅 | 分钟/整点（`p=0.30`）、月初月末（`p=0.93`）、手机流量 vs 宽带（`p=0.92`）、卡组织（`p=0.86`）、强制无痕（`p=0.18`） |

---

## Cloudflare Free 免费额度核算

| 资源项 | Cloudflare Free 限额 | 本项目预估消耗 |
| --- | --- | --- |
| Workers 请求数 | 100,000 次/天 | Cron 48 次/天 + API 轻量请求（静态资源 0 计次） |
| Cron Triggers | 5 个/账号 | **仅占 1 个**（`*/30 * * * *` 复用 TG 抓取、延迟富化与早晚 10:00/22:00 BJT Exa 检索） |
| Workers AI | 10,000 Neurons/天 | Gemma 4 关思考：看图 ~9 / 抽全楼 ~26 Neurons，日耗 `< 800`（`< 8%`） |
| Workers KV | 读 100,000 / 写 1,000 次/天 | 约 20–40 次写/天（`< 4%` 免费额度） |
| 自动合库 | 0 Actions 依赖 | Worker `/api/pending-drafts` 预处理 + Gemini 定时直接提交当日小分片至 GitHub |
| 数据库成本 | — | **\$0**（纯 Git 分片 JSON + 构建期离线计算） |

---

## 快速开始与自部署

### 1. 本地运行与校验

环境要求：**Node.js >= 20**（零外部生产依赖）。

```bash
# 克隆仓库
git clone https://github.com/ac88679/oracle-free-tracker.git
cd oracle-free-tracker

# 合并分片数据、词典归一并离线生成 public/data/insights.json
npm run build

# 校验数据结构、离线统计与脚本语法（不写入产物）
npm run check

# 本地启动 Cloudflare Worker 预览（需安装 devDependencies）
npm install
npm run dev
```

### 2. Fork 并部署到 Cloudflare Workers Free

1. **Fork 本仓库**，并在本地或 Cloudflare 创建自己的 KV 命名空间：
   ```bash
   npx wrangler kv namespace create INBOX_KV
   ```
2. 将生成的 KV ID 填入 [`wrangler.toml`](./wrangler.toml) 中的 `id` 与 `preview_id`（可按需修改顶部的 `name`）。
3. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → 连接你 Fork 的仓库：
   - **Build command**: `npm run build`
   - **Deploy command**: `npx wrangler deploy`
4. *（推荐）* 在 Worker Settings → **Variables and Secrets** 添加加密 Secret `EXA_API_KEY`，即可自动启用延迟全楼评论/截图富化（配合 `wrangler.toml` 内置的免费 `[ai] binding = "AI"`）以及早晚（02:00 & 14:00 UTC）的社区正文兜底与 Oracle 官方动态抓取。

---

## API 接口一览

| 接口 | 方法 | 说明 |
| --- | --- | --- |
| `/api/health` | `GET` | 服务版本、KV 绑定与 Secret 就绪状态检查 |
| `/api/cases` | `GET` | 返回合并去重后的全部结构化案例（从静态 Assets 读取） |
| `/api/cases?ids=1&days=60` | `GET` | 轻量去重索引，仅返回近 N 天的 `id / source_url / posted_at / sample_tier / completeness` |
| `/api/provisions` | `GET` | 返回各区开机与抢机实测记录（支持 `?ids=1&days=N`） |
| `/api/inbox?pending=1&drafts=1` | `GET` | 返回 KV 暂存候选帖、事件及 Gemma 4 已抽取的标准草稿，动态标注 `ingested` |
| `/api/likes` | `GET / POST` | 读取或防抖累加「拍龟壳」互动计数（`POST` 限同源 + 单 IP 冷却） |

---

## 目录结构

```text
oracle-free-tracker/
├── .github/workflows/
│   └── sync-inbox.yml         # 每 4 小时拉取 Worker 草稿、校验并自动合库（0 AI）
├── config/
│   ├── keywords.json          # 双轨（注册 + 开机）中英文词库、降噪排除词与 Exa 检索配置
│   ├── taxonomy.json          # 双语枚举标签与发卡行/邮箱别名归一词典
│   └── resources.json         # 总览底部精选实用工具与社区攻略外链
├── data/
│   ├── cases/                 # 按月分片注册案例真源（含主帖与评论区跟风样本）
│   ├── provisions/            # 按月分片过审后各区开机实测真源（ARM / AMD）
│   ├── events.json            # Oracle 官方财报与 Always Free 政策事件表
│   ├── reports.json           # 中英双语周报/月报复盘归档
│   ├── schema.json            # V2.3 注册案例 JSON Schema 规范
│   └── provisions-schema.json # V2.3 各区开机实测 JSON Schema 规范
├── docs/
│   ├── DATA_SCHEMA.md         # 字段定义与双口径/开机统计规范（V2.3）
│   ├── DESIGN_V2.md           # V2.3 系统架构与免费资源演进设计文档
│   ├── architecture-zh.jpg    # 系统架构图（中文，V2.3）
│   ├── architecture-en.jpg    # 系统架构图（英文，V2.3）
│   └── logo.svg               # 项目极简徽标
├── scripts/
│   ├── ingest-drafts.mjs      # 从 /api/inbox?drafts=1 原子回填、去重并合入 data/
│   ├── sync-data.mjs          # 合并去重 cases & provisions 分片、校验归一并输出 public/data/
│   └── build-insights.mjs     # 离线双口径统计、选区开机与风控雷达引擎
├── src/
│   └── worker.js              # Cloudflare Worker（静态托管 + API + 单一 Cron + Gemma 4）
├── public/
│   ├── index.html             # 单页看板入口
│   ├── styles/                # transitions.css / app.css / v2.css 等
│   └── js/                    # app.js / studio-motion.js
├── LICENSE                    # MIT 开源协议
├── wrangler.toml              # Worker + KV + Workers AI 绑定与 Cron 配置
└── package.json
```

---

## 文档与协议

- 字段口径与数据规范：[`docs/DATA_SCHEMA.md`](./docs/DATA_SCHEMA.md)
- 系统架构与实证演进：[`docs/DESIGN_V2.md`](./docs/DESIGN_V2.md)
- 动效与视觉体系致谢：免费 CSS 动效 tokens 与模式来自开源项目 [`Jakubantalik/transitions.dev`](https://github.com/Jakubantalik/transitions.dev)
- 开源协议：本项目基于 [**MIT License**](./LICENSE) 开源；所有案例均整理自公开社区一手反馈并附带原帖链接，数据仅供申请参考。
