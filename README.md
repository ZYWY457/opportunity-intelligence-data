# Opportunity Intelligence — OIDS 1.0-R1 数据资产库

本仓库包含按 **OIDS 1.0-R1（已冻结标准）** 完成分类、去重、风险分级、历史替代迁移与标准化用途建模的全球免费资源与特别优惠结构化数据（原始核验基准日：2026-12-06；R1 冻结日期：2026-12-08）。

## 文件清单

| 文件名 | 说明 |
| --- | --- |
| `OIDS-1.0-R1-SPEC.md` | OIDS 1.0-R1 冻结标准规范 |
| `OIDS-1.0-R1-CHANGELOG.md` | R1-01 至 R1-04 修订变更日志 |
| `processing_report.md` | 迁移前后对照、统计分布与 8 项验收校验报告 |
| `resources.json` | 52 条完整 OIDS 1.0-R1 结构化资源主数据 |
| `resources.csv` | 52 条资源总表（UTF-8 BOM，兼容 Excel） |
| `categories.json` | 冻结分类、资源类型、资格、地区、风险与状态字典 |
| `relations.json` | 52 条资源关联图谱 + 10 条标准化用途库（`use_cases`） |
| `review_queue.csv` | 41 条按 `BLOCKER`/`WARNING`/`INFO`/`AUTO_FIX` 分级的审核队列 |
| `seo_pages.json` | 39 条 `PUBLISH_READY` 页面 + 4 条 `DRAFT_ONLY` 草稿 |

## 数据概览

- **主记录总数**：52 条（含 3 组跨类合并去重，1 组历史替代关系 `OIDS-048 -> OIDS-002`）
- **发布状态分布**：`PUBLISH_READY` 39 条 / `DRAFT_ONLY` 4 条 / `INTERNAL_ONLY` 9 条
- **审核队列分级**：`BLOCKER` 11 条 / `WARNING` 28 条 / `INFO` 1 条 / `AUTO_FIX` 1 条
- **标准化用途**：10 条（`OFFICIAL` 1 / `VERIFIED` 6 / `INFERRED` 3）
