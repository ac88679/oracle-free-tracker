# 数据结构与统计口径说明（DATA_SCHEMA · V2.2）

本仓库仅记录**真实、可回溯原帖链接**的 Oracle Cloud Always Free（甲骨文永久免费）一手注册实测案例。**严禁伪造或脑补数据**；原帖未提及的字段统一标记为 `unknown`、`null` 或 `"未提"`。

---

## 一、案例存储结构与字段定义（`data/cases/*.json` / `data/schema.json`）

- **按月分片存储**：案例按 `posted_at` 分片保存在 `data/cases/YYYY-MM.json`（2025 年归档为 `data/cases/2025.json`），避免单文件过大触及自动化全文覆写上限。
- **自动合并与跨片去重**：`scripts/sync-data.mjs` 构建时自动读取 `data/cases/` 下所有 `*.json`（同时兼容临时补丁文件如 `2026-12-patch.json`），按 `id` 与规范化 `source_url`（非 `#2` 拆分记录）跨文件自动去重，并输出统一的 `public/data/cases.json` 与轻量去重索引 `public/data/case-index.json`（同时通过 `GET /api/cases?ids=1&days=60` 暴露）。

### 1. 基础溯源与结果字段（19 项）

| 字段 | 类型 | 说明 / 枚举值 |
| --- | --- | --- |
| `id` | `string` | 唯一去重键（同一帖多轮不同配置拆分时加 `#2` 后缀） |
| `source_platform` | `string` | `nodeseek` / `linuxdo` / `nodeloc` / `v2ex` / `reddit` / `lowendtalk` / `lowendspirit` / `oracle_community` / `juejin` / `other` |
| `source_url` | `string` | 原帖直达 URL（必须真实可验证） |
| `posted_at` | `string` | 原帖发布时间，**优先保留完整 ISO-8601（含时分秒与时区）**，兼容 `YYYY-MM-DD` |
| `collected_at` | `string` | 采集入库时间（ISO-8601） |
| `outcome` | `enum` | `approved`（通过）/ `upgraded_payg`（通过并升级 PAYG，统计口径计入过审）/ `rejected`（拒审/ABC）/ `unknown` |
| `home_region` | `string` | 主区域英文标准名（如 `Tokyo`、`Osaka`、`Singapore`、`Singapore West`、`San Jose`、`Phoenix`、`Frankfurt`、`unknown`） |
| `proxy_used` | `boolean \| null` | 是否使用代理（`true` / `false` / `null`） |
| `proxy_region` | `string` | 代理出口地区或 `unknown` |
| `ip_type` | `enum` | `direct`（宽带/本地直连）/ `mobile`（手机流量/热点）/ `residential`（家宽代理）/ `datacenter`（机房代理）/ `unknown` |
| `card_type` | `enum` | `credit` / `debit` / `prepaid` / `virtual` / `unknown` |
| `card_brand` | `string` | `Visa` / `Mastercard` / `Amex` / `UnionPay` / `JCB` / `unknown` |
| `card_region` | `string` | 发卡行所在国家/地区 2 位码（`CN` / `US` / `HK` / `SG` / `UK` / `TH` / `VN` 等或 `unknown`） |
| `preauth_note` | `string` | 预授权扣款与退回简述，未提填 `"未提"` |
| `info_fill_notes` | `string` | 卡片产品、浏览器/无痕、地址填法、工单等补充信息，未提填 `"未提"` |
| `error_code` | `string` | `ABC` / `transaction_declined` / `multi_account` / `bank_declined` / `无` / `未提` |
| `arm_a1_note` | `string` | ARM `A1.Flex` 开机/配额反馈，未提填 `"未提"` |
| `key_tips` | `string` | 关键经验提示，未提填 `"未提"` |
| `raw_summary` | `string` | 忠实于原帖的一句话中文客观摘要 |

### 2. V2 / V2.2 高信号结构化字段（10 项）

