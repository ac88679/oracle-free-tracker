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
  <img src="https://img.shields.io/badge/data-290%2B_verified_cases-0d0d0d?style=flat-square" alt="Verified Cases" />
</p>

</div>

---

## 这是什么？

都说甲骨文（Oracle Cloud）永久免费云「撬龟壳」全看玄学——**NoABC** 长期整理 NodeSeek、Linux.do、V2EX、NodeLoc、LowEndTalk 与 Oracle 官方社区的真实下号与 ABC 报错反馈，把零散的帖子沉淀为可核验、可回溯的结构化数据，直接回答三个问题：

- **今天好不好过**：近期过审率走势、风控松紧体感（偏松 / 常态 / 偏紧）与月度波段
- **怎么配更稳**：基于真实样本自动计算高胜率组合、热门发卡行、推荐时段与失败冷却节奏
- **哪些说法是玄学**：把统计检验无显著差异的社区传言折叠祛魅，同时持续用近 60 天新数据对照老规律是否变盘

---

## 核心特性

- **🎯 首屏实测推荐 Bento**：实时按样本量与通过率自动推算首选组合、热门银行、北京时间建议时段与冷却节奏，一键滑块切换「高胜率配置 / 避坑提醒」，点胶囊直接筛选对应原帖。
- **🔬 规律动态对照 + 6 项玄学祛魅**：同步对比全量与近 60 天社区实测，判断「失败后冷却 / 本地直连 / 三地一致 / 实体信用卡 / 申请次数 / 上午低谷」是否依然吻合；将无明显差别的说法默认折叠在单行手风琴中。
- **📈 月度波段 × Oracle 官方事件**：按月展示过审松紧，并挂接 Oracle 财报与 Always Free 政策调整节点，点击直接看事件前后 ±14 天过审偏移。
- **🗂️ 按月分片 + 零数据库架构**：真实案例按月分片存放在 `data/cases/YYYY-MM.json`，构建期自动合并去重并离线计算统计模型；无数据库、无前端框架运行时依赖。
- **⚡ 极限节省 Cloudflare Free 额度**：静态资源走边缘节点（0 Worker 调用），单一 Cron Trigger 复用多源预筛，KV 日写入量低于免费上限 3%。
- **🌓 极简工作室视觉与双语体验**：沿用 [`transitions.dev`](https://github.com/Jakubantalik/transitions.dev) 黑白极简美学与免费微动效（含 `prefers-reduced-motion` 无障碍支持），中英双语自动检测、深浅色切换，外加右侧悬浮「拍龟壳」互动点赞。

---

## 系统架构

<p align="center">
  <img src="./docs/architecture-zh.jpg" alt="NoABC 系统架构图（Cloudflare Workers Free + Gemini Agent 定时任务）" width="100%" />
</p>

- **前端采集层（Cloudflare Workers Free）**：单一 Cron（每 30 分钟）负责 Telegram 频道正则预筛与每日 Exa 官方动态抓取，结果暂存 `INBOX_KV`，通过只读 `/api/inbox` 与轻量去重索引 `/api/cases?ids=1` 交接。
- **智能加工层（Gemini Agent 定时任务）**：
  - **日常同步（每日 3 次）**：拉取 `/api/inbox` 并对主力论坛做补搜，经核验、去重与多轮尝试拆分后，按 V2.2 Schema 写入当月分片 `data/cases/YYYY-MM.json` 与 `data/events.json`。
  - **周/月复盘任务**：读取离线构建生成的 `insights.json`、月度波段与官方事件，生成中英双语复盘写入 `data/reports.json`。
- **构建与安全边界**：GitHub 仓库作为唯一真源，提交后自动触发 `npm run build` 离线合并分片并生成边缘静态站点（0 Worker 请求消耗）；Worker 全程不持有 `GITHUB_TOKEN`，`POST /api/likes` 启用同源 `Origin` 校验与单 IP 冷却节流保护免费 KV 写配额。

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
| **未见明显差别的说法** | 🧊 已祛魅 | 分钟/整点（`p=0.30`）、月初月末（`p=0.93`）、手机流量 vs 宽带（`p=0.92`）、卡组织（`p=0.86`）、强制无痕（`p=0.18`） |

---

## Cloudflare Free 免费额度核算

| 资源项 | Cloudflare Free 限额 | 本项目预估消耗 |
| --- | --- | --- |
| Workers 请求数 | 100,000 次/天 | Cron 48 次/天 + API 轻量请求（静态资源 0 计次） |
| Cron Triggers | 5 个/账号 | **仅占 1 个**（`*/30 * * * *` 复用 TG 抓取与每日 06:00 UTC 事件检索） |
| Workers KV | 读 100,000 / 写 1,000 次/天 | 约 10–30 次写/天（`< 3%` 免费额度） |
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
4. *（可选）* 在 Worker Settings → **Variables and Secrets** 添加加密 Secret `EXA_API_KEY`，即可自动启用每日 06:00 UTC 的 Oracle 官方动态抓取。

---

## API 接口一览

| 接口 | 方法 | 说明 |
| --- | --- | --- |
| `/api/health` | `GET` | 服务版本、KV 绑定与 Secret 就绪状态检查 |
| `/api/cases` | `GET` | 返回合并去重后的全部结构化案例（从静态 Assets 读取） |
| `/api/cases?ids=1&days=60` | `GET` | 轻量去重索引，仅返回近 N 天的 `id / source_url / posted_at` |
| `/api/inbox?since=<ISO>&pending=1` | `GET` | 返回 KV 暂存的 7 天 TG 候选帖与 14 天事件，动态标注入库状态 `ingested`，支持 `?pending=1` 仅看未入库项 |
| `/api/likes` | `GET / POST` | 读取或防抖累加「拍龟壳」互动计数（`POST` 限同源 + 单 IP 冷却） |

---

## 目录结构

```text
oracle-free-tracker/
├── config/
│   ├── keywords.json          # 中英文正/负动作词、口语词与噪声排除词
│   ├── taxonomy.json          # 双语枚举标签与发卡行/邮箱别名归一词典
│   └── resources.json         # 页脚精选实用工具与社区攻略外链
├── data/
│   ├── cases/                 # 按月分片真实案例真源（2025.json / 2026-MM.json / 补丁文件）
│   ├── events.json            # Oracle 官方财报与 Always Free 政策事件表
│   ├── reports.json           # 中英双语周报/月报复盘归档
│   └── schema.json            # V2.2 JSON Schema 规范
├── docs/
│   ├── DATA_SCHEMA.md         # 字段定义、统计口径与关键词矩阵
│   ├── DESIGN_V2.md           # V2 / V2.2 架构与演进设计文档
│   ├── architecture-zh.jpg    # 系统架构图（中文）
│   ├── architecture-en.jpg    # 系统架构图（英文）
│   └── logo.svg               # 项目极简徽标
├── scripts/
│   ├── sync-data.mjs          # 合并去重 data/cases/*.json、校验归一并输出 public/data/
│   └── build-insights.mjs     # 离线统计与规律验真引擎，输出 public/data/insights.json
├── src/
│   └── worker.js              # Cloudflare Worker（静态托管 + API + 单一 Cron）
├── public/
│   ├── index.html             # 单页看板入口
│   ├── styles/                # transitions.css / app.css / v2.css 等
│   └── js/                    # app.js / studio-motion.js
├── LICENSE                    # MIT 开源协议
├── wrangler.toml
└── package.json
```

---

## 文档与协议

- 字段口径与数据规范：[`docs/DATA_SCHEMA.md`](./docs/DATA_SCHEMA.md)
- 系统架构与实证演进：[`docs/DESIGN_V2.md`](./docs/DESIGN_V2.md)
- 动效与视觉体系致谢：免费 CSS 动效 tokens 与模式来自开源项目 [`Jakubantalik/transitions.dev`](https://github.com/Jakubantalik/transitions.dev)
- 开源协议：本项目基于 [**MIT License**](./LICENSE) 开源；所有案例均整理自公开社区一手反馈并附带原帖链接，数据仅供申请参考。
