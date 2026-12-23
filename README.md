# Oracle Free Tracker（甲骨文免费套餐通过案例监控与看板）

面向 **Cloudflare Workers / Pages Free** 的零爬虫、纯静态 + 轻量只读 API 分析看板。每日由定时监控任务检索公开社区新帖，经核验去重后直接提交到本仓库 `data/cases.json`，触发 Cloudflare 自动重新部署。

## 所用 `transitions.dev` 免费动效模板说明

本看板直接复用开源仓库 [`Jakubantalik/transitions.dev`](https://github.com/Jakubantalik/transitions.dev) 的免费 `_root.css` 动效 tokens 与以下免费 CSS 过渡模式（未引入任何 Pro 付费模块，并保留 `@media (prefers-reduced-motion: reduce)` 无障碍保护）：

- `_root.css`：统一时长（`--duration-*`）、缓动曲线（`--ease-smooth-out` / `--ease-bounce`）、位移、缩放与模糊 tokens
- `#16 Tabs sliding`：总览 / 案例列表 / 分布图表 / 策略洞察平滑滑动标签指示器
- `#35 Donut chart`：结果与卡种分布 SVG 圆环动画
- `#36 Number subtle change`：筛选切换时 KPI 数字微抬 + 轻模糊过渡
- `#44 Drawer sheet`：右侧案例详情抽屉滑入滑出
- `#45 Progress bar`：主区域、网络、报错分布进度条动画
- `#48 List row enter and exit`：案例卡片交错入场
- `#27 Toggle`：演示预览与深浅主题切换开关
- `#53 Copy to clipboard`：一键复制原帖链接轻提示

## 目录结构

```text
oracle-free-tracker/
├── data/
│   ├── cases.json         # 真实案例唯一数据源（初始化为 []，严禁虚构）
│   └── schema.json        # JSON Schema 校验规范
├── docs/
│   └── DATA_SCHEMA.md     # 字段定义与双层关键词矩阵
├── scripts/
│   └── sync-data.mjs      # 校验 data/cases.json 并同步到 public/data/
├── src/
│   └── worker.js          # Cloudflare Worker 入口（静态资源 + /api/cases 只读接口 + D1 预留桩）
├── public/
│   ├── index.html         # 看板入口页面
│   ├── data/              # 构建时由 data/ 同步生成（亦随仓提交便于零构建部署）
│   ├── styles/
│   │   ├── transitions.css
│   │   └── app.css
│   └── js/
│       └── app.js
├── wrangler.toml
└── package.json
```

## 2 步部署到 Cloudflare Workers / Pages（Free）

### 方式 A：Cloudflare Workers Builds（推荐，直接支持 `/api/cases` + 静态资源）
1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → 选择连接 GitHub 私有仓库 `ac88679/oracle-free-tracker`（分支 `main`）。
2. Build command 填 `npm run build`（可留空，Worker 已直接 `import` 仓库内 `data/cases.json`），Deploy command 填 `npx wrangler deploy`，保存部署即可。

### 方式 B：Cloudflare Pages（纯静态）
1. 在 **Workers & Pages** → **Pages** → **Connect to Git** 选择 `ac88679/oracle-free-tracker`。
2. Build command 填 `npm run build`，Build output directory 填 `public`，点击部署即可。

## 双层监控关键词矩阵

- **实体 / 别称层**：`Oracle`、`OCI`、`Oracle Cloud`、`甲骨文`、`龟壳`、`乌龟壳`、`Always Free`、`Free Tier`、`A1.Flex`、`PAYG`
- **动作 / 结果层**：`过审`、`通过`、`下号`、`撬开`、`开出`、`上车`、`升级号`、`二验`、`ABC`、`预付卡`、`虚拟卡`、`外币卡`、`approved`、`succeeded`、`signed up`、`upgraded`、`prepaid`、`virtual card`
