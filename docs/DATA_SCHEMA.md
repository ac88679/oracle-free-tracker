# 数据结构与统计口径说明（DATA_SCHEMA · V2.3）

本仓库仅记录**真实、可回溯原帖链接**的 Oracle Cloud Always Free（甲骨文永久免费）一手注册实测与开机反馈。**严禁伪造或脑补数据**；原帖与截图未清晰提及的字段统一标记为 `unknown`、`null` 或 `"未提"`。

---

## 一、注册案例存储结构与字段定义（`data/cases/*.json` / `data/schema.json`）

- **按月分片存储**：案例按 `posted_at` 分片保存在 `data/cases/YYYY-MM.json`（2025 年归档为 `data/cases/2025.json`），避免单文件过大。
- **自动合并、回填与同人去重**：`scripts/sync-data.mjs` 构建时自动读取 `data/cases/` 下所有 `*.json`：
  - **原地字段回填**：当同一主帖在后续回访中通过楼主评论自回（`op_reply`）或截图识别（`vlm_image`）补齐了发卡行、区域、卡种等空缺字段时，自动合并非空字段并重算完整度，不重复建条；
  - **同人 24h 聚类去重**：评论区跟风样本（`sample_tier: "comment"`，ID 形如 `<主帖id>#c<楼层>`）按 `(author_key, 24h)` 去重——同一用户 24 小时内若已发主帖或在多帖重复留言，只计 1 次独立实测。

### 1. 基础溯源与结果字段（19 项）

| 字段 | 类型 | 说明 / 枚举值 |
| --- | --- | --- |
| `id` | `string` | 唯一去重键（同帖多轮拆分加 `#2` 后缀，评论区跟风加 `#c<楼层>` 后缀） |
| `source_platform` | `string` | `nodeseek` / `linuxdo` / `nodeloc` / `v2ex` / `reddit` / `lowendtalk` / `lowendspirit` / `oracle_community` / `juejin` / `other` |
| `source_url` | `string` | 原帖直达 URL（必须真实可验证） |
| `posted_at` | `string` | 原帖发布时间，**优先保留完整 ISO-8601（含时分秒与时区）**，兼容 `YYYY-MM-DD` |
| `collected_at` | `string` | 采集入库时间（ISO-8601） |
| `outcome` | `enum` | `approved`（通过）/ `upgraded_payg`（通过并升级按量付费，统计计入过审）/ `rejected`（拒审/ABC）/ `unknown` |
| `home_region` | `string` | 主区域英文标准名（如 `Tokyo`、`Osaka`、`Singapore`、`San Jose`、`Phoenix`、`Frankfurt`、`Seoul`、`unknown`） |
| `proxy_used` | `boolean \| null` | 是否使用代理（`true` / `false` / `null`） |
| `proxy_region` | `string` | 代理出口地区或 `unknown` |
| `ip_type` | `enum` | `direct`（宽带/本地直连）/ `mobile`（手机流量/热点）/ `residential`（家宽代理）/ `datacenter`（机房代理）/ `unknown` |
| `card_type` | `enum` | `credit` / `debit` / `prepaid` / `virtual` / `unknown` |
| `card_brand` | `string` | `Visa` / `Mastercard` / `Amex` / `UnionPay` / `JCB` / `unknown` |
| `card_region` | `string` | 发卡行所在国家/地区 2 位码（`CN` / `US` / `HK` / `SG` / `UK` 等或 `unknown`） |
| `preauth_note` | `string` | 预授权扣款与退回简述，未提填 `"未提"` |
| `info_fill_notes` | `string` | 卡片产品、浏览器/无痕、地址填法、工单等补充信息，未提填 `"未提"` |
| `error_code` | `string` | `ABC` / `transaction_declined` / `multi_account` / `bank_declined` / `无` / `未提` |
| `arm_a1_note` | `string` | ARM `A1.Flex` 开机/配额备注，未提填 `"未提"` |
| `key_tips` | `string` | 关键经验提示，未提填 `"未提"` |
| `raw_summary` | `string` | 忠实于原帖的一句话中文客观摘要 |

### 2. V2.2 / V2.3 结构化增强字段（13 项）

| 字段 | 类型 / 枚举 | 设计用途 |
| --- | --- | --- |
| `geo_match` | `full_match` / `partial` / `mismatch` / `unknown` | IP 归属地、账单地址与发卡国一致性 |
| `card_issuer` | 词典归一码（见 `config/taxonomy.json`） | `cmb` / `boc` / `icbc` / `ccb` / `psbc` / `citic` / `hsbc` / `amex` 等 |
| `card_product` | `string` | 具体卡产品（如 `boc_2233`、`cmb_allcurrency`、`hsbc_hk_blue`、`boc_greatwall`、`unknown`） |
| `email_type` | `qq` / `163` / `gmail` / `outlook` / `icloud` / `custom` / `edu` / `other` / `unknown` | 注册邮箱类型 |
| `preauth_status` | `passed_refunded` / `charged_then_abc` / `no_charge_abc` / `bank_declined` / `unknown` | 区分银行拒付与扣款后仍触发 ABC |
| `failure_stage` | `none` / `email_or_form` / `card_verify` / `final_abc` / `unknown` | 定位具体失败环节 |
| `attempt_bucket` | `first` / `2_to_3` / `4_plus` / `multiple_unspecified` / `unknown` | 申请/重试次数分档 |
| `cooldown_mentioned` | `none_rapid` / `within_24h` / `1_to_3d` / `4_to_7d` / `over_7d` / `unknown` | 失败后重试冷却间隔 |
| `is_realtime_post` | `boolean \| null` | 区分刚操作完实时发帖（`true`）与事后回顾帖（`false`） |
| `sample_tier` | `post` / `comment` | **V2.3 新增**：区分主帖完整样本（`post`）与评论区实时跟风样本（`comment`） |
| `author_key` | `string \| null` | **V2.3 新增**：归一化作者标识（`platform:handle`），用于 24h 聚类去重 |
| `enrichment_sources` | `string[]` | **V2.3 新增**：记录字段补全来源（`op_reply`、`vlm_image`、`comment_followup`） |
| `completeness` | `integer (0–9)` | 由 `scripts/sync-data.mjs` 自动计算 |

