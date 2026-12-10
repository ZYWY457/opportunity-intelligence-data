# OI-DATA-REPAIR-01 修复报告

## 最终状态：PARTIAL

## 环境和基准

- 仓库：D:\CODE\ProjectFile\opportunity-intelligence-data；分支：main。
- 基准 HEAD：e6a7f3ee8a3731b4881325c56b782144bc22b7e8321f891747711f522ab2980e。
- 开始时 git status --porcelain=v1 --untracked-files=all 和目标文件 git diff 均为空。
- 检查日期：2026-12-09（中国标准时间）。未提交、推送或切换分支。

## OI-01 五条资源处理结果

五条记录的主数据、CSV 和风险标签均未改变；证据不能支持消除全部冲突。页面 meta_description 中原来的“需绑定支付方式或按条件核验”改为提示支付要求依申请和使用场景而定，避免将条件性情况描述为统一绑卡要求。原有风险说明、收费、续费和资格文本保留。此项总体 **PARTIAL**：页面措辞改善，字段冲突尚未修复，不能将其视为已解决。

| ID | 结果及不能确认的内容 |
| --- | --- |
| OIDS-013 | 原记录称中国站个人实名无需信用卡、国际站依地区校验，但布尔值为 true，且存在 R0；官方免费套餐文档未证明所有地区、注册及使用阶段的绑定要求。未改字段或标签。 |
| OIDS-033 | 原记录将收款账户与支付绑定混在一起；空间/驿站和补贴涉及不同场景。政策原文可读，青年驿站入口未能读取，无法证明所有阶段的支付要求。未改字段或标签。 |
| OIDS-034 | 官方 FAQ 支持企业新用户须申请并审核，但未证明申请阶段免卡和对公认证与支付绑定的关系；R4 与自动扣费风险保留。未改字段或标签。 |
| OIDS-035 | 原官方入口未能读取，无法核实注册、认证和领取的绑卡要求；R4 和超额扣费风险保留。未改字段或标签。 |
| OIDS-036 | 官方创业计划帮助页确认优惠为限时、适用资格分档；一般账单文档说明付费计划自动续订，但未证明此优惠在无卡状态到期时实际扣款方式。保留 R3、auto_charge=null 和现有字段。 |

查阅来源：[腾讯 EdgeOne 免费套餐](https://www.tencentcloud.com/zh/document/product/1145/70405)、[深圳青年人才政策](https://hrss.sz.gov.cn/xxgk/zcfgjjd/zcfg/rcfw/content/post_12551112.html)、[阿里云创业者计划 FAQ](https://help.aliyun.com/zh/document_detail/2698335.html)、[Notion 创业计划](https://www.notion.com/help/notion-for-startups)、[Notion 账单](https://www.notion.com/help/billing)。[深圳青年驿站](https://home.szyouth.cn/)和[华为云初创计划入口](https://startup.huaweicloud.com/)未能通过检索工具读取；Notion 申请表需要 JavaScript。未从不可读取页面推断事实。相关原 source_links 保持不变。

## OI-02 资格 FAQ

- OIDS-034 明确回答不能以纯自然人身份申请，须符合企业主体及其他条件；保留主数据中的企业实名、既往付费和融资条件，以及地区说明。
- 同类修复：教育资格 OIDS-017、018、019、020、021、022、023、024、025；企业资格 OIDS-035、036、037、038。均引用相应主记录 criteria，保留原地区可用性描述，不新增资格事实。

## OI-04 页面质量

- 对 43 页检查并修复 290 处连续中文句号；其余重复中文逗号、分号、冒号及连续空格的扫描未发现同类明显异常。未改变权益数值或来源。
- 未更改 slug、resource_id、use_case_ids、source_links、publication_status 或 include_in_sitemap；页面仍保留主数据中的地区、资格及风险说明。对 43 页进行结构与关键字段对照，但未对全部资源的外部事实开展逐项核验；无法据此证明所有夸大或语义偏差均已排除。
- 页面仅引用用途 ID，没有将推导用途改写为官方支持；未来消费者仍需展示关系的置信度。

## 修改文件及原因

1. content/seo_pages.json：修复重复句号、14 条 FAQ 资格回答和五条支付摘要措辞。
2. reports/OI-DATA-REPAIR-01-REPORT.md：本报告。

resources.json、resources.csv、review_queue.csv、冻结标准及 Schema 未修改。没有生成或更改其他项目文件。

## 测试结果

| 检查 | 状态 | 结果 |
| --- | --- | --- |
| 全部 JSON 解析 | PASS | 13 个 JSON 文件均可解析。 |
| 现有 JSON Schema 正式校验 | NOT RUN | 环境无现成 JSON Schema 校验库；未安装依赖。主资源记录未修改，页面没有对应的现有 Schema。 |
| 资源及发布统计 | PASS | 修复前后 52 条、ID 唯一；PUBLISH_READY 39、DRAFT_ONLY 4、INTERNAL_ONLY 9。 |
| CSV 与 JSON 对应字段 | PASS | 52 行的全部现有 CSV 列与 JSON 对应字段经类型及数组表示转换后相等。 |
| 页面数量、slug、引用 | PASS | 43 页、43 个唯一 slug；所有页面 resource_id 存在。 |
| 页面受保护字段 | PASS | 与基准逐项比较均未变化。 |
| 重复中文句号 | PASS | 290 处降至 0。 |
| 自动续费及超额风险提示 | PARTIAL | 标签和字段未更改；包含 auto_renew=true 或 auto_charge=true 的页面 limitations 均有相应收费或续费文字。文字是否准确及显眼须人工核验。 |
| 绑卡及 R0 冲突 | FAIL | 目标记录中的布尔值和标签仍有未经解释的冲突或歧义；无法安全断言已修复。 |
| 页面与主数据事实一致性、官方事实全面核验 | NOT RUN | 未逐项验证全部权益、地区、推导用途及外部官方政策；不能推断 PASS。 |

## 修复前后统计及 Git diff 摘要

- 主记录：52 → 52；发布状态：39/4/9 → 39/4/9。
- 页面：43 → 43；重复句号：290 → 0。
- FAQ 资格回答：14 条补充；五条支付摘要改为条件性说明。
- 跟踪文件 diff：content/seo_pages.json 约 170 行新增、170 行删除；本报告是新增未跟踪文件。完整跟踪文件差异可用 git diff -- content/seo_pages.json 查看；新增报告内容即本文件，git diff 默认不显示未跟踪文件。

## 未解决问题

1. 五条支付字段和风险标签仍须按地区、注册、领取、付费使用、企业认证及收款分别取得官方证据后处理；OIDS-013 和 OIDS-033 的 R0/true 歧义尤其不能关闭。
2. 正式 JSON Schema 校验未运行；尚需在具备现有兼容校验器的环境中执行。
3. 页面事实与官方政策未全面核验；应在发布前复核，尤其企业资格、地域、价格及自动续费。不能以此报告认定全部页面可发布。