| 字段 | 类型 / 枚举 | 设计用途与实证依据 |
| --- | --- | --- |
| `geo_match` | `full_match` / `partial` / `mismatch` / `unknown` | IP 归属地、账单地址与发卡国一致性（`p = 0.011`） |
| `card_issuer` | 词典归一码（见 `config/taxonomy.json`） | `cmb` / `boc` / `icbc` / `ccb` / `citic` / `hsbc` / `amex` 等，未提及填 `unknown` |
| `card_product` | `string` | 追踪爆款或特定雷区卡产品（如 `boc_2233`、`icbc_2233`、`cmb_allcurrency`、`hsbc_hk_blue`、`boc_monet`、`unknown`） |
| `email_type` | `qq` / `163` / `gmail` / `outlook` / `icloud` / `custom` / `edu` / `other` / `unknown` | 注册邮箱类型 |
| `preauth_status` | `passed_refunded` / `charged_then_abc` / `no_charge_abc` / `bank_declined` / `unknown` | 区分银行拒付与“扣款通过后仍触发 ABC” |
| `failure_stage` | `none` / `email_or_form` / `card_verify` / `final_abc` / `unknown` | 定位具体失败环节 |
| `attempt_bucket` | `first` / `2_to_3` / `4_plus` / `multiple_unspecified` / `unknown` | **V2.2 新增**：申请/重试次数分档（历史填充率 73.7%，`p = 0.002`） |
| `cooldown_mentioned` | `none_rapid` / `within_24h` / `1_to_3d` / `4_to_7d` / `over_7d` / `unknown` | **V2.2 新增**：失败后重试冷却间隔（全库区分度最强，`p = 0.0008`） |
| `is_realtime_post` | `boolean \| null` | **V2.2 新增**：区分刚操作完实时发帖（`true`）与事后回顾帖（`false`，如“上个月/两年前注册”），用于大时段通过率清洗 |
| `completeness` | `integer (0–9)` | 由 `scripts/sync-data.mjs` 自动计算，不交由人工或 LLM 填写 |

---

## 二、外部事件与复盘表

- **`data/events.json`**：记录 Oracle 官方财报、Always Free 政策调整、区域扩容及官方活动。必填：`id`、`date`、`type`（`earnings_quarter` / `policy_change` / `region_expansion` / `promo_campaign`）、`title_zh`、`title_en`、`summary_zh`、`summary_en`、`source_url`。
- **`data/reports.json`**：记录中英双语周报/月报复盘。必填：`id`、`period_type`、`period_label`、`published_at`、`summary_zh`、`summary_en`；V2.2 支持可选关联字段 `month_wave`（`looser` / `normal` / `tighter`）与 `linked_event_ids`（关联的官方事件 ID 列表）。

---

## 三、核心统计口径约定（`scripts/build-insights.mjs`）

1. **过审定义**：`approved` 与 `upgraded_payg` 均计入过审成功；`rejected` 计入失败。
2. **纯工单投诉源隔离**：`oracle_community`（Oracle Cloud Customer Connect）几乎为 100% 失败工单投诉区，保留在总案例数、案例库、预授权与失败卡点统计中，但**默认不计入社区过审率走势、月度波段、大时段分布与规律对照**，避免单月工单数量波动扭曲整体过审率。
3. **防披露偏差**：失败帖往往不注明所选 `home_region`，导致主区域字段单边偏斜，因此前端「过审热门地区」仅展示过审条数，不把单边 100% 当成胜率推荐。
4. **防循环验证**：核心规律对照同时计算「全量实测」与「近 60 天滚动窗口」，用近 60 天窗口检验历史规律是否依然吻合或出现变化。
5. **时间粒度原则**：仅对 `is_realtime_post === true` 且 `posted_at` 含精确非零点时钟时间的样本按北京时间 4 个 6 小时档（`02:00–07:59`、`08:00–13:59`、`14:00–19:59`、`20:00–01:59`）聚合；不按分钟建模（268 例实测 10 分钟分桶 `p = 0.30`，无显著信号）。

---

## 四、双层监控关键词矩阵（`config/keywords.json`）

- **实体层**：`甲骨文`、`甲骨云`、`甲骨`、`龟壳`、`OCI`、`Oracle Cloud`、`Oracle Free`、`Always Free`、`Oracle`
- **正向动作词**：`注册成功`、`注册通过`、`申请通过`、`过审`、`下号`、`下鸡`、`秒过`、`一次过`、`终于过`、`放水`、`成功注册`、`成功下号`、`开号成功`、`开到了`、`开出`、`一发入魂`、`白嫖成功`、`撬开`、`翘开`、`撬龟壳`、`翘龟壳`、`approved`、`signed up`、`account created`、`finally signed up`、`got approved`
- **负向动作词**：`ABC`、`a/b/c`、`拒审`、`注册失败`、`过不了`、`一直失败`、`验卡失败`、`扣款失败`、`卡验证失败`、`无法完成注册`、`Transaction declined`、`declined`、`error processing transaction`、`could not complete`、`unable to complete`、`sign up failed`、`signup failed`、`verification failed`、`card rejected`、`cannot create`
- **噪声排除词**：`保活`、`抢鸡`、`抢机`、`脚本`、`刷ARM`、`升级教程`、`出号`、`收号`、`代注册`、`卖号`、`出租`