---

## 二、过审后各区开机实测表（`data/provisions/*.json` / `data/provisions-schema.json`）

独立记录账号过审后在各区域创建免费实例（ARM `VM.Standard.A1.Flex` 与 AMD `VM.Standard.E2.1.Micro`）的成功、挂脚本抢机与 `Out of host capacity` 缺货反馈，**绝不混入注册过审分母**。

| 字段 | 类型 / 枚举 | 说明 |
| --- | --- | --- |
| `id` | `string` | 唯一标识（如 `prov-ld-3439956-20261227`，同帖多楼加 `#c<楼层>`） |
| `source_platform` / `source_url` | `string` | 来源社区与原帖直达链接 |
| `posted_at` / `collected_at` | `string` | 原帖发布时间与采集时间 |
| `region` | `string` | 标准区域英文名（如 `Tokyo`、`Osaka`、`San Jose`、`Singapore`、`Phoenix`、`Frankfurt`、`Seoul`） |
| `account_tier` | `free` / `payg` / `unknown` | 未升级免费号（`free`）或已升级按量付费（`payg`）；原帖未说明一律填 `unknown` |
| `shape_family` | `arm_a1` / `amd_micro` / `both` / `unknown` | ARM（`A1.Flex`）或 AMD（`E2.1.Micro` 1C1G） |
| `spec_label` | `string` | 规格简写（如 `4C24G`、`2C12G`、`1C1G`、`unknown`） |
| `provision_outcome` | `instant_success` / `script_success` / `out_of_capacity` | 手动直开 / 脚本或多次抢到 / 提示没机器容量不足 |
| `wait_bucket` | `instant` / `hours` / `1_to_3d` / `4_to_7d` / `over_7d` / `unknown` | 等待或抢机耗时分档 |
| `method` | `manual` / `script` / `unknown` | 手动点击创建或使用脚本/Muse 自动重试 |
| `raw_summary` | `string` | 忠实于原帖的一句话中文客观摘要 |

---

## 三、外部事件与复盘表

- **`data/events.json`**：记录 Oracle 官方财报、Always Free 政策调整、区域扩容及官方活动。
- **`data/reports.json`**：记录中英双语周报/月报复盘，结合 `insights.json` 的双口径过审率、月度波段、官方事件以及各区开机情况撰写。

---

## 四、核心统计口径约定（`scripts/build-insights.mjs`）

1. **双口径过审率修正（分层估计 + 重叠窗口桥接）**：
   - 单看主帖（`post`）因过审用户更愿意专门开新帖而存在乐观偏差（历史均值约 `50%–54%`）；评论区跟风尝试（`comment`）补回了大量随手试完遇 ABC 吐槽却未单开新帖的用户。
   - 系统将 `post` 与 `comment` 分层维护：CUSUM 体感雷达与长期月度波段继续在同口径主帖流上计算以防伪断崖，且风控状态触发「偏松 / 偏紧」需同时满足 CUSUM 累计偏移 `>= 2.4`、近 14 天主帖样本 `>= 10` 以及近 14 天主帖相对历史均值偏移 `>= ±8%`；同时在包含评论样本的重叠窗口内计算**含评论跟风的综合过审率**，向用户同时呈现综合真实体感与「主帖 / 跟风」分层数字。
2. **病例-对照稳健性（条件规律与首屏推荐）**：Module 2/3/4 的 5 项规律对比、大时段分布与首屏组合推荐基于主帖样本（经 OP 自回与 VLM 截图补全后字段完整度更高）计算，避免评论区缺失字段与共享发帖时间戳干扰条件对比。
3. **纯工单投诉源隔离**：`oracle_community` 默认不计入社区过审率与社区开机比例分母，仅用于失败卡点统计与区域缺货辅助预警（当某区域社区免费样本 `< 2` 但叠加官方缺货工单总计 `>= 2` 时，辅助判定区域缺货状态并在卡片注明工单缺货条数）。
4. **各区开机状态判定**：按 `区域 × 账号等级(免费/升级按量) × 机型(ARM/AMD)` 聚合近 60 天实测，单格样本 `< 2` 标 `反馈还少`；手动直开占比 `>= 50%` 且无货 `<= 35%` 标 `能直开`；总开出占比 `>= 34%` 标 `得挂脚本`；其余持续缺货标 `基本没机器`。前端卡片网格仅主推总反馈 `>= 3` 的活跃区域，样本 `< 3` 的冷门区域统一归拢到底部筛选标签行。
