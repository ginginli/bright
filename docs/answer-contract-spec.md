# AI 答案契约规范（Answer Contract Spec）

> 状态：**冻结（Phase 0 产出）** · 2026-12-29 · 适用于 Tier A 31 个 URL
> 上游：`docs/chatgpt-competitiveness-plan.md`（方案与决策记录） · `docs/answer-page-spec.md`（页面 HTML 结构，继续有效；本文件不重复其样式/验证步骤）
> 配套：`docs/answer-conflict-register.md`（冲突清单 + 逐页盘点） · `data/answer-registry.json`（注册表空壳）
> 本文件冻结的是**契约**（字段、标签、验收、范围）；不含页面改写。Phase 1 起按本文件实现生成器与校验器。

---

## 1. 分层与唯一所有权（Single Owner Rule）

任何事实只允许有一个所有者；其他出现都是生成视图。

| 层 | 文件 | 唯一所有者内容 | 只读消费者 |
|---|---|---|---|
| 证据层 | `data/trello-snapshot.json` | 官方 Trello 卡片原文、`shortLink`、`dateLastActivity` | 注册表 `evidence`、校验器、stale 检测 |
| 数据层 | `data/bridger-western-{weapon-dps,drop-rates,farming}.json` | 数值型表格的规范行（唯一） | 工具页静态表、内联 JS、CSV、`datasets.json`、注册表 `values` 引用 |
| 答案层 | `data/answer-registry.json`（Phase 1 起填充） | 结论 / 推荐 / 路线 / 冲突判断 / 置信度 / 验证日期（唯一） | 页面答案块、FAQ schema、`llms*.txt`、`search-index.json`、公开 `answers.json` |
| 元数据层 | `data/site-meta.json` | 站点版本、游戏版本、页面更新日期 | 所有 `dateModified`、`Last Updated`、数据集 `version`/`dateModified` |

硬规则：
1. 新增数字/结论先改所有者层（data JSON 或注册表），再由生成器写入页面与派生文件。
2. 派生块（`<!-- answer:start … -->` 之间、工具页数据渲染区）禁止手改；`git diff` 非空即失败。
3. 同一事实不得在页面正文、内联 JS、CSV/JSON、`datasets.json`、`llms.txt`、搜索索引六处各自维护。
4. 无法在 Trello 快照、数据层或既有页面规范中找到依据的说法，删除或降级为 `editorial` / `community_estimate` 并明示。

---

## 2. 答案注册表 schema（`data/answer-registry.json`）

### 2.1 顶层结构

```json
{
  "meta": {
    "registryVersion": "1.0.0",
    "status": "active",
    "site": "https://bridgerwestern.cc",
    "gameVersionFrom": "data/site-meta.json",
    "updated": "YYYY-MM-DD"
  },
  "labels": { "official_trello": "Official Trello", "calculated": "Calculated", "editorial": "Editorial pick", "community_estimate": "Community estimate" },
  "tierA": ["/best-guns/", "…31 个 URL，见第 6 节…"],
  "claims": []
}
```

`tierA` 为冻结的 31 个验收 URL 列表（注册表完整性校验的页面全集）；`meta.updated` 随每次注册表改动更新；`game_version` 由 `data/site-meta.json` 的 `gameVersion` 校验（当前 `2026 Alpha`）。

### 2.2 Claim 字段

