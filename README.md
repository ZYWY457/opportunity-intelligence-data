# Opportunity Intelligence — OIDS 1.0-R1 数据资产库

本仓库包含按 **OIDS 1.0-R1（已冻结标准）** 完成分类、去重、风险分级、历史替代迁移与标准化用途建模的全球免费资源与特别优惠结构化数据（原始核验基准日：2026-12-06；R1 冻结日期：2026-12-08）。

## 目录结构

```
opportunity-intelligence-data/
│
├── README.md
│
├── standards/                  # 冻结标准与字典（内容冻结，变更须走新版本 RFC）
│   ├── OIDS-1.0-R1-SPEC.md
│   ├── CHANGELOG.md
│   └── categories.json
│
├── data/                       # 结构化主数据
│   ├── resources.json
│   ├── resources.csv
│   ├── relations.json
│   └── use_cases.json          # 派生视图：relations.json 顶层 use_cases 的独立副本
│
├── content/                    # 面向发布的页面内容
│   ├── seo_pages.json
│   └── collections/            # 分类合集页（按一级分类聚合，当前均为 DRAFT_ONLY）
│       ├── ai-model.json
│       ├── cloud-infra.json
│       ├── software-creative.json
│       ├── education.json
│       ├── startup-support.json
│       └── digital-assets.json
│
├── review/
│   └── review_queue.csv
│
├── schemas/                    # JSON Schema（draft 2020-12，枚举与冻结字典一致）
│   ├── resource.schema.json
│   └── relation.schema.json
│
└── reports/
    └── processing_report.md
```

## 文件清单

| 文件 | 说明 |
| --- | --- |
| `standards/OIDS-1.0-R1-SPEC.md` | OIDS 1.0-R1 冻结标准规范 |
| `standards/CHANGELOG.md` | R1-01 至 R1-04 修订变更日志（原 `OIDS-1.0-R1-CHANGELOG.md`） |
| `standards/categories.json` | 冻结分类、资源类型、资格、地区、风险与状态字典 |
| `data/resources.json` | 52 条完整 OIDS 1.0-R1 结构化资源主数据 |
| `data/resources.csv` | 52 条资源总表（UTF-8 BOM，兼容 Excel） |
| `data/relations.json` | 52 条资源关联图谱 + 10 条标准化用途库（顶层 `use_cases`，冻结主数据） |
| `data/use_cases.json` | 10 条标准化用途的独立派生视图，内容与 `relations.json#/use_cases` 逐字一致；更新时先改 `relations.json` 再同步再生成 |
| `content/seo_pages.json` | 39 条 `PUBLISH_READY` 页面 + 4 条 `DRAFT_ONLY` 草稿 |
| `content/collections/*.json` | 6 个一级分类合集页，仅聚合 `PUBLISH_READY` 资源（共 39 条）；新增派生内容，人工审核通过前保持 `DRAFT_ONLY`、不进 Sitemap |
| `review/review_queue.csv` | 41 条按 `BLOCKER`/`WARNING`/`INFO`/`AUTO_FIX` 分级的审核队列 |
| `schemas/resource.schema.json` | 单条资源主记录 Schema（校验 `data/resources.json` 的 `records[]`） |
| `schemas/relation.schema.json` | 单个关联节点 Schema（校验 `data/relations.json` 的 `resources[]`）；用途实体用其 `#/$defs/use_case` 校验 |
| `reports/processing_report.md` | 迁移前后对照、统计分布与 8 项验收校验报告 |

## 数据概览

- **主记录总数**：52 条（含 3 组跨类合并去重，1 组历史替代关系 `OIDS-048 -> OIDS-002`）
- **发布状态分布**：`PUBLISH_READY` 39 条 / `DRAFT_ONLY` 4 条 / `INTERNAL_ONLY` 9 条
- **审核队列分级**：`BLOCKER` 11 条 / `WARNING` 28 条 / `INFO` 1 条 / `AUTO_FIX` 1 条
- **标准化用途**：10 条（`OFFICIAL` 1 / `VERIFIED` 6 / `INFERRED` 3）

## 数据约定

- **冻结优先**：`standards/` 下规范、变更日志与字典，以及 `data/resources.json`、`data/resources.csv`、`data/relations.json`、`content/seo_pages.json`、`review/review_queue.csv`、`reports/processing_report.md` 的内容均已按 R1 冻结，本次目录整理未改动任何冻结数据（仅移动位置）。
- **派生文件**：`data/use_cases.json` 与 `content/collections/*.json` 为便于消费/发布新增的派生文件，须由冻结主数据再生成，不得反向手工修改。
- **缺失值**：未知信息统一保留 `UNKNOWN` 或 `null`，严禁无依据补全（SPEC 第 4 节）。
- **历史追溯**：`merged_from` 保留原始来源记录标识（如 `RAW-CL-05`）及说明；`duplicate_of` 与 `superseded_by`/`supersedes` 严格区分（R1-02）。

## 分类索引与网站读取

`data/category_index.json` 是按冻结字典的一级、二级分类整理的资源 ID 索引，来源为 `data/resources.json` 和 `standards/categories.json`。它覆盖全部 52 条资源，包括草稿和仅内部记录，也保留当前没有资源的二级分类。索引是派生数据，不是公开列表，也不包含新的资源事实。

后续读取时，通过 `resource_id` 从主数据获取完整记录；正式公开前必须检查主记录的 `publication_status`，`DRAFT_ONLY` 不进入 Sitemap，`INTERNAL_ONLY` 不生成公开页面。现有 `content/collections/` 是仅含可发布资源的草稿合集，不能视为完整分类索引，合集本身继续保持草稿。用途信息从 `data/relations.json` 读取，并保留其可信度和核验状态。

索引使用 Node.js 内置模块生成，不需要安装依赖。主数据或字典变化后，运行 `node scripts/category-index.cjs --check` 检查是否过期；需要同步时运行 `node scripts/category-index.cjs --write`。脚本检查资源 ID 唯一及一级、二级分类配对，不会修改主数据或标准文件。

## 整理记录

- **2026-12-08**：按标准目录结构整理仓库（`standards/`、`data/`、`content/`、`review/`、`schemas/`、`reports/`）。全部原有文件以 `git mv` 迁移、历史保留；`OIDS-1.0-R1-CHANGELOG.md` 更名为 `standards/CHANGELOG.md`。新增 `data/use_cases.json`、两个 JSON Schema 与 6 个分类合集。整理后全量校验 10/10 通过：52 条资源与 52 条关联节点及 10 条用途实体全部通过 Schema 校验；CSV/JSON 数量与 ID 一致；引用完整；替代关系与用途关联双向一致；SEO 池与发布状态一致；审核队列分级分布不变；合集收录与 `PUBLISH_READY` 池一致。
