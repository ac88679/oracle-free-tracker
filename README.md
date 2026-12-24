# NoABC · 今天龟壳好撬吗？（Oracle Free Tracker）

面向 **Cloudflare Workers Free** 的纯静态前端 + 单一 Cron/KV 轻量采集 + 离线统计看板。整理 NodeSeek、Linux.do、NodeLoc、V2EX、LowEndTalk 与 Oracle 官方社区的真实注册反馈，追踪近期风控松紧、过审规律变化以及官方事件影响。

## 核心功能（V2.2）

- **总览（Overview）**：
  - **核心指标与最新实测动态**：展示社区样本量、90 天衰减通过率、近期风控体感（偏松 / 常态 / 偏紧）、热门过审地区及最新 5 条实测记录。
  - **常见规律实测对照**：同时对比全量与近 60 天社区实测（失败后冷却、本地直连 vs 代理、三地一致、直连信用卡 vs 借记卡、首次 vs 多次重试），自动标记近期是否依然吻合；附带 **北京时间 4 大时段通过率**（仅计实时发帖样本），并将历史 268 例实测中未见明显差别的 6 项常见说法折叠收起。
  - **多维拆解与走势**：发卡行、卡种与热门卡产品（如招行全币种、中行 2233、汇丰香港蓝狮子）、过审热门地区（仅展示过审数以避免披露偏差）、每周过审率折线与 Oracle 官方动态锚点，以及预授权与失败卡点分布。
- **周/月复盘（Reports）**：
  - **月度走势 × Oracle 官方动态**：按月展示过审波段与同期财报/政策节点（点击查看事件前后 ±14 天过审偏移）。
  - **周报与月报归档**：基于 `data/reports.json` 呈现中英双语复盘与关联事件标签。
- **全部案例（Cases）**：
  - 支持关键词搜索、结果/地区/发卡行/三地一致/预授权/时间窗口筛选，以及「直连+实体卡」「信息较完整」快捷开关；点击任意记录滑出右侧详情抽屉查看完整字段与原帖直达链接。
- **双语与视觉**：自动识别浏览器语言（`zh` / `en`）并支持手动切换、浅色/深色主题切换；沿用开源 [`transitions.dev`](https://github.com/Jakubantalik/transitions.dev) 极简工作室风格与免费动效（含 `prefers-reduced-motion` 无障碍支持）。

## 目录结构

```text
oracle-free-tracker/
├── config/
│   ├── keywords.json          # 中英文正/负动作词、口语词与噪声排除词（Worker 与同步共用）
│   ├── taxonomy.json          # 双语枚举标签与发卡行/邮箱别名归一词典
│   └── resources.json         # 页脚 3 条精选实用工具与攻略外链
├── data/
│   ├── cases/                 # 按月分片的真实案例真源（2025.json / 2026-MM.json，兼容增量补丁文件）
│   ├── events.json            # Oracle 官方财报与 Always Free 政策事件表
│   ├── reports.json           # 中英双语周报/月报复盘归档
│   └── schema.json            # V2.2 JSON Schema 校验规范
├── docs/
│   ├── DATA_SCHEMA.md         # V2.2 字段定义、统计口径与关键词矩阵
│   └── DESIGN_V2.md           # V2 / V2.2 架构与演进设计文档
├── scripts/
│   ├── sync-data.mjs          # 合并去重 data/cases/*.json、校验与词典归一，输出 public/data/
│   └── build-insights.mjs     # 离线统计引擎，输出 public/data/insights.json
├── src/
│   └── worker.js              # Cloudflare Worker（静态托管 + /api/health /api/cases[?ids=1&days=60] /api/inbox + 单一 Cron）
├── public/
│   ├── index.html
│   ├── data/                  # 由 npm run build 同步生成
│   ├── styles/                # transitions.css / app.css / v2.css 等
│   └── js/                    # app.js / studio-motion.js
├── wrangler.toml
└── package.json
```

## 本地校验与构建

```bash
# 1. 校验并同步 data/*.json、config/*.json 到 public/data/，并离线计算 insights.json
npm run build

# 2. 仅校验数据结构、离线统计与 JS 语法（不写文件）
npm run check

# 3. 本地 Cloudflare Worker 预览
npm run dev
```

## 部署到 Cloudflare Workers（Free）

1. 在 Cloudflare Dashboard → **Workers & Pages** → 连接本仓库（分支 `main`）。
2. Build command 填 `npm run build`，Deploy command 填 `npx wrangler deploy`。
3. 在 Worker Settings 中确认绑定 KV 命名空间 `INBOX_KV`（见 `wrangler.toml`），并按需配置加密 Secret `EXA_API_KEY`（用于每日 06:00 UTC 抓取 Oracle 官方外部动态）。
   - 单一 Cron Trigger `*/30 * * * *` 仅占 Cloudflare Free 账号 5 个名额中的 1 个；Worker 不持有 GitHub Token，仅通过 `/api/inbox` 向外部同步任务提供候选流。
