# OIDS 1.0-R1 修订变更日志（Changelog）

* **发布版本**：`OIDS 1.0-R1`（基于 `OIDS 1.0` 小型修订并冻结）

* **迁移日期**：2026-12-08

* **数据影响范围**：52 条主记录、41 条审核记录、43 条历史 SEO 草稿

## 变更清单

### R1-01：新增 `publication_status` 发布状态分层

* 在 `resources.json`、`resources.csv`、`review_queue.csv`、`seo_pages.json` 与 `categories.json` 中正式引入 `publication_status`（`PUBLISH_READY` / `DRAFT_ONLY` / `INTERNAL_ONLY`）。

* 打破“进入旧 SEO 池即自动发布”的耦合：原 43 条 SEO 草稿中，**39 条**确认为 `PUBLISH_READY`（`include_in_sitemap: true`），**4 条**下调为 `DRAFT_ONLY`（`OIDS-011`、`OIDS-013`、`OIDS-035`、`OIDS-036`，`include_in_sitemap: false`），**9 条**归为 `INTERNAL_ONLY`（`OIDS-044`–`OIDS-052`，不生成公开页面）。

### R1-02：区分重复记录（`duplicate_of`）与历史替代关系（`superseded_by` / `supersedes`）

* 在 `resources.json`、`resources.csv` 与 `relations.json` 中新增 `superseded_by` 与 `supersedes` 双向字段。

* 完成 `OIDS-048`（智谱 AI 旧版 GLM-4.5-Flash）与 `OIDS-002`（智谱 AI 开放平台 GLM-4.7-Flash）关系迁移：

  * `OIDS-048`：`duplicate_of` 由 `"OIDS-002"` 置为 `null`，新增 `superseded_by: "OIDS-002"`，保留历史 `EXPIRED` 状态与原始来源。

  * `OIDS-002`：新增 `supersedes: ["OIDS-048"]`。

* 保留 3 条真正跨类重复合并项的 `merged_from` 追溯（`OIDS-004`、`OIDS-014`、`OIDS-017`）。

### R1-03：审核队列严重程度分级（`review_severity`）

* 在 `review_queue.csv` 中新增 `review_severity`（`BLOCKER` / `WARNING` / `INFO` / `AUTO_FIX`）、`publication_status` 与 `severity_rationale` 字段。

* 对原有全部 **41 条**审核记录完成零遗漏重分类：`BLOCKER` 11 条、`WARNING` 28 条、`INFO` 1 条、`AUTO_FIX` 1 条。

### R1-04：标准化资源用途关联（`use_cases`）

* 在 `relations.json` 顶层新增 **10 条**去重后的标准化用途实体（`UC-001` 至 `UC-010`），完整包含 `use_case_id`、`use_case_name`、`description`、`related_resource_ids`、`relation_confidence`、`evidence_source` 与 `verification_status`，并在每条资源节点下反向写入 `use_case_ids`。

* 明确区分 `OFFICIAL`（1 条）、`VERIFIED`（6 条）与 `INFERRED`（3 条），显式披露各跨平台组合的实际依赖与不可互抵边界。

## 冻结声明

* 所有 8 项强制结构、引用与一致性校验均已通过。

* `OIDS 1.0-R1` 标准至此正式冻结。