| 字段 | 类型 | 必填 | 规则 |
|---|---|---|---|
| `id` | string | ✓ | 稳定点分 ID，`^[a-z0-9]+(\.[a-z0-9-]+)+$`，如 `weapon.dps.highest-realistic`、`stand.obtainment.arrow-shard-rate`；创建后不改名，废弃用 `supersedes`/`status` |
| `page` | string | ✓ | 唯一归属页 URL（以 `/` 开头、以 `/` 结尾，如 `/best-guns/`）；一个 claim 只挂一页 |
| `anchor` | string | ✓ | 页面内稳定锚点 id（如 `main-content`、`quick-answer`、`route-table`）；校验器检查页面存在该 id |
| `question` | string | ✓ | 规范问句（英文，页面主语言） |
| `aliases` | string[] | ✓ | 同义问法，至少 1 条（可为 `[]` 仅在非问答型数据 claim；问答型 claim 必填） |
| `answer` | string | ✓ | 1–3 句规范答案；直接渲染为答案块文字；不得含未标注来源的数字 |
| `values` | object[] | 数值结论必填 | `{ "name": string, "value": number\|string, "unit": string }`；数值型与数据层/证据一致 |
| `source_type` | enum | ✓ | `official_trello` / `calculated` / `editorial` / `community_estimate`（不设 `in_game_test`，决策 3A） |
| `evidence` | object[] | ✓ | `{ "ref": string, "note": string }`；`ref` 语法见 2.3；至少 1 条 |
| `conditions` | string[] | 条件 | 成立条件（如 “3+ players in server”） |
| `assumptions` | string[] | 条件 | 计算/模型假设（如 “10 min per KOTH attempt”） |
| `sample_size` | number\|null | 见规则 | `community_estimate` 的概率/比率类 claim 必填正整数；其他写 `null`（校验器要求 `null` 时 `note`/`assumptions` 说明“无抽样/官方口径”） |
| `game_version` | string | ✓ | 必须等于 `data/site-meta.json` `gameVersion` |
| `verified_at` | string | ✓ | `YYYY-MM-DD`；不得早于 `evidence` 中引用 Trello 卡的 `dateLastActivity` 日期；不得晚于 `site-meta.siteUpdated` |
| `supersedes` | string[] | 可选 | 被替代的历史值/claim id；保留旧值供追溯 |
| `conflicts` | object[] | 有冲突必填 | `{ "value": string, "source": string, "note": string, "preferred": boolean }`，外加顶层 `preferred_reason` 见 2.4；每条冲突至少一项 `preferred: true` |
| `confidence` | enum | ✓（派生） | `high` / `medium` / `low`，按第 3 节推导，注册表声明值与推导值不一致即校验失败 |
| `status` | enum | ✓（派生） | `confirmed` / `conflicting` / `stale`，按 2.5 计算 |

### 2.3 `evidence.ref` 语法

| 形式 | 指向 | 校验器动作 |
|---|---|---|
| `trello:<shortLink>` | `data/trello-snapshot.json` 中的卡 | shortLink 必须存在；`note` 须摘录/概括原文关键词（人工保证，Phase 1 做关键词 best-effort） |
| `dataset:weapon-dps#<weapon>` | `data/bridger-western-weapon-dps.json` 对应行 | 行存在；`values` 与之对应 |
| `dataset:drop-rates#<item_or_event>@<rate>` | `data/bridger-western-drop-rates.json` 对应行 | 行存在且 `rate` 一致 |
| `dataset:farming#<target>@<rate>` | `data/bridger-western-farming.json` 对应行 | 行存在且 `rate` 一致 |
| `claim:<id>` | 另一条 claim（计算输入） | id 存在；若被引 claim 为 `community_estimate`，本条 `confidence` 不得高于 `low` |
| `page:<path>#<id>` | 页面锚点（路线/支撑引用） | 页面与 id 存在 |

### 2.4 冲突写法（`conflicts[]`）

- 保留**所有来源**的数值，不只写最终采用的。
- 采用项写 `"preferred": true`；非采用项必须写清来源与为何不采用。
- claim 顶层加 `preferred_reason`（字符串）说明取舍理由。
- 官方原文本身未说明的事项（如 −15% 是否与 −8%/−5% 叠加、豁免枪名单）不得自行补全：在 `assumptions` 明确写 `unknown`，并在 `conflicts` 以 `"value": "unknown"` 记录两种解读。
- 页面呈现规则：采用值正常展示；非采用值若必须出现（并列对照/legacy 开关），必须带冲突标注（标签 + 来源），否则校验器报错。

### 2.5 `confidence` 与 `status` 推导

**confidence**
- `official_trello` → `high`（快照存在原文且 shortLink 有效）。
- `calculated` → `medium`；任一输入为 `community_estimate` 或引用社区样本数据集行 → `low`。
- `editorial` → `medium`（须写明比较标准 + 对照对象 + `not official` 声明，否则 schema 不合法）。
- `community_estimate` → `medium`（同时给出 `sample_size` 与来源/日期）；缺任一 → `low`。

