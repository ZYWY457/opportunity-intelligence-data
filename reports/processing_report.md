# OIDS 1.0-R1 小型标准修订与批量迁移处理报告

- **当前冻结标准**：`OIDS 1.0-R1`（冻结日期：2026-12-08）
- **原始数据核验基准日**：2026-12-06（本次迁移未重新检索、未无依据修改任何原始权益、价格、额度、资格或证据等级）
- **重要声明**：全部自动化结构与一致性校验已通过，但**文件生成与结构校验通过不代表 D 级待核实项或 AI 推导用途已完成人工/实测事实核验**，未决项详见第六节。

## 一、迁移前后数据一致性对照

| 指标 | OIDS 1.0（迁移前） | OIDS 1.0-R1（迁移后） | 变化说明 |
| --- | ---: | ---: | --- |
| 主记录数量 | 52 | 52 | 保持不变（ID `OIDS-001` 至 `OIDS-052` 完全一致） |
| 跨类合并去重记录（`merged_from`） | 3 | 3 | 保持不变（`OIDS-004` / `OIDS-014` / `OIDS-017`） |
| 重复指向记录（`duplicate_of`） | 1 | 0 | `OIDS-048` 修正为历史替代关系，不再计为重复记录 |
| 历史替代关系（`superseded_by`） | 0（未区分） | 1 | 新增 `OIDS-048 -> OIDS-002`（双向同步 `supersedes`） |
| 人工审核队列记录数 | 41 | 41 | 41 条全部保留并完成 4 级严重程度分类 |
| 正式可发布页面（`PUBLISH_READY`） | 43（旧 SEO 池未分层） | 39 | 4 条因含未知字段或内测限制下调至 `DRAFT_ONLY` |
| 仅草稿页面（`DRAFT_ONLY`） | 0 | 4 | 保留草稿、不进入正式 Sitemap |
| 仅内部归档（`INTERNAL_ONLY`） | 9（未入 SEO） | 9 | 不生成公开页面 |
| 标准化用途关联（`use_cases`） | 0（仅分散描述） | 10 | 新增统一用途库并反向索引至资源 |

## 二、发布状态分布（R1-01：`publication_status`）

| 发布状态 | 数量 | 涉及记录说明 |
| --- | ---: | --- |
| `PUBLISH_READY` | 39 | 均满足 A/B 级证据、ACTIVE 状态、入口/资格/地区/支付风险清晰、无 BLOCKER |
| `DRAFT_ONLY` | 4 | `OIDS-011`（商用条款未知）、`OIDS-013`（内测限量需兑换码）、`OIDS-035`（券面有效期未固定公示）、`OIDS-036`（`auto_charge` 待确认） |
| `INTERNAL_ONLY` | 9 | `OIDS-044` 至 `OIDS-052`（已关闭/已过期/地区付费墙阻断/D 级待核实） |

## 三、人工审核队列分级分布（R1-03：`review_severity`）

| 审核严重程度 | 数量 | 处理策略 |
| --- | ---: | --- |
| `BLOCKER` | 11 | 禁止正式发布：含 9 条 `INTERNAL_ONLY` 记录 + 2 条 `DRAFT_ONLY`（`OIDS-013`、`OIDS-036`） |
| `WARNING` | 28 | 允许按发布状态推进，但页面必须显眼披露支付/超额/自动续费/商用/地区限制 |
| `INFO` | 1 | `OIDS-017`（每日限量提醒与合并日志），不阻止发布 |
| `AUTO_FIX` | 1 | `OIDS-004`（仅含已完成的 `DUPLICATE_MERGED` 审计标记，可自动消项） |

## 四、历史替代与用途关联统计（R1-02 & R1-04）

