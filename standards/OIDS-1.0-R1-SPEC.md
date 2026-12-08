# OIDS 1.0-R1 标准规范（冻结版）

- **版本号**：`OIDS 1.0-R1`
- **状态**：**FROZEN（已冻结）**
- **冻结日期**：2026-12-08
- **适用范围**：Opportunity Intelligence 全球免费资源、特别优惠、教育福利、开发者计划与创业扶持信息资产库。

## 1. 主记录结构（`resources.json` / `resources.csv`）

每条资源以唯一 `resource_id`（`OIDS-XXX`）标识，保留可追溯的 `source_record_id` 与 `source_links`。

### 1.1 一级分类（`primary_category`，单选）
- `AI_MODEL`：AI 与大模型资源
- `CLOUD_INFRA`：云计算与基础设施
- `SOFTWARE_CREATIVE`：软件与创作工具
- `EDUCATION`：教育与个人发展
- `STARTUP_SUPPORT`：创业与经营扶持
- `DIGITAL_ASSETS`：数字内容与其他资源

### 1.2 主要资源类型（`resource_type`，单选；多权益写入 `benefits` 数组）
`FREE` | `QUOTA` | `CREDIT` | `TRIAL` | `DISCOUNT` | `EDU` | `GRANT` | `OPEN` | `COMMUNITY`

### 1.3 资格（`eligibility`）、地区（`regions`）与可用性（`availability`）
- `eligibility.required` / `eligibility.optional`：`ALL` | `STUDENT` | `DEVELOPER` | `CREATOR` | `BUSINESS`
- `regions`：`CN` | `HK` | `TW` | `GLOBAL` | `REGION_LIMITED` | `UNKNOWN`
- `availability` 四维度独立记录（`website_access`、`registration`、`application`、`actual_usage`），取值：`AVAILABLE` | `PARTIAL` | `UNAVAILABLE` | `UNKNOWN`。

### 1.4 风险分类（`risks`）
- `risk_tags`：`R0`（无支付风险）| `R1`（身份验证）| `R2`（需绑支付方式）| `R3`（自动续费）| `R4`（超额按量收费）| `R5`（资格/用途/商用限制）
- 必须显式记录：`overage_handling`、`auto_charge`、`auto_renew`、`manual_cancel_required`、`commercial_use_allowed`。

### 1.5 证据等级、资源状态与发布状态（R1-01）
- `evidence_level`：`A` | `B` | `C` | `D`
- `resource_status`：`ACTIVE` | `LIMITED` | `PENDING` | `EXPIRED` | `CLOSED` | `SUSPENDED`
- `publication_status`（R1-01 新增，独立于历史 SEO 池）：
  - `PUBLISH_READY`：A/B 级证据、ACTIVE/LIMITED 状态、无 `BLOCKER`、入口/权益/资格/地区与支付风险完整披露。
  - `DRAFT_ONLY`：有明确价值但非关键信息待补或存在可解决限制，仅保留草稿、不进 Sitemap。
  - `INTERNAL_ONLY`：失效/关闭/D 级待核实/重大未知，仅供内部归档、不生成公开页面。

### 1.6 去重与历史替代关系（R1-02）
- `duplicate_of`：仅指向**同一资源**的重复主记录。
- `merged_from`：记录已合并入本主记录的重复来源。
- `superseded_by`：旧资源被新版本/新计划历史替代时指向新 `resource_id`（不得与 `duplicate_of` 混用，历史记录不得删除）。
- `supersedes`：当前资源替代的旧 `resource_id` 数组（与 `superseded_by` 保持双向一致）。

## 2. 人工审核队列分级（R1-03：`review_queue.csv`）
- `BLOCKER`：影响资格、领取、收费、地区可用性或真实性；未解决前不得设为 `PUBLISH_READY`。
- `WARNING`：使用限制、商用边界或支付/超额/续费风险，须在页面显眼披露。
- `INFO`：普通资料补充，不阻止发布。
- `AUTO_FIX`：可通过现有官方数据与既定规则自动消项的审计提示。

## 3. 标准化资源用途关联（R1-04：`relations.json`）
顶层 `use_cases` 数组维护全局唯一用途实体，包含：`use_case_id`、`use_case_name`、`description`（须明确实际依赖与额度边界）、`related_resource_ids`、`relation_confidence`（`OFFICIAL` | `VERIFIED` | `INFERRED`）、`evidence_source`、`verification_status`（`VERIFIED` | `PENDING_VERIFICATION`）。

## 4. 缺失值与冻结规则
- 未知信息统一保留 `UNKNOWN` 或 `null`，严禁无依据补全。
- 本规范自 `OIDS 1.0-R1` 冻结，后续变更须通过新版本 RFC 评审，不得私自增删字段或枚举。