**status**
- `stale`：任一 `trello:` 引用卡 `dateLastActivity` 日期晚于 `verified_at`，或 `game_version` 与 `site-meta` 不一致。校验器同时把该 claim 列入待核清单。
- `conflicting`：`conflicts[]` 非空且存在未标 `preferred` 项，或存在 `"value": "unknown"` 但未写两种解读；一旦每条冲突都有 `preferred` + `preferred_reason`，可回到 `confirmed`（冲突记录保留，页面按 2.4 展示）。
- 其余为 `confirmed`。

### 2.6 示例（格式参考，Phase 1 填入）

```json
{
  "id": "stand.obtainment.arrow-shard-fishing-rate",
  "page": "/stands/arrow-shard/",
  "anchor": "main-content",
  "question": "What is the Arrow Shard drop rate in Bridger Western?",
  "aliases": ["Arrow Shard drop rate", "How rare is an Arrow Shard from fishing"],
  "answer": "Legendary fishing is 0.2% per cast without bait and 0.4% with bait on the official Fishing Rod card; the Arrow Shards card lists Arrow Shards at 0.1–0.2% of Legendary pulls. An older community sample (20,000+ pulls) lists the Legendary pool at 0.1%.",
  "values": [{ "name": "legendary_pull_no_bait", "value": 0.2, "unit": "%" }],
  "source_type": "official_trello",
  "evidence": [
    { "ref": "trello:rF1RWHaF", "note": "Fishing Rod pull chances: Legendary = 0.2% (0.4% with bait)" },
    { "ref": "trello:ejwBKp0q", "note": "Legendary pull result from fishing (0.1-0.2%)" },
    { "ref": "dataset:drop-rates#Legendary pool@0.1%", "note": "Community sample Alpha v0.4, 20,000+ pulls" }
  ],
  "conditions": ["Standless use guarantees a standard-pool Stand"],
  "assumptions": [],
  "sample_size": null,
  "game_version": "2026 Alpha",
  "verified_at": "2026-12-29",
  "supersedes": [],
  "conflicts": [],
  "confidence": "high",
  "status": "confirmed"
}
```

---

## 3. 置信度标签与话术（全站唯一口径）

| 页面展示标签 | `source_type` | 条件 | confidence |
|---|---|---|---|
| Official Trello | `official_trello` | 快照有原文 + shortLink；引用与原文一致 | high |
| Calculated | `calculated` | 公式 + 输入 + 假设齐全，输入可追溯 dataset/claim | medium（含社区输入 → low） |
| Editorial pick | `editorial` | 比较标准 + 对照对象 + `not official` 声明 | medium |
| Community estimate | `community_estimate` | 来源、日期、样本量；概率类必须给 n | low–medium |

规则：
1. 数字结论必须带上述四类标签之一；同一句不混两种口径。
2. **不做游戏内实测（决策 3A）**：禁用 `in_game_test`，不设 `data/tests/`；页面不得出现 “in-game test” / “we tested” / “we tested in-game” 类表述；机制类写 “official Trello text, no independent in-game test by this site”（如 #29）。DPS 页现有 “Data collected from community gameplay tests” 改为社区汇总口径（见冲突 C-09）。
3. 社区样本必须同时标出来源与 n（`drop-rates` 中 20,000+ pulls 样本、4 行 Community sample + 1 行 Community-reported；`farming` 中社区/建模来源）。
4. 冲突显式化：见 2.4；核心冲突与 `preferred` 见 `docs/answer-conflict-register.md`。
5. `editorial` 推荐必须写 “this wiki's pick / not official”。

---

## 4. 标记区与生成契约（Phase 1 实现）

- 页面答案块替换区用：
  ```html
  <!-- answer:start <claim-id> -->
  …生成内容…
  <!-- answer:end -->
  ```
  生成器只改标记区内部；首次迁移时在已手写块（answer-box / quick-answer / verification / probability / conflicts）外层加标记。