- **历史替代关系（1 组）**：`OIDS-048`（智谱 AI 旧版 GLM-4.5-Flash，状态 `EXPIRED`）→ `superseded_by: "OIDS-002"`（智谱 AI 开放平台 GLM-4.7-Flash，状态 `ACTIVE`，`supersedes: ["OIDS-048"]`）。
- **标准化用途关联（10 条）**：
  - `OFFICIAL`（官方明确支持）：1 条（`UC-005`）
  - `VERIFIED`（多方/官方文档验证兼容）：6 条（`UC-002`、`UC-003`、`UC-004`、`UC-007`、`UC-008`、`UC-010`）
  - `INFERRED`（AI 跨厂商组合推导，待实测验证）：3 条（`UC-001`、`UC-006`、`UC-009`）

### 一级分类与资源类型核对（迁移前后零漂移）

- 一级分类：`AI_MODEL` (12)、`CLOUD_INFRA` (15)、`SOFTWARE_CREATIVE` (7)、`EDUCATION` (10)、`STARTUP_SUPPORT` (7)、`DIGITAL_ASSETS` (1)。
- 资源类型：`FREE` (18)、`QUOTA` (10)、`CREDIT` (6)、`EDU` (7)、`DISCOUNT` (3)、`TRIAL` (2)、`GRANT` (2)、`OPEN` (2)、`COMMUNITY` (2)。

## 五、8 项强制验收校验结果

| 校验项 | 状态 | 校验详情 |
| --- | --- | --- |
| 1. JSON Schema / 结构枚举校验 | **PASS** | 全部 52 条主记录与 41 条审核记录均符合 OIDS 1.0-R1 枚举与字段结构 |
| 2. 主记录 ID 唯一性与延续性检查 | **PASS** | 52 个主记录 ID 唯一且与迁移前 100% 一致 |
| 3. 引用关系完整性检查 | **PASS** | relations.json 全部 52 条主体、替代关系与相关资源引用 ID 均存在于 resources.json |
| 4. duplicate_of 与 superseded_by 关系检查 | **PASS** | OIDS-048 已从 duplicate_of 迁移至 superseded_by=OIDS-002，双向引用一致，无重复/替代混用 |
| 5. 发布状态与证据等级/BLOCKER 一致性检查 | **PASS** | 所有 PUBLISH_READY 均满足 A/B 级与 ACTIVE/LIMITED 且无 BLOCKER；所有失效/关闭/D 级均为 INTERNAL_ONLY |
| 6. 审核严重程度完整性检查 | **PASS** | 原有 41 条审核记录 100% 完成严重程度分级且无任何遗漏或人为删减 |
| 7. 用途关联引用完整性检查 | **PASS** | 10 条标准化用途 ID 唯一，全部关联资源 ID 与置信度枚举合法 |
| 8. CSV 与 JSON 及迁移前后核心事实一致性检查 | **PASS** | resources.csv(52)、review_queue.csv(41)、seo_pages.json(39+4) 与 resources.json 100% 同步且核心事实零篡改 |

## 六、尚未解决的问题（待人工或实测核验）

1. **4 条 `DRAFT_ONLY` 资源需补全关键信息后方可升级发布**：`OIDS-011`（华为开发者空间商用条款）、`OIDS-013`（腾讯云 EdgeOne 免费版内测放开状态）、`OIDS-035`（华为云初创计划代金券标准有效期）、`OIDS-036`（Notion for Startups 未绑卡到期是否触发自动扣费）。
2. **4 条 D 级 `PENDING` 资源（`OIDS-049`–`OIDS-052`）缺乏免登录官方实时配额证据**：需通过实名登录国内云厂商控制台或地方政务平台完成实测核验。
3. **3 条 `INFERRED` 跨厂商组合用途（`UC-001`、`UC-006`、`UC-009`）处于 `PENDING_VERIFICATION`**：尚未完成端到端真实账号联调，前台展示须保留推导提示。
4. **28 条 `WARNING` 级已发布资源需在前端模板强制渲染风险提示区**：特别是含自动续费（`R3`）或默认按量超额扣费（`R4`）的 13 条资源。
