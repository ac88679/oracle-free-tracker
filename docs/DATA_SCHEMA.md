# 数据结构与采集口径说明（DATA_SCHEMA）

本仓库仅记录**真实、可回溯源帖链接**的 Oracle Cloud Free Tier（甲骨文免费套餐）公开案例。**严禁伪造数据**；未提及字段统一标记为 `unknown` 或 `"未提"`。

## 字段定义（对应 `data/cases.json`）

| 字段 | 类型 | 说明 / 枚举值 |
| --- | --- | --- |
| `id` | `string` | 基于规范化 `source_url` 的唯一去重键 |
| `source_platform` | `string` | `reddit` / `nodeseek` / `v2ex` / `linuxdo` / `lowendtalk` / `hackernews` / `github` / `zhihu` / `blog` |
| `source_url` | `string` | 原帖完整 URL |
| `posted_at` | `string` | 原帖发布时间（ISO-8601 或 `YYYY-MM-DD`） |
| `collected_at` | `string` | 入库采集时间（ISO-8601） |
| `outcome` | `enum` | `approved`（通过）/ `rejected`（拒审）/ `upgraded_payg`（升级按量）/ `unknown` |
| `home_region` | `string` | 主区域（如 `Tokyo`、`Osaka`、`Singapore`、`Seoul`、`Phoenix`、`San Jose`、`Frankfurt`、`unknown`） |
| `proxy_used` | `boolean \| null` | `true` / `false` / `null`（未提） |
| `proxy_region` | `string` | 代理地区或 `unknown` |
| `ip_type` | `enum` | `residential` / `datacenter` / `mobile` / `direct` / `unknown` |
| `card_type` | `enum` | `credit` / `debit` / `prepaid` / `virtual` / `unknown` |
| `card_brand` | `string` | `Visa` / `Mastercard` / `Amex` / `UnionPay` / `unknown` |
| `card_region` | `string` | 发卡地国家/地区（如 `CN` / `US` / `HK` / `SG` / `unknown`） |
| `preauth_note` | `string` | 预授权金额与退回情况，未提填 `"未提"` |
| `info_fill_notes` | `string` | 邮箱、真实地址、电话等填写细节，未提填 `"未提"` |
| `error_code` | `string` | 报错码（如 `ABC`、`Processing Transaction` 等），未提填 `"未提"` |
| `arm_a1_note` | `string` | ARM `A1.Flex` 开机/容量反馈，未提填 `"未提"` |
| `key_tips` | `string` | 原帖关键建议 |
| `raw_summary` | `string` | 忠实于原帖的客观中文摘要 |

## 双层关键词矩阵

- **第一层（实体/别称）**：`Oracle`、`OCI`、`Oracle Cloud`、`甲骨文`、`龟壳`、`乌龟壳`、`Always Free`、`Free Tier`、`A1.Flex`、`PAYG`
- **第二层（动作/结果）**：`过审`、`通过`、`下号`、`撬开`、`开出`、`上车`、`升级号`、`二验`、`ABC`、`预付卡`、`虚拟卡`、`外币卡`、`approved`、`succeeded`、`signed up`、`upgraded`、`prepaid`、`virtual card`