- 工具页数据渲染区使用固定数据容器（`data-answer-table="<dataset-id>"` 或注册表 claim 列表），由 `scripts/answers.js` 从数据层/注册表渲染静态 HTML 表与内联 JSON；`tools/` 下不得再手抄数组。
- `scripts/answers.js` 是唯一生成器（页面块、工具页表、CSV、`datasets.json`、`answers.json`、`llms` 事实句）；`scripts/content-indexer.js` 改为读注册表并删除硬编码；`scripts/build-search-index.py` 保持为 search-index 唯一写入者；`scripts/sync-faq-schema.py` 继续从生成后的可见问答抓 FAQPage。
- 公开答案库 `data/bridger-western-answers.json`（决策 5C）：只导出 `source_type ∈ {official_trello, calculated, community_estimate}`；字段限定为 `id`、`question`、`aliases`、`answer`、`values`、`source_type`、`evidence`、`conditions`、`assumptions`、`sample_size`、`game_version`、`verified_at`、`confidence`、`conflicts`（含 `preferred`）、`page`；**不得**出现 `editorial` claim 及 `status`/`supersedes`/`preferred_reason`（校验器拦截）。
- 路线页保持 `Article` + `BreadcrumbList` + `FAQPage`（决策 4A），不引入 `HowTo`；可抽性由可见 HTML：`<ol>` 步骤、`<h3 id="step-N">`、`id="route-table"`，Prerequisites / Route table / Failure points / Alternatives / Expected totals / Verification 各给稳定 id（`prerequisites`、`route-table`、`failure-points`、`alternatives`、`expected-totals`、`verification`）。
- `/stands/stand-tier-list/` 不进 Tier A 验收；按决策 2 只改 H1/title/meta 与 51 处锚文本，URL 与主体内容不动。

---

## 5. 页面验收 A1–A6（Tier A 全部 31 URL）

| 编号 | 要求 | 检查方式 |
|---|---|---|
| A1 首屏直答 | 首段 ≤3 句给出结论，含关键数字（有数字时） | 人工 + 生成器结构检查（answer-box 存在且非空） |
| A2 取舍完整 | Why + Weakness/限制 + 替代/边界 | 人工对照盘点表 |
| A3 证据标注 | 结论带第 3 节标签 + 可点证据（Trello shortLink / dataset 行 / 来源） | 校验器：claim 有 `evidence` 与标签；页面含对应链接/标签 |
| A4 时效 | `gameVersion` + `Last verified` 与 `site-meta.json` 一致，且不早于引用快照 | 校验器：`verified_at` ≤ `siteUpdated`、≥ 引用卡日期；页面 `Last verified` == `site-meta.pages[url].updated` |
| A5 可提取 | 答案有对应 HTML 表格/列表，不依赖图片或 JS 交互 | 生成器：表格/`<ol>` 由数据/注册表渲染；人工 |
| A6 可引用 | 稳定锚点 + Cite 行（指向 `/data/`） | 人工 + 链接校验 |

现有页面结构基线（2026-12-29 扫描，详情见 `docs/answer-conflict-register.md` 第二部分）：
- 完整结构（answer-box + quick-answer + verification + FAQPage + Article + BreadcrumbList）共 15 页：`/best-guns/`、`/best-stand-tier-list/`、`/locations/map/`、`/how-to-get-every-stand/`、`/stands/how-to-get-stand/`、`/stands/tusk-acts/`、`/stands/d4c/`、`/guides/cleric/obtainment/`、`/cards/how-to-get-cards/`、`/locations/gyro/`、`/farming-guide/`、`/drop-rates/`、`/stands/arrow-shard/`、`/cards/card-builds/`、`/guides/beginner-guide/`。
- 部分结构：`/tools/dps-calculator/`、`/tools/farming-calculator/` 及 6 子页（有 Quick Answer 文字但无 `#quick-answer`/`#verification`/Article）、`/data/`、`/bridger-western-wiki/`（缺 quick/verification）、`/about/`（缺 quick/Article/FAQPage）、`/`、`/guides/`、`/guides/trivia/`、`/locations/loot/`（仅 answer-box / 部分 schema）、`/locations/npcs/`（无 answer-box、无 quick/verification）。

---

## 6. Tier A 冻结清单（决策 6B：27 页 + 4 个子页 = 31 URL）

