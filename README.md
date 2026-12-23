# Oracle Free Tracker（甲骨文永久免费过审情报与风控自检台）

面向 **Cloudflare Workers / Pages Free** 的零爬虫、纯静态 + 轻量只读 API 过审情报与申请决策台。每日由定时监控任务检索公开社区新帖，经核验去重后直接提交到本仓库 `data/cases.json`，触发 Cloudflare 自动重新部署。

## 核心功能

- **胜率分析**：提供「卡种 × 网络」过审胜率矩阵、语义化结果分布环形图、各主区域过审胜率排行与自动决策结论，直观定位高胜率组合与 ABC 雷区。
- **案例库**：支持关键词搜索、多维筛选胶囊（一键移除/清空）、按时间/过审/拒审排序，点击滑出详情抽屉查看完整字段并一键复制原帖链接。
- **申请自检 & 排错**：即使真实案例库尚为空集也能即刻使用——包含带实时风险评分的 8 项「申请前风控自检清单」与高频报错（`ABC` / `Transaction Error` / `ARM A1.Flex`）排错手册。

## 所用 `transitions.dev` 免费动效模板说明

本看板直接复用开源仓库 [`Jakubantalik/transitions.dev`](https://github.com/Jakubantalik/transitions.dev) 的免费 `_root.css` 动效 tokens 与以下免费 CSS 过渡模式（未引入任何 Pro 付费模块，并保留 `@media (prefers-reduced-motion: reduce)` 无障碍保护）：

- `_root.css`：统一时长（`--duration-*`）、缓动曲线（`--ease-smooth-out` / `--ease-bounce`）、位移、缩放与模糊 tokens
- `#15 Shimmer text`：空库等待采集状态的柔和高光扫掠
- `#16 Tabs sliding`：胜率分析 / 案例库 / 申请自检平滑滑动标签指示器
- `#21 Accordion expand`：高频报错与排错手册 `grid-template-rows` 平滑展开与箭头翻转
- `#22 Toast open / close`：底部复制成功轻提示（位移动效 + 轻微模糊缩放）
- `#25 Checkbox check`：申请前风控自检清单 SVG 勾选路径描边动画
- `#27 Toggle`：演示样本预览弹簧开关
- `#35 Donut chart`：结果语义分布 SVG 圆环动画
- `#36 Number subtle change`：KPI 指标与自检准备度分数更新时的微抬轻模糊过渡
- `#39 Button press and hover`：按钮按压缩放微交互
- `#41 Focus ring`：键盘无障碍聚焦环
- `#44 Drawer sheet`：右侧案例详情抽屉非对称滑入滑出（400ms / 250ms）
- `#45 Progress bar`：主区域胜率排行与自检准备度进度条动画
- `#47 Chip add and remove`：生效筛选条件胶囊入场与移除
- `#48 List row enter and exit`：案例卡片交错入场
- `#53 Copy to clipboard`：复制原帖链接按钮图标跨模糊切换为对勾状态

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