| 组 | URL | 负责问题（30 题 #） | 页面角色 | 当前结构（12-29） |
|---|---|---|---|---|
| 入口 | `/best-guns/` | #6 #7 #9 #16 #29 | 武器决策/排名 | 完整（缺 Weakness/Confidence 列、无场景直答） |
| 入口 | `/tools/dps-calculator/` | #5 #8 #10 #11 #28 #29 #30 | 武器计算/公式 | 部分（无 `#quick-answer`/`#verification`/Article；20% 模型冲突） |
| 入口 | `/tools/farming-calculator/` | #5 #20 | 刷取计算 | 部分（同上） |
| 入口 | `/best-stand-tier-list/` | #12 #13 #14 | Stand 战斗榜唯一 canonical | 完整（缺 confidence 列） |
| 入口 | `/locations/map/` | #25 #26 | 地点索引 | 完整（地图图 Nov 4 + HTML 表） |
| 路线 | `/how-to-get-every-stand/` | #23 #24 | Stand 获取总览 | 完整 |
| 路线 | `/stands/how-to-get-stand/` | #23 | Stand 获取详解 | 完整 |
| 路线 | `/stands/tusk-acts/` | —（Tusk 支撑） | Tusk 获取/技能 | 完整 |
| 路线 | `/stands/d4c/` | —（D4C 支撑） | D4C 获取/技能 | 完整 |
| 路线 | `/guides/cleric/obtainment/` | —（职业路线） | Cleric 获取唯一 canonical | 完整 |
| 路线 | `/cards/how-to-get-cards/` | —（卡牌支撑） | 卡牌获取 canonical | 完整 |
| 路线 | `/locations/gyro/` | —（Spin 路线） | Gyro 位置/任务 | 完整 |
| 路线 | `/farming-guide/` | #17 #22 | 刷钱决策 | 完整 |
| 支撑 | `/data/` | #30 | 公开数据/引用 | 部分（无 quick/verification/Article；日期 12-22） |
| 支撑 | `/about/` | —（信任） | 验证政策 | 部分（132 页硬编码、无 quick/Article） |
| 支撑 | `/drop-rates/` | #4 #19 #30 | 掉率数据 | 完整 |
| 支撑 | `/bridger-western-wiki/` | #2 | 站点对比 | 部分（无 quick/verification） |
| 30 题新增 | `/` | #1 #2 | 首页 | 仅 answer-box/sources |
| 30 题新增 | `/guides/` | #3 | 攻略索引 | 仅 answer-box/sources |
| 30 题新增 | `/cards/card-builds/` | #15 | 卡组推荐 | 完整 |
| 30 题新增 | `/guides/beginner-guide/` | #9 #16 #27 | 新手路线 | 完整 |
| 30 题新增 | `/guides/trivia/` | #28 | 数值机制 | 部分（仅 answer-box/sources/related） |
| 30 题新增 | `/locations/npcs/` | #25 | NPC 索引 | 缺（无 answer-box/quick/verification） |
| 30 题新增 | `/locations/loot/` | #26 | 战利品位置 | 部分（answer-box/FAQ，无 quick/verification/Article） |
| 30 题新增 | `/stands/arrow-shard/` | #24 | Arrow Shard 获取 | 完整（Last verified 12-25） |
| 30 题新增 | `/tools/farming-calculator/arrow-shard/` | #21 | Arrow Shard 计算/路线 | 部分（无 quick/verification） |
| 30 题新增 | `/tools/farming-calculator/moola-per-hour/` | #18 | 每小时 Moola | 部分（无 quick/verification） |
| farming 子页 | `/tools/farming-calculator/golden-bass/` | —（#18 支撑） | Golden Bass 计算 | 部分（无 quick/verification） |
| farming 子页 | `/tools/farming-calculator/mares-leg/` | —（#5 支撑） | Mares Leg 计算 | 部分（无 quick/verification） |
| farming 子页 | `/tools/farming-calculator/corpse-part/` | —（#20 支撑） | Corpse Part 计算 | 部分（无 quick/verification） |
| farming 子页 | `/tools/farming-calculator/card-roll/` | —（#15 支撑） | 卡牌 roll 计算 | 部分（无 quick/verification；150 Moola/3 张/25 卡模型冲突） |

不在 Tier A：`/stands/stand-tier-list/`（仅按决策 2 改标题/H1/meta + 锚文本）；Tier B（其余约 65 页已有 quick/verification 的页面，生成器接管块，不扩写）；Tier C（长尾百科不动）。

---

## 7. 页面职责与 canonical 收口（Phase 0 冻结）

| 主题 | canonical 所有者 | 其他页面处理 |
|---|---|---|
| best Stand / PvP / solo / 战斗 tier list | `/best-stand-tier-list/` | `/stands/stand-tier-list/` → H1/title/meta “Stand Rarity & Obtainment Odds”，51 处锚文本改 “Stand Rarity & Odds” 类，URL/内容基本不动，两页互链；GEO 40 题 Q11/Q14/Q20 期望页同步（决策 2） |
| Stand 稀有度/获取概率 | `/stands/stand-tier-list/` | 同上，不抢 “tier list” |
| 刷取决策 / 计算 / 数据 | `/farming-guide/`（决策） · `/tools/farming-calculator/`（计算） · `/drop-rates/`（数据） | 三页互链；calculator 不重写“最佳方法”结论，改为链接 |
| Corpse Part 机制+概率 | `/stands/corpse-part-guide/` | `/stands/corpse-part-locations/` 只负责点位；`/stands/practical-acquisition/` 保留独特 walkthrough 并内链；`/how-to-get-every-stand/` 只给入口链接，不重复结论；不再新增 corpse part 结论 |
| Cleric 获取 | `/guides/cleric/obtainment/` | `/guides/cleric/` 删 “how to become a cleric” 关键词，只内链；`/locations/crucible/` 只讲后期升华 |
| Vampire 获取 | `/guides/vampire/` | `/alignments/`、`/alignments/faq/` 只讲阵营体系/切换 NPC 与通用问题，keywords 去重、三页互链 |
| 卡牌获取 | `/cards/how-to-get-cards/` | `/tools/farming-calculator/card-roll/` 只做计算并显式标假设（150 Moola/1-of-3 是旧 wiki 文案） |
| 计算器入口 | 无 `/tools/` 首页（不新建薄页） | #5 目标页 = `/tools/dps-calculator/` + `/tools/farming-calculator/`；两页互链并在答案中同时列出（若 Phase 4 周测显示需要 hub 再评估） |

---

## 8. 校验器规则（Phase 1 接入 `make check`）

1. **注册表完整性**：31 个 Tier A URL 每页 ≥1 条 lead claim + ≥4 条 quick claim + verification 聚合字段；`page`/`anchor` 存在。
2. **引用有效性**：`trello:` shortLink 在快照存在；`dataset:` 行存在且值一致；`claim:` 存在；`page:` 存在。
3. **标签/置信度**：按第 3 节推导并与声明一致；禁用 `in_game_test`；`community_estimate` 概率类缺 `sample_size` 报错；页面不出现 “in-game test”/“we tested”。
4. **幂等性**：重新生成后 `git diff --exit-code` 为空；派生块外被手改或标记区内容与生成结果不一致即失败。
5. **一致性**：页面/派生文件不得出现 `superseded` 旧值；出现 `conflicts` 中非 `preferred` 值时必须带冲突标注（标签 + 来源）。
6. **公开答案库边界**：`data/bridger-western-answers.json` 不含 `editorial` claim 及 `status`/`supersedes`/`preferred_reason`；每条含 `page` URL、`source_type`、`confidence`、`verified_at`。
7. **既有检查保留**：`sync-faq-schema.py`、`validate-links.py`、`page-meta.js check`、`build-search-index.py --check`、390/1280 溢出检查。
8. **stale 检测**：快照中引用卡 `dateLastActivity` 晚于 claim `verified_at` → claim 标 `stale` 并输出待核清单。

---

## 9. Phase 0 退出状态

- 决策 1–6 全定（决策 6 = 选项 B，Tier A 27 页；4 个 farming 子页随入口纳入，共 31 URL）。
- 规范、冲突清单（每条有 `preferred`）、注册表空壳已落盘。
- 未改动任何页面 HTML、工具页、数据 JSON/CSV、索引与 `ru/`。